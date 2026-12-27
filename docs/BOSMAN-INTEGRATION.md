# Decision record 002 — Existing game as simulation engine

Status: accepted project direction; integration under development (2026-12-27).

## Decision

The user prioritises the gameplay and simulation of the original CM 01/02 available through an existing Bosman Edition installation. The installed game, not the experimental TypeScript engine, will own matches, progression and game decisions. Touchline Legacy will be an independent desktop-oriented companion. No engine reconstruction, binary translation, original assets or bundled game files are required.

## Architecture

- **Existing installation**: selected by the user; launched as an external process, unmodified.
- **Local launcher**: `src/desktop/bosman.ts` and `src/desktop/cli.ts`; explicit executable selection, no shell interpolation or automatic downloads.
- **Local inventory**: read-only metadata in the documented save folder, with explicit folder override. No file parsing or uploads.
- **Future data adapter**: verified documented export/interface or user-provided save; version-aware validation and a normalized read-only career model. Investigate actual compatibility before claiming it.
- **Future dashboard**: independently designed analysis, scouting and planning UI; no simulated substitutes for missing game data.
- **Paused prototype**: existing `src/core`, `src/data`, `src/ui`; kept for experiments and regression testing, never presented as the existing game's simulation.

## B01 acceptance checklist

- [x] Update repository direction without deleting previous work.
- [x] Command for launching an explicitly selected local executable, tested with a synthetic process.
- [x] Read-only file inventory in the documented save directory; synthetic tests.
- [x] Verify user-supplied Bosman Edition 0.9.0 Linux AppImage in an isolated local test session; new career and save created normally.
- [x] Generated an actual test save in the installed game and validated inventory discovery; retain privately.
- [ ] Establish a read-only data adapter using a documented interface or applicable save format.
- [ ] Demonstrate the companion showing verified information from that actual career.

## Runtime smoke test — 2026-12-27

- Official version: 0.9.0 Linux x86_64 AppImage, supplied by the user; SHA-256 matched the published release digest.
- Isolated Linux test display, AppImage extraction-and-run mode, software rendering and standalone X display setup. Existing executable unmodified.
- Career: Portugal, 2001/02 (3.9.60 database), Benfica, 29 July 2001. Reached manager news, saved through the game UI.
- The local CLI inventory listed the actual 74,813,843-byte save. Save content and bundled game files are not included in the repository. No decoder or restore test yet.

## Next inputs

1. Use the private test save created by our isolated 0.9.0 session; keep it out of the public repository.
2. Identify an applicable documented export/interface or save format.
3. Compare one manually verified squad, fixture and result against any read-only adapter output.

Do not claim live integration, write-back, new engine features or compatibility until observed. The publicly documented paths are in the [Bosman README](https://github.com/maxevans60/cm0102-bosman-edition#install).
