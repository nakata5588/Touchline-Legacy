# Touchline Legacy

**Working title · 0.1.0-alpha · Phase 01 foundation**

An original football-management simulator with a fast, accessible career loop and room for modern recruitment, analysis, tactics and player development. The design prioritises football decisions over repetitive screens.

## Project direction

- A rapid retro-style management experience with an original interface, simulation and data.
- A modular, deterministic engine that can be tested without a graphical interface.
- Desktop-friendly operation, initially through a browser; a standalone desktop package can be evaluated later.
- Modern scouting, contracts, finances, training, analytics and competition rules will be introduced in measured increments.

The public [Bosman Edition](https://github.com/maxevans60/cm0102-bosman-edition) is a technical reference for portability, modular feature switches and regression testing. This repository does **not** contain the original Championship Manager executable, its recompiled functions, its database, visual assets or unpublished Bosman functionality. Any eventual reuse of independent open-source utilities requires a provenance and licence review; see [PROVENANCE](docs/PROVENANCE.md).

## Start here

Requires Node.js 24 LTS (no external npm packages for this initial prototype).

```sh
npm test
npm run demo
```

The demo creates a fictional career, selects a club's starting XI, simulates a round, prints a table and checks a save/load round trip. It is an engineering proof of concept, not a finished game.

- [Phase 01 scope and acceptance criteria](docs/PHASE-01.md)
- [Technical architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Source and asset provenance](docs/PROVENANCE.md)

## Status

The first technical phase is defined. The headless proof of concept is implemented; the first GitHub CI run passed. The playable graphical career loop, persistent disk/IndexedDB integration and richer simulation remain future work.

No brand, club or player rights are implied. The demo clubs and players are fictional.
