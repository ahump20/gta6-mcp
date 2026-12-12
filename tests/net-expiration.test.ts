import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHttp, fandomPermittedBy } from '../src/net.js';

const FANDOM = 'https://gta.fandom.com/api.php?action=query&format=json';
const WIKIPEDIA = 'https://en.wikipedia.org/w/api.php?action=query&format=json';
const ONE_HOUR_MS = 3_600_000;
const ONE_SECOND_MS = 1000;
const HALF_HOUR_MS = ONE_HOUR_MS / 2;
const CACHE_LIMIT = 200;

const json = (value: unknown = { a: 1 }): Response =>
  new Response(JSON.stringify(value), { headers: { 'content-type': 'application/json' } });
const down = (): Response => new Response('down', { status: 403 });

function rig(responder: (url: string, call: number) => Response | Promise<Response> = () => json(), permitted = true) {
  let calls = 0;
  const fetch = vi.fn(async (input: string | URL | Request): Promise<Response> => responder(String(input), ++calls));
  const http = createHttp({
    fetch,
    now: () => Date.now(),
    sleep: async (ms) => {
      await vi.advanceTimersByTimeAsync(ms);
    },
    exactUrls: new Set(),
    fandomPermitted: permitted,
  });
  return { http, fetch };
}

describe('Fandom cache expiration while idle', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    vi.setSystemTime(0);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('removes the cached response at exactly one hour without another request', async () => {
    const r = rig();
    await r.http.get(FANDOM);
    // Observe deletion before another get: a later get alone would also pass with lazy cleanup.
    const remove = vi.spyOn(Map.prototype, 'delete');
    await vi.advanceTimersByTimeAsync(ONE_HOUR_MS - 1);
    expect(remove).not.toHaveBeenCalledWith(`json:${FANDOM}`);
    await vi.advanceTimersByTimeAsync(1);
    expect(remove).toHaveBeenCalledWith(`json:${FANDOM}`);
    expect(r.fetch).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps the original deadline after a cache hit just before expiration', async () => {
    const r = rig();
    await r.http.get(FANDOM);
    await vi.advanceTimersByTimeAsync(ONE_HOUR_MS - 1);
    expect(await r.http.get(FANDOM)).toMatchObject({ ok: true, stale: false, fetched_at: '1970-01-01T00:00:00.000Z' });
    const remove = vi.spyOn(Map.prototype, 'delete');
    await vi.advanceTimersByTimeAsync(1);
    expect(remove).toHaveBeenCalledWith(`json:${FANDOM}`);
    expect(r.fetch).toHaveBeenCalledTimes(1);
  });

  it('expires JSON and text entries at their own deadlines', async () => {
    const r = rig();
    await r.http.get(FANDOM);
    await vi.advanceTimersByTimeAsync(ONE_SECOND_MS);
    await r.http.get(FANDOM, { expect: 'text' });
    const remove = vi.spyOn(Map.prototype, 'delete');
    await vi.advanceTimersByTimeAsync(ONE_HOUR_MS - ONE_SECOND_MS);
    expect(remove).toHaveBeenCalledWith(`json:${FANDOM}`);
    expect(remove).not.toHaveBeenCalledWith(`text:${FANDOM}`);
    await vi.advanceTimersByTimeAsync(ONE_SECOND_MS);
    expect(remove).toHaveBeenCalledWith(`text:${FANDOM}`);
    expect(r.fetch).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('cancels the old deadline when a successful refresh replaces an entry', async () => {
    const r = rig((_url, call) => json({ generation: call }));
    await r.http.get(FANDOM);
    await vi.advanceTimersByTimeAsync(HALF_HOUR_MS);
    await r.http.get(FANDOM, { fresh: true });
    expect(vi.getTimerCount()).toBe(1);
    const remove = vi.spyOn(Map.prototype, 'delete');
    await vi.advanceTimersByTimeAsync(HALF_HOUR_MS);
    expect(remove).not.toHaveBeenCalledWith(`json:${FANDOM}`);
    expect(await r.http.get(FANDOM)).toMatchObject({ ok: true, json: { generation: 2 }, fetched_at: '1970-01-01T00:30:00.000Z' });
    expect(r.fetch).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(HALF_HOUR_MS);
    expect(remove).toHaveBeenCalledWith(`json:${FANDOM}`);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('cancels an evicted entry’s timer when the cache reaches its size limit', async () => {
    const r = rig();
    const first = `${FANDOM}&entry=0`;
    for (let i = 0; i <= CACHE_LIMIT; i += 1) {
      await r.http.get(`${FANDOM}&entry=${i}`);
    }
    expect(r.fetch).toHaveBeenCalledTimes(CACHE_LIMIT + 1);
    expect(vi.getTimerCount()).toBe(CACHE_LIMIT);
    const remove = vi.spyOn(Map.prototype, 'delete');
    await vi.advanceTimersByTimeAsync(ONE_HOUR_MS - Date.now());
    // The evicted first entry has no callback left to run at its old deadline.
    expect(remove).not.toHaveBeenCalledWith(`json:${first}`);
    await vi.advanceTimersByTimeAsync(CACHE_LIMIT * ONE_SECOND_MS);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('returns a failed refresh after idle expiration instead of the Fandom copy', async () => {
    const r = rig((_url, call) => call === 1 ? json() : down());
    await r.http.get(FANDOM);
    await vi.advanceTimersByTimeAsync(ONE_HOUR_MS);
    expect(await r.http.get(FANDOM)).toMatchObject({ ok: false, reason: 'http' });
    expect(r.fetch).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps Wikipedia’s stale fallback after Fandom’s idle cleanup runs', async () => {
    const r = rig((_url, call) => call <= 2 ? json() : down());
    await r.http.get(FANDOM);
    await r.http.get(WIKIPEDIA);
    const remove = vi.spyOn(Map.prototype, 'delete');
    await vi.advanceTimersByTimeAsync(ONE_HOUR_MS);
    expect(remove).toHaveBeenCalledWith(`json:${FANDOM}`);
    expect(remove).not.toHaveBeenCalledWith(`json:${WIKIPEDIA}`);
    expect(await r.http.get(WIKIPEDIA)).toMatchObject({
      ok: true, stale: true, json: { a: 1 }, fetched_at: '1970-01-01T00:00:00.000Z',
    });
    expect(await r.http.get(WIKIPEDIA, { fresh: true })).toMatchObject({ ok: false, reason: 'http' });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not schedule cleanup or fetch when Fandom permission is absent', async () => {
    const r = rig(() => json(), fandomPermittedBy({}));
    expect(await r.http.get(FANDOM)).toMatchObject({ ok: false, reason: 'not_permitted' });
    await vi.advanceTimersByTimeAsync(ONE_HOUR_MS);
    expect(r.fetch).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not cache or schedule expiration for a failed response', async () => {
    const r = rig(() => down());
    expect(await r.http.get(FANDOM)).toMatchObject({ ok: false, reason: 'http' });
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(ONE_HOUR_MS);
    expect(await r.http.get(FANDOM)).toMatchObject({ ok: false, reason: 'http' });
    expect(r.fetch).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('rejects an expired Fandom fallback even if its timer has not been dispatched', async () => {
    let failBody = (): void => {};
    const r = rig((_url, call) => call === 1
      ? new Response(new ReadableStream<Uint8Array>({
        start(controller): void {
          failBody = () => controller.error(new TypeError('simulated body failure'));
        },
      }), { headers: { 'content-type': 'application/json' } })
      : json());
    const pending = r.http.get(FANDOM);
    await vi.advanceTimersByTimeAsync(ONE_SECOND_MS);
    await r.http.get(FANDOM, { fresh: true });
    // Move the clock without running timers, as when the event loop delays a deadline.
    vi.setSystemTime(ONE_HOUR_MS + ONE_SECOND_MS);
    failBody();
    expect(await pending).toMatchObject({ ok: false, reason: 'network' });
    expect(vi.getTimerCount()).toBe(0);
  });
});

it('does not keep Node alive for a Fandom expiration timer', async () => {
  const schedule = vi.spyOn(globalThis, 'setTimeout');
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const http = createHttp({
      fetch: async () => json(),
      now: () => Date.now(),
      sleep: async () => {},
      exactUrls: new Set(),
      fandomPermitted: true,
    });
    await http.get(FANDOM);
    const index = schedule.mock.calls.findIndex(([, delay]) => delay === ONE_HOUR_MS);
    expect(index).toBeGreaterThanOrEqual(0);
    timer = schedule.mock.results[index]?.value as ReturnType<typeof setTimeout>;
    expect(timer.hasRef()).toBe(false);
  } finally {
    clearTimeout(timer);
    schedule.mockRestore();
  }
});
