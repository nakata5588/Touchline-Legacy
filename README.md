# Touchline Legacy

**Current direction · Bosman Edition companion · external original game engine**

The project now prioritises the existing CM 01/02 experience. An independently installed Bosman Edition runs the football career; Touchline Legacy is a separate companion for modern workflow, analysis and recruitment features. It must not simulate substitute match results or alter the installed game engine.

## Run the real game in Codespaces (trial)

Follow [the private Codespaces setup](docs/CODESPACES.md), then run `npm start`. This launches the verified separately provisioned Bosman AppImage and remote desktop, never the demo. Real browser/career acceptance is pending.

## Painel de carreira · português

Com o jogo aberto, guarda uma carreira e abre um **segundo terminal** no mesmo Codespace. Usa Node 24 e corre `npm run painel`. Mantém a porta **6081 privada** e abre o link de sessão impresso no terminal. [Guia do painel](docs/PAINEL.md).

The optional read-only planner runs alongside the game. It uses saved roster data for manual XIs, scouting notes, a comparison baseline and career reminders. It does not write into the game.

## First integration milestone

Requires Node.js 24 and a separately installed Bosman Edition. No external npm packages.

```sh
npm test
npm run bosman -- help
npm run bosman -- launch "<path to installed Bosman executable>"
npm run bosman -- files "<optional save folder>"
npm run bosman -- inspect "<career.sav>"
npm run bosman -- squad "<career.sav>" "<full club name>"
npm run bosman -- timeline examples/timeline-fictional.json 2001-07-29 2003-07-01
```

The launch command starts the executable explicitly selected by the user. The files command lists names, timestamps and sizes in the local folder, using Bosman's documented default save location when no path is supplied. It does not open or modify game files and does not send data anywhere.

**Verified runtime:** the user-supplied Bosman Edition 0.9.0 Linux AppImage (official release SHA-256 verified) was run in an isolated Linux test session through the AppImage's extraction-and-run mode. A Portugal-only 2001/02 career was created at Benfica, saved from the actual game UI, and detected by the companion inventory command. The direct launcher was previously tested with a synthetic process; the AppImage session required special display setup. The companion now reads the save container, Bosman/starting-season metadata and an explicitly selected club roster. Verified 107 container members, year 2001, changing rules enabled, Bosman 0.9.0; 25 roster names resolved for the test club, 18 references unresolved and explicitly omitted. Squad attributes, current game date, fixtures, results, detailed finances, live sync and write-back are not implemented. Compressed metadata/roster support is tested on synthetic fixtures only. The generated test save is retained privately, not in this repository.

## Architecture and project history

- [Current integration plan](docs/BOSMAN-INTEGRATION.md)
- [Roadmap](docs/ROADMAP.md)
- [Historical careers and event plan](docs/HISTORICAL-CAREERS.md)
- [Provenance](docs/PROVENANCE.md)
- [Paused independent simulation prototype](docs/PROTOTYPE-01.md)

The earlier TypeScript simulation and browser UI remain available for experimental work (`npm run demo:web`), but are not the engine or production career interface for the companion. Its six fictional clubs and saves are not connected to the Bosman installation.
