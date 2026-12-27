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
- [ ] Verify on the user's actual Bosman Edition installation with a known version.
- [ ] Confirm an accessible documented export/interface or obtain a user-provided sample save and establish a read-only parsing plan.
- [ ] Demonstrate the companion showing verified information from that actual career.

## Next inputs

1. Installed Bosman version and operating system.
2. Actual save or documented/available export from a minimal test career provided by the user; keep private data out of the public repository.
3. Compare one manually verified squad, fixture and result against any parsed data.

Do not claim live integration, write-back, new engine features or compatibility until observed. The publicly documented paths are in the [Bosman README](https://github.com/maxevans60/cm0102-bosman-edition#install).
