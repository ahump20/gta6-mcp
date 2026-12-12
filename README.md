# gta6-mcp

A small MCP server for a player using Claude Code or Codex while playing Grand Theft Auto VI. It looks up cheats, Easter eggs and background on the game, and labels every answer with where it came from, how well it is supported, and what was held back.

The server retrieves, extracts, filters and labels. Your assistant explains. The server never invents a cheat, an input or a source.

Unofficial. Not affiliated with Rockstar Games or Take-Two Interactive.

**Evidence last re-read 2026-11-29; nothing was promoted — see [docs/VERIFICATION.md §25](docs/VERIFICATION.md). M8ven Grade B, Verified Publisher (Nov 29, 2026).**

## This is not the other gta6-mcp

| Project | What it is |
|---|---|
| **This repo — ahump20/gta6-mcp** | Headless stdio server. It does not play the game, does not read Reddit, X, YouTube or TikTok at run time, and contains no leaked material. |
| Santy1422/gta6-mcp | Lets Claude play GTA 6 on a PS5 through Remote Play (14 tools). A different project with the same name. |
| LeonidaLab/gta6-mcp | Hosted facts: release date, platforms, prices and editions, each marked official, reported or not announced. A good companion for those questions. |

Do not confuse LeonidaLab with "Leonida", the DMCA'd PC recompilation of leaked GTA VI code. Take-Two sent a DMCA takedown on Nov 24, 2026 covering 3,007 repositories. This repo contains no leaked material, no game code and no PC-port links, and does not play the game.

## The story-gate: read this before trying any code

No cheat works until you finish the story — all 91 missions, credits roll. The Cheats tab then appears in the Progress menu. Each cheat has its own unlock, and progress you made during the story counts. Using a cheat disables saving and trophies/achievements for that session.

To enter a code: press Up on the D-pad to bring up your phone, hold L1/LB, press R1/RB, then enter the D-pad sequence.

Sources: Dexerto (Nov 23, 2026), Checkpoint (Nov 24), RockstarSpy (Nov 25), tracker.gg (Nov 26), Insider Gaming (Nov 27), GameSpot live (Nov 29; GameSpot loaded a fresh save to test the gate). Full dated record: [docs/VERIFICATION.md §25](docs/VERIFICATION.md).

## What you get today

Read this before installing. It is deliberately strict.

- **Confirmed cheats: zero.** No cheat has met the confirmation rules yet. The published lists are reports, and the guides that print them do not say they tested each code. The frames of five launch-week (Nov 18-21) videos were inspected: every one shows codes as captions or cards, and none shows a code being entered or its effect.
- **Eighteen reported codes, all unverified.** With `include_unverified: true`, `list_cheats` returns each code's name and the D-pad sequence one video captions for it, with the link. No platform and no effect is attached, because the video shows neither. Treat them as leads to try, not working codes.
- **One recorded dispute.** Attack Force is printed with 8 inputs by GameSpot and 9 by PC Gamer. Three videos show the 9-input version as text. All are returned as reports, none as a working code; three videos repeating a list is not three tests.
- **Eighteen reported Easter eggs**, all unverified, shown from the `discovery` level up. Seventeen are listed by at least two published guides, such as Dexter's apartment, the Skunk Ape and the dog on a jet ski; each entry names its listings and says this project has not seen it in the game. The eighteenth is a video of a radio tower climb whose frames show a nest and an egg at the top.
- **A default call returns no rows, and says so.** With no confirmed cheats and spoilers off, `list_cheats` and `easter_eggs` answer with a count of what is on record and the argument that shows it: `include_unverified: true`, or `spoilers: "discovery"`.
- **Wikipedia** for background on the game.
- **The GTA Wiki is not read out of the box.** Both of its hosts restrict automated access:
  - `gta.wiki` (Weird Gloop) does not allow automated use without prior consent. This server never requests it.
  - `gta.fandom.com` (Fandom) bars automated access without express written permission. The Fandom reader is built and tested but switched off. An operator who holds Fandom's permission turns it on by setting `GTA6_MCP_FANDOM_PERMISSION=granted`. Setting it states that you hold that permission.
  - Fandom gave this project's maintainer that permission on 2026-12-09, for the maintainer's own use only. **It does not extend to anyone else who installs or runs this software.** Each operator who wants the Fandom reader on must ask Fandom for their own written permission first. The conditions the reader is built to keep are listed in [NOTICE.md](NOTICE.md).

