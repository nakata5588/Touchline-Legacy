# Historical careers — decision record 003

User direction: begin in 2001/02 (CM 01/02), with a longer-term ambition to support starting in earlier seasons such as 1992/93, and retain a changing football world over a single career.

## In-game priority, 2026-12-28

The first step for H03 is a [separate native profile](CODESPACES.md#carreira-histórica) with Changing rules and Real regens selected for a new career. Check both settings before starting. The game uses retirements to make room for a real player, so exact debut dates are not guaranteed. The standalone planner is paused. It does not drive events in Bosman.

## Existing game vs companion

The installed Bosman Edition remains the source of truth for simulation, results, promotions, transfers and career time. Its README documents starting seasons 2001/02–2026/27, changing competition rules and a Real Regens option. Investigate these supported options first rather than duplicating behavior. The current real 2001/02 save has changing rules enabled; Real Regens has not been validated in an actual long career. The 1992/93 starting point is a future research target, not a supported starting season in our current integration.

The first version uses the user's 2001/02 save, not a new game database. For an earlier start we must establish compatible historical data, rules, a supported import and calendar behavior; the timeline format alone cannot set the original engine's start year.

## Design rules

- A historical anchor describes when people, organizations or contextual changes become eligible to enter the world. The player can influence football outcomes. No forced historical match results, winners, managerial appointments, transfer destinations or contract outcomes.
- Player and staff entry: future cohorts with an appropriate age/entry date and unique identity; reconcile against game-created people first. No duplicates of existing Real Regens or forced transfers.
- Clubs: formation, rename, merger or competition-entry candidates require a verified timeline and supported engine capability. Promotion and relegation arise from the simulation, not real-world outcomes.
- Competitions: prefer changing rules already supplied by Bosman. Historical rules and structure require explicit validation for each season and jurisdiction.
- Sponsors: introduction/exit of eligible sponsors and markets, not automatic real contracts. Monetary terms and negotiations remain future features; the core is independent of historical commercial outcomes.
- Each event has a stable event and subject ID, exact date, category and provenance reference. Date accuracy, data access, identities and missing information must be verified before an event is treated as historical. Fictional data must be marked fictional.
- Stable identities across snapshots require a future reconciliation model. Raw staff row IDs from the save are local to the snapshot/career and are not global IDs.

## Implemented planning layer

`src/companion/history.ts` defines a versioned JSON event package. It validates dates and identifiers, rejects duplicate event IDs, sorts in date order and lists events in (previous snapshot date, current snapshot date] while excluding explicitly acknowledged events. No state in the original game changes. The example package in `examples/timeline-fictional.json` contains only original fictitious examples, not real player or brand records.

```sh
npm run bosman -- timeline examples/timeline-fictional.json 2001-07-29 2003-07-01
```

The current date comes from a user-confirmed snapshot interval: the save inspector decodes the starting season, not the current in-game calendar. Future milestone: reconcile events with verified in-game snapshots, retain per-career acknowledgements, then explore only supported integration paths. Until verified, event notices are planning information, not changes to the engine.

## Milestones

| ID | Deliverable | Status |
|---|---|---|
| H01 | Read real save season metadata and extract one named club roster | Implemented and checked on our 2001/02 career |
| H02 | Versioned chronological event plan with validation and synthetic tests | Implemented; notices only |
| H03 | Confirm actual Real Regens behavior across at least one season and compare against expected entry records | One transition checked in the 0.9.0 game log: 146 entries in 2002/03, see [audit](AUDITORIA.md). Comparison with expected records and longer runs pending |
| H04 | Decode current date and match/competition data; snapshot and identity matching | Pending |
| H05 | Establish provenance-backed historical player, staff, club and sponsorship datasets | First 29 independently researched player candidates in [newgens v0.1](../data/newgens/README.md); other categories pending |
| H06 | Investigate earlier start (1992/93) via supported compatible custom database/calendar | Research target; not playable |
| H07 | Integration of historically timed data via supported game features or interfaces | Pending; ability varies by event type |

First establish reliable read-only data, then expand. No historical event is represented as happening inside the game until observed.
