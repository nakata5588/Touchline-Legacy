# Touchline Legacy

**Current direction · Bosman Edition companion · external original game engine**

The project now prioritises the existing CM 01/02 experience. An independently installed Bosman Edition runs the football career; Touchline Legacy is a separate companion for modern workflow, analysis and recruitment features. It must not simulate substitute match results or alter the installed game engine.

## First integration milestone

Requires Node.js 24 and a separately installed Bosman Edition. No external npm packages.

```sh
npm test
npm run bosman -- help
npm run bosman -- launch "<path to installed Bosman executable>"
npm run bosman -- files "<optional save folder>"
```

The launch command starts the executable explicitly selected by the user. The files command lists names, timestamps and sizes in the local folder, using Bosman's documented default save location when no path is supplied. It does not open or modify game files and does not send data anywhere.

**Verified runtime:** the user-supplied Bosman Edition 0.9.0 Linux AppImage (official release SHA-256 verified) was run in an isolated Linux test session through the AppImage's extraction-and-run mode. A Portugal-only 2001/02 career was created at Benfica, saved from the actual game UI, and detected by the companion inventory command. The direct launcher was previously tested with a synthetic process; the AppImage session required special display setup. No save decoder, live data integration or engine modification exists yet. The generated test save is retained privately, not in this repository.

## Architecture and project history

- [Current integration plan](docs/BOSMAN-INTEGRATION.md)
- [Roadmap](docs/ROADMAP.md)
- [Provenance](docs/PROVENANCE.md)
- [Paused independent simulation prototype](docs/PROTOTYPE-01.md)

The earlier TypeScript simulation and browser UI remain available for experimental work (`npm start`), but are not the engine or production career interface for the companion. Its six fictional clubs and saves are not connected to the Bosman installation.
