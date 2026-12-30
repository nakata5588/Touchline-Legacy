# Architecture / decision record 001

> Historical, paused independent simulation prototype. The current direction is defined in [BOSMAN-INTEGRATION.md](BOSMAN-INTEGRATION.md).


Status: proposed baseline, subject to confirmation before the graphical production app.

## Technical direction

Use a dependency-light TypeScript engine (Node.js 24 for development/tests), with a browser UI adapter. This suits fast iteration, browser delivery and automated regression tests. The engine is platform independent and has no DOM, file-system or network dependency.

A native desktop wrapper (e.g. Electron/Tauri) is a later decision, not a dependency of the first prototype. The public Bosman project's C/SDL2 portability approach is an architectural reference rather than a dependency. Its recompiler requires the proprietary original executable, which is not part of this project's engine.

## Layers

- **Domain** (`src/core/types.ts`): stable IDs; players, clubs, fixtures, career snapshot.
- **Simulation** (`src/core/simulation.ts`): local deterministic random state, match outcome and statistics. No hidden global randomness. Replaceable when richer models are implemented.
- **Competition** (`src/core/league.ts`): validated round-robin fixtures, standings as derived state.
- **Application** (`src/core/career.ts`): create career, select XI, advance round, serialize/deserialize. Commands return new state; no mutation of previous snapshots.
- **Data** (`src/data/synthetic.ts`): original synthetic test league. Import adapters for licensed datasets can be added later.
- **Adapters** (`src/cli/demo.ts`, `src/ui`, `src/adapters/storage.ts`): UI, CLI, storage and export. The engine is sole source of truth.
- **Tests** (`tests`): deterministic replay, full season, valid selection, save validation and standings invariants.

## Save format

Versioned JSON, schema version 1. Career snapshot contains seed, human club, round, lineups, clubs and player records, fixtures and accepted results. Standings are derived from results, not duplicated. Match randomness is keyed to the career seed and fixture; reloading cannot reroll a previously completed match.

Phase 01 uses a storage adapter backed by browser localStorage, with one active career per origin and browser profile. Every successful career mutation stores a validated JSON snapshot. The previous valid snapshot is retained in a separate backup key; invalid primary snapshots are not copied over a valid backup. Individual storage writes are atomic, but the two-key operation is not transactional. Storage failures are surfaced and manual export remains available. The UI provides explicit save, JSON export/import and validated recovery. Multiple simultaneous tabs and cloud sync are out of scope. Larger datasets may require IndexedDB or a local file store. Schema version 1 is unchanged.

## Browser build

`scripts/build.mjs` compiles the existing TypeScript modules using Node 24 type stripping, rewriting relative import extensions to JavaScript. The static shell and UI modules remain separate from the core. `npm run demo:web` builds and serves the result on loopback. Node's experimental type-stripping API is deliberately used to avoid build dependencies at this stage; future production tooling may replace it. The game is currently not a native Windows executable.

## Future architectural contracts

- Competition rules as configurable data, not global hard-coded switches.
- Match statistics/events written to a stable versioned schema.
- User settings separate from career state; enabled gameplay rules recorded per career.
- No UI logic inside match, transfers, development or scheduling modules.
- Each new feature requires observable outputs and test coverage; simulation and UI can evolve independently.

## Constraints

Game-specific source, data and assets are original or appropriately licensed. No proprietary executable or generated proprietary function copies. No external API required in Phase 01. The first implementation privileges correctness over realism; calibrate simulation only after stable reproducible tests.
