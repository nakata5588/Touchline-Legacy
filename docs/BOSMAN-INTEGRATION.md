# Decision record 002 — Existing game as simulation engine

Status: updated 2026-12-28. In-game use takes priority.

Current evidence and supported extension points: [AUDITORIA.md](AUDITORIA.md).

## Decision

The user prioritises the gameplay and simulation of the original CM 01/02 available through an existing Bosman Edition installation. The installed game, not the experimental TypeScript engine, will own matches, progression and game decisions. The separate planner is paused. The supported game interface is the intended place to play and manage the career. No engine reconstruction, binary translation, original assets or bundled game files are required.

## Native profile

The opt-in historical launch uses documented settings of the existing installation. It gives the game a separate home and data directory. No executable patches, save edits or new menus are included. Public build inputs currently target 0.8.16. Verify any extension route for the actual installed version before implementing new menus. See [the acceptance procedure](CODESPACES.md#carreira-histórica).

## Architecture

- **Existing installation**: selected by the user; launched as an external process, unmodified.
- **Local launcher**: `src/desktop/bosman.ts` and `src/desktop/cli.ts`; explicit executable selection, no shell interpolation or automatic downloads.
- **Local inventory**: read-only metadata in the documented save folder, with explicit folder override. No file parsing or uploads.
- **Read-only data adapter**: `src/companion/save-inspect.ts` reads confirmed structural metadata and a selected club squad from the user-provided save. Unknown or invalid records fail closed. Current date, attributes, match results, and normalized identity history remain future work.
- **Read-only panel**: `src/desktop/panel.ts` serves the independent UI in `src/panel` on loopback. See [the panel guide](PAINEL.md).
- **Paused prototype**: existing `src/core`, `src/data`, `src/ui`; kept for experiments and regression testing, never presented as the existing game's simulation.

## B01 acceptance checklist

- [x] Update repository direction without deleting previous work.
- [x] Command for launching an explicitly selected local executable, tested with a synthetic process.
- [x] Read-only file inventory in the documented save directory; synthetic tests.
- [x] Verify user-supplied Bosman Edition 0.9.0 Linux AppImage in an isolated local test session; new career and save created normally.
- [x] Generated an actual test save in the installed game and validated inventory discovery; retain privately.
- [x] Establish a first read-only data adapter for season metadata and selected club roster. Checked the actual save; unresolved references are not guessed.
- [x] CLI displays verified season metadata and 25 roster names from the real career.
- [ ] Decode match/fixture details and current game date; in-game sync remains pending.
- [x] Browser planning panel for saved rosters tested with synthetic careers. The private Codespaces career still needs a live check.

## Runtime smoke test — 2026-12-27

- Official version: 0.9.0 Linux x86_64 AppImage, supplied by the user; SHA-256 matched the published release digest.
- Isolated Linux test display, AppImage extraction-and-run mode, software rendering and standalone X display setup. Existing executable unmodified.
- Career: Portugal, 2001/02 (3.9.60 database), Benfica, 29 July 2001. Reached manager news, saved through the game UI.
- The local CLI inventory listed the actual 74,813,843-byte save. Save content and bundled game files are not included in the repository. No restore test yet.

## Read-only data test — 2026-12-27

The stored save was recovered from the private checkpoint and inspected without modification. Container v3, 107 members; Bosman 0.9.0, season start 2001, changing rules true. Club roster selection for the confirmed in-game club returned 25 names, matching the earlier UI squad listing; 18 nonnegative roster references could not be resolved against the available staff table and were omitted. Compressed format tested only with synthetic fixtures. SHA-256 unchanged. No real data rows are committed.

## Codespaces trial (R1)

See [private Codespaces setup and acceptance](CODESPACES.md). The default start command now attempts the actual external installation; the legacy browser demo is explicit. The new shell runner uses virtual X, password-protected loopback VNC and noVNC, plus the pinned 0.9.0 digest. Actual Codespaces browser smoke testing is pending.

## Next inputs

1. Use the private test save created by our isolated 0.9.0 session; keep it out of the public repository.
2. Verify current date, fixtures, match results and player attributes against the game UI.
3. Test Real Regens and historical rules through a real season transition. See [HISTORICAL-CAREERS](HISTORICAL-CAREERS.md).

Do not claim live integration, write-back, new engine features or compatibility until observed. The publicly documented paths are in the [Bosman README](https://github.com/maxevans60/cm0102-bosman-edition#install).