Details and dated evidence for every line above are in [docs/VERIFICATION.md](docs/VERIFICATION.md). Launch facts (release, platforms, prices, first patch) are in [docs/LAUNCH.md](docs/LAUNCH.md).

## Install in Claude Code

Requires Node.js 20 or newer.

```sh
claude mcp add --scope local gta6 -- npx -y https://github.com/ahump20/gta6-mcp/releases/download/v0.1.5/gta6-mcp-0.1.5.tgz
```

That installs the release file. Its [SHA-256 checksum](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.5/gta6-mcp-0.1.5.tgz.sha256) is published beside it on the [release page](https://github.com/ahump20/gta6-mcp/releases/tag/v0.1.5).

The published v0.1.5 tarball passed both protocol tests on Node 20 with an empty npm cache. See the [verification log](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.5/gta6-mcp-0.1.5-verification.json) and [wire logs](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.5/gta6-mcp-0.1.5-wire-logs.tar.gz).

Already installed an earlier version? Run `claude mcp remove gta6 --scope local` first, then the command above.

The optional tagged-source route builds on install:

```sh
claude mcp add --scope local gta6 -- npx -y github:ahump20/gta6-mcp#v0.1.5
```

Use the prebuilt tarball above for a fresh install. An empty-cache v0.1.5 source run exceeded the handshake timeout while npm downloaded and built dependencies, before the server was ready.

The [v0.1.4 verification log](https://github.com/ahump20/gta6-mcp/releases/download/v0.1.4/gta6-mcp-0.1.4-verification.json) records the earlier Node 20 tests of both install routes and both protocol versions. In those npm 10 tests, the source route worked with the tag but failed with a full commit hash.

The package is published to GitHub Releases only, not to the npm registry. It needs no account, key or hosted service.

## Install in Codex

Requires Node.js 20 or newer. Install the same release file once, then point Codex at it:

```sh
npm install -g https://github.com/ahump20/gta6-mcp/releases/download/v0.1.5/gta6-mcp-0.1.5.tgz
codex mcp add gta6 -- gta6-mcp
```

`codex mcp list` shows it, and `/mcp` shows it inside Codex. npm 11 prints a note that the package's build script was skipped. That is expected: the release file is already built.

Codex saves this in `~/.codex/config.toml`. OpenAI's documentation says the Codex CLI, the ChatGPT desktop app and the IDE extension share that file.

Install first, because Codex gives a server about one second to start before it answers. Installed, this one starts in a tenth of a second. Through `npx` it took 5 seconds, and 11 on the first download, so Codex answered without the tools.

To run it through `npx` anyway, with nothing installed, put this in `~/.codex/config.toml` instead:

```toml
[mcp_servers.gta6]
command = "npx"
args = ["-y", "https://github.com/ahump20/gta6-mcp/releases/download/v0.1.5/gta6-mcp-0.1.5.tgz"]
required = true
startup_timeout_sec = 60
```

`required` makes Codex wait for the server. It also means Codex reports a startup failure whenever the server cannot start, for example with no network.

An operator who holds their own written permission from Fandom passes the setting with `--env`: `codex mcp add gta6 --env GTA6_MCP_FANDOM_PERMISSION=granted -- gta6-mcp`.

To remove it: `codex mcp remove gta6`, then `npm uninstall -g gta6-mcp`.

Both routes were tested with Codex CLI 0.166.0 on v0.1.1 and returned the same 22 reports Claude Code gets. The installed route was run again on v0.1.3 with a plain question, and Codex returned the 18 code names and 18 Easter eggs. The desktop app and the IDE extension were not run. The record is sections 20, 22 and 24 of [docs/VERIFICATION.md](docs/VERIFICATION.md).

## Tools

All four are read-only and take an optional `spoilers` level: `hints` (default), `discovery` or `full`.

| Tool | What it does |
|---|---|
| `list_cheats` | Cheats with an evidence label. Confirmed only by default; `include_unverified: true` adds reports and disputes. Optional `platform`: `ps5` or `xbox-series`. |
| `easter_eggs` | Reviewed Easter eggs and secrets, and reviewed community reports, each labelled. Optional `topic`. |
| `search_gta6` | Search the approved wikis for GTA VI pages. |
| `get_page` | Read one page or section as bounded plain text. `source`: `fandom` (default, off unless permitted), `wikipedia`, or `gtawiki` (recognised, never requested). |

Every result has the same shape: `status`, `summary`, `results`, `sources` and `notices`.

- `status` is one of `ok`, `no_verified_results`, `not_found_page`, `not_found_section`, `upstream_unavailable`, `partial`.
- `notices` say what is missing or limited: `truncated`, `stale_cache`, `conflict`, `coverage_gap`, `unresolved_template`, `spoiler_withheld`.
- `sources` give the page or post, its licence and when it was read.

## Evidence labels

- `confirmed`: an exact match to a reviewed approval whose supporting text was re-read and still matches, with no open dispute. Approval needs official documentation, a guide's own stated test of the input, effect and platform, two independent reports, or two independent gameplay videos whose frames a reviewer inspected.
- `unverified`: reported by a source. Not a working code.
- `conflicting`: sources disagree. Each variant is returned with its source.
- `debunked`: shown false. No cheat currently carries this label.

There is deliberately **no `cross-confirmed` level** in this repo. The guides that print cheat tables all read the same in-game list, so matching tables are one origin, not two independent ones. Two guides printing the same input does not promote it. See [docs/VERIFICATION.md §25](docs/VERIFICATION.md).

A wiki, a social post, a screenshot or a single video never confirms a cheat. The rules and the reviewed data are in [`data/evidence.json`](data/evidence.json), described by [`docs/evidence.schema.json`](docs/evidence.schema.json).

## Spoilers

Default-deny. Content is returned at a level only if a reviewer classified that exact content for it. Anything unreviewed is withheld at `hints` and `discovery`, and returned at `full` labelled as unreviewed source text. See [docs/SPOILERS.md](docs/SPOILERS.md).

## What it does not do

- It does not read Reddit, X, YouTube or TikTok at run time. Each needs an account and a credential.
- It does not enter cheats, play the game or change anything.
- It does not include leaked material.

## Related projects

- [LeonidaLab/gta6-mcp](https://github.com/LeonidaLab/gta6-mcp): release date, platforms, prices and editions, each marked official, reported or not announced. A good companion for those questions.
- [Ro25v04/gta6-mcp](https://github.com/Ro25v04/gta6-mcp): a reader for the Fandom GTA Wiki. This project borrows its list of helper sub-pages to skip in search.
- [Santy1422/gta6-mcp](https://github.com/Santy1422/gta6-mcp): lets Claude play the game on a PS5 through Remote Play.

## Changelog

- **2026-12-12 — v0.1.5:** Fandom cache entries expire while idle, with timers that allow normal process exit and a final expiration check before fallback. Wikipedia's stale fallback and default-disabled Fandom access are preserved.
- **2026-12-11 — v0.1.4:** MCP SDK 2.5.0; every tool declares all four MCP hints; Fandom reads stay inside Fandom's written permission; wiki text such as `&amp;lt;` is decoded once, not twice. Evidence unchanged: 0 confirmed, 22 reports, 18 Easter eggs.
- **2026-11-29 — evidence refresh (this change, as of Nov 29, 2026):** re-read Dexerto, RockstarSpy, GameSpot (live again), Checkpoint, tracker.gg and Insider Gaming; recorded the story-gate, the Dexerto input disagreements, and the unlock conflicts in [docs/VERIFICATION.md §25](docs/VERIFICATION.md); added [docs/LAUNCH.md](docs/LAUNCH.md). **Nothing was promoted:** confirmed stays 0, the 18 manifest codes stay unverified, Attack Force stays conflicting. Next re-check trigger: the next patch, or a guide stating its own test of a specific input + effect + platform, or two frame-inspected gameplay videos sharing no origin.
- **2026-11-22 — v0.1.3:** removed one wrongly-listed Easter egg (the "before GTA 6" meme; see VERIFICATION §23). 17 guide-listed Easter eggs plus 1 community report.
- **2026-11-22 — v0.1.2:** 18 reported codes, 18 Easter eggs (one later removed), default calls that report counts.

## Develop

```sh
npm ci
npm run typecheck && npm test && npm run build
npm run validate:evidence && npm run check:fixtures
npm run smoke        # live protocol test, both protocol eras
```

## Licence

Code: MIT, see [LICENSE](LICENSE). Wiki text, publisher quotations and community links keep their own terms, see [NOTICE.md](NOTICE.md).
