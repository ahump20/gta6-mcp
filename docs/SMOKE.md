# Live protocol test

`npm run smoke` starts the built server as a child process over real stdio and calls every tool against the real upstream services, once per protocol era:

- **legacy**: the client negotiates through `initialize`.
- **modern**: the client pins revision `2026-07-28` and negotiates through `server/discover`.

Every server process is started through `scripts/tee.mjs`, a development-only wrapper that records each line sent in either direction to a wire log. The wrapper is not part of the installed package.

For each call the test checks that the tool did not return an error, that the structured result matches the tool's output schema, that the text answer is built from the structured result, and that every source has a link, a retrieval time and a licence. An unreachable or switched-off upstream is reported as coverage, not as a failure.

The Fandom permission setting is never set for this test.

```sh
npm run build
npm run smoke -- --out report.json
# against an installed copy:
npm run smoke -- --out report.json -- node /path/to/node_modules/gta6-mcp/dist/index.js
```

## Recorded v0.1.5 run — 2026-12-12

Node 20.20.2 and npm 10.8.2, release commit `1951421186fec7215e50292b690c41f47179e084`. The [release workflow](https://github.com/ahump20/gta6-mcp/actions/runs/48969362272) passed.

| Check | Result |
|---|---|
| Packed tarball before tagging | Both legacy and modern protocol tests passed. |
| Published tarball through `npx`, empty npm cache | Both protocol tests passed; server reported `0.1.5`. |
| Providers | Wikipedia reachable; Fandom not permitted, with no request made. |
| Downloaded SHA-256 | `6a75016aefaec505615e5d5c5e9668983bdc7808d15ea215d999bae95dc47cef`; matched the published checksum and the tarball packed before tagging. |
| Optional tagged source, empty npm cache | Handshake timed out while npm downloaded and built dependencies; the package was not ready. Use the prebuilt tarball for a fresh install. |

Published records: [verification log](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.5/gta6-mcp-0.1.5-verification.json) and [wire logs](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.5/gta6-mcp-0.1.5-wire-logs.tar.gz).

## Recorded v0.1.4 run

[`docs/smoke/local-node20.json`](smoke/local-node20.json): Node v20.20.2, npm 10.8.2, SDK client and server 2.5.0, 2026-12-11, run against the published v0.1.4 release file through `npx` with an empty cache. The file records the commit it tested. Local paths are reduced to placeholders.

| Tracked value | Result |
|---|---|
| `legacy_protocol_pass` | true (negotiated `2025-11-25`) |
| `modern_protocol_pass` | true (negotiated `2026-07-28`) |
| `provider_statuses` | gta.wiki: never requested. gta.fandom.com: not permitted, no request made. en.wikipedia.org: reachable. |
| `gameplay_coverage` | 0 confirmed cheats. 22 reports returned with `include_unverified` (the two Attack Force variants and 20 community text claims). 18 Easter eggs at `discovery`: 17 guide-listed registry entries and 1 community report. |

The same test is run against the packed tarball, fetched by `npx` with an empty npm cache under Node 20, before a tag is made. After a release is published, it is run again against the published package and its record is attached to the release by hand. For v0.1.4: [verification log](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.4/gta6-mcp-0.1.4-verification.json) and [wire logs](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.4/gta6-mcp-0.1.4-wire-logs.tar.gz). For v0.1.3: [verification log](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.3/gta6-mcp-0.1.3-verification.json) and [wire logs](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.3/gta6-mcp-0.1.3-wire-logs.tar.gz). For v0.1.2: [verification log](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.2/gta6-mcp-0.1.2-verification.json) and [wire logs](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.2/gta6-mcp-0.1.2-wire-logs.tar.gz). For v0.1.1: [verification log](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.1/gta6-mcp-0.1.1-verification.json) and [wire logs](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.1/gta6-mcp-0.1.1-wire-logs.tar.gz). For v0.1.0: [verification log](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.0/gta6-mcp-0.1.0-verification.json) and [wire logs](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.0/gta6-mcp-0.1.0-wire-logs.tar.gz).
