# Prototype 01 — independent simulation (paused)

**Working title · 0.1.0-alpha · Phase 01 playable prototype**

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
npm run test:ui
npm start
```

Open **http://127.0.0.1:4173/** after running `npm start`. This builds the browser version into `dist/` and starts a local HTTP server; use the same address and browser profile to resume a save. No external server or npm dependencies are required. The interface is currently in Portuguese (Portugal).

The demo creates a fictional career, selects a club's starting XI, simulates a round, prints a table and checks a save/load round trip. It is an engineering proof of concept, not a finished game.

- [Phase 01 scope and acceptance criteria](docs/PHASE-01.md)
- [Technical architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Source and asset provenance](docs/PROVENANCE.md)

## Status

The browser prototype includes career creation, a dashboard, squad selection (fixed 4-3-3), results with goals and shots, calendar, standings and local autosaves. An explicit JSON save export/import is available; a valid previous save can be recovered if the current save is damaged. Storage is single-career, per browser profile and origin, and intended for one active tab. Export a file before clearing browser data or switching devices.

The headless simulator, storage adapter and built UI event/render regression tests pass. A real-browser visual smoke test remains pending; the current execution environment lacks a Chromium binary. No packaged Windows executable or hosted deployment has been released. See [Phase 01](docs/PHASE-01.md) for acceptance status.

No brand, club or player rights are implied. The demo clubs and players are fictional.
