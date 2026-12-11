// Fandom granted read access to gta.fandom.com on 2026-12-09 under six conditions (see NOTICE.md).
// Each test pins one condition the code has to keep.
import { describe, expect, it } from 'vitest';
import { loadManifest } from '../src/evidence.js';
import { type Http, USER_AGENT, createHttp } from '../src/net.js';
import { type Deps, getPage, renderText, searchGta6 } from '../src/tools.js';
import { type Route, fakeHttp, fixtureJson, okJson } from './helpers.js';

const FANDOM = 'https://gta.fandom.com/api.php?action=query&format=json';
const WIKIPEDIA = 'https://en.wikipedia.org/w/api.php?action=query&format=json';
const OVER_AN_HOUR_MS = 3_700_000;
const HTTP_OK = 200;
const HTTP_FORBIDDEN = 403;
const SEARCH_LIMIT = 5;
const REVISION = 4242;
const EDITED_AT = '2026-12-01T12:00:00Z';
const manifest = { ...loadManifest(), community_reports: [] };

function clockRig(responder: (call: number) => Response): { http: Http; advance: (ms: number) => void } {
  let t = 0;
  let calls = 0;
  const http = createHttp({
    fetch: async (): Promise<Response> => responder((calls += 1)),
    now: (): number => t,
    sleep: async (ms: number): Promise<void> => {
      t += ms;
    },
    exactUrls: new Set(),
    fandomPermitted: true,
  });
  return { http, advance: (ms: number): void => void (t += ms) };
}

const okThenDown = (call: number): Response =>
  call === 1
    ? new Response(JSON.stringify({ a: 1 }), { status: HTTP_OK, headers: { 'content-type': 'application/json' } })
    : new Response('down', { status: HTTP_FORBIDDEN });

describe('condition 3: Fandom responses are never kept past one hour', () => {
  it('does not serve an expired Fandom response when the refresh fails', async () => {
    const r = clockRig(okThenDown);
    await r.http.get(FANDOM);
    r.advance(OVER_AN_HOUR_MS);
    expect(await r.http.get(FANDOM)).toMatchObject({ ok: false, reason: 'http' });
  });

  it('keeps the stale fallback for Wikipedia', async () => {
    const r = clockRig(okThenDown);
    await r.http.get(WIKIPEDIA);
    r.advance(OVER_AN_HOUR_MS);
    expect(await r.http.get(WIKIPEDIA)).toMatchObject({ ok: true, stale: true });
  });
});

describe('condition 4: requests identify themselves exactly as agreed', () => {
  it('uses the user agent named in the permission', () => {
    expect(USER_AGENT).toBe('gta6-mcp/0.1 (+https://github.com/ahump20/gta6-mcp)');
  });
});

describe('condition 1: only search, page wikitext and page categories', () => {
  it('sends no other kind of Fandom request across the tools', async () => {
    const http = fakeHttp([
      { match: ['gta.fandom.com', 'list=search'], result: okJson(fixtureJson('real/fandom-search-cheats.json')) },
      { match: ['gta.fandom.com', 'prop=categories'], result: okJson(fixtureJson('real/fandom-categories-search-hits.json')) },
      { match: ['gta.fandom.com', 'action=parse'], result: okJson({ parse: { title: 'Cheats in GTA VI', revid: REVISION, wikitext: 'x' } }) },
      { match: ['en.wikipedia.org'], result: okJson({ query: { search: [] } }) },
    ]);
    const deps: Deps = { http, manifest };
    await searchGta6({ query: 'GTA VI cheats', limit: SEARCH_LIMIT, spoilers: 'full' }, deps);
    await getPage({ title: 'Cheats in GTA VI', source: 'fandom', spoilers: 'full' }, deps);
    const fandom = http.requests.filter((url) => url.startsWith('https://gta.fandom.com/'));
    expect(fandom.length).toBeGreaterThan(0);
    const outside = fandom.filter((url) => {
      const q = new URL(url).searchParams;
      const allowed =
        (q.get('action') === 'query' && q.get('list') === 'search' && !q.has('prop')) ||
        (q.get('action') === 'query' && q.get('prop') === 'categories' && !q.has('list')) ||
        (q.get('action') === 'parse' && q.get('prop') === 'wikitext|revid');
      return !allowed;
    });
    expect(outside).toEqual([]);
  });
});

describe('condition 6: every answer with wiki content credits it', () => {
  const searchRoutes: Route[] = [
    {
      match: ['gta.fandom.com', 'list=search'],
      result: okJson({ query: { search: [{ title: 'Cheats in GTA VI', snippet: 'codes', timestamp: EDITED_AT }] } }),
    },
    { match: ['gta.fandom.com', 'prop=categories'], result: okJson({ query: { pages: [{ title: 'Cheats in GTA VI', categories: [{ title: 'Category:GTA VI' }] }] } }) },
    { match: ['en.wikipedia.org'], result: okJson({ query: { search: [] } }) },
  ];

  it('asks search for each hit’s revision time and returns it with the hit’s own link', async () => {
    const http = fakeHttp(searchRoutes);
    const out = await searchGta6({ query: 'GTA VI cheats', limit: SEARCH_LIMIT, spoilers: 'full' }, { http, manifest });
    expect(http.requests.find((u) => u.includes('gta.fandom.com') && u.includes('list=search'))).toContain('srprop=snippet|timestamp');
    const hit = out.results.find((h) => h.provider === 'fandom');
    expect(hit).toMatchObject({ url: 'https://gta.fandom.com/wiki/Cheats_in_GTA_VI', revision_timestamp: EDITED_AT });
    expect(renderText(out)).toContain(`revision of ${EDITED_AT}`);
  });

  it('names the contributors, the licence, the page and the revision in the readable answer', async () => {
    const http = fakeHttp([
      { match: ['gta.fandom.com', 'action=parse'], result: okJson({ parse: { title: 'Cheats in GTA VI', revid: REVISION, wikitext: 'Some text.' } }) },
      { match: ['gta.fandom.com', 'prop=categories'], result: okJson({ query: { pages: [{ title: 'Cheats in GTA VI', categories: [] }] } }) },
    ]);
    const text = renderText(await getPage({ title: 'Cheats in GTA VI', source: 'fandom', spoilers: 'full' }, { http, manifest }));
    expect(text).toContain('GTA Wiki contributors (Fandom)');
    expect(text).toContain('CC BY-SA');
    expect(text).toContain('https://gta.fandom.com/wiki/Cheats_in_GTA_VI');
    expect(text).toContain(`revision ${REVISION}`);
  });
});
