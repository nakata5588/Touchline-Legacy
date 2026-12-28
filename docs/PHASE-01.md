# Phase 01 — Foundation and vertical slice

> Historical, paused independent simulation prototype. The current direction is defined in [BOSMAN-INTEGRATION.md](BOSMAN-INTEGRATION.md).


## Objective

Establish a repeatable, testable project before investing in graphics, databases or complex simulation. We want a complete, small loop rather than dozens of unfinished screens:

**New career → choose club → squad → select XI → next match → result and league table → continue → save/reload.**

The first competition uses six fictional clubs, an original match engine and a double round robin. It is a technical test league, not representative of the final game's size.

## Work packages

| ID | Deliverable | Initial status |
|---|---|---|
| P01.1 | Repository structure, decisions, provenance policy | Foundation published to GitHub |
| P01.2 | Data model with stable player/club IDs and test database | Headless baseline |
| P01.3 | Fixture generator and deterministic result simulator | Headless baseline |
| P01.4 | Squad selection, roster validation, derived standings | Headless baseline |
| P01.5 | Versioned career serialization and save/load round trip | Browser storage and recovery implemented; adapter and UI event tests pass |
| P01.6 | Automated tests and CI workflow | Local engine/storage/UI regression tests pass; initial GitHub CI passed |
| P01.7 | Graphical vertical slice, keyboard navigation and original visual language | Browser interface implemented; visual smoke test pending |
| P01.8 | Performance baseline and one-season soak test | Headless season and built UI event tests pass; real-browser and larger-world benchmarks pending |

## Acceptance criteria for completing Phase 01

- [x] Development repository created; foundation committed. Repository visibility is currently public.
- [x] Initial GitHub CI passes; workflow is configured for push and pull request. No original game files or proprietary databases in the repository.
- [ ] User can create a career in an actual interface and choose any test club.
- [ ] User can view the squad, select a legal XI, see the next opponent and start the match.
- [ ] A match produces a result, basic statistics and a readable summary; the league table updates exactly once.
- [ ] The user can advance through all ten rounds in the graphical interface without crashes or duplicate fixtures (headless full-season test already passes).
- [ ] A save can be closed and reopened without losing selected club, date/round, lineup, results or table.
- [x] Identical initial state and seed produce identical results; regression tests capture this.
- [x] Current headless features work with a wholly synthetic dataset; external data is not required for testing.
- [ ] UI has original branding, layout and assets. Usability and performance are measured and documented.
- [ ] A release candidate is tagged 0.1.0 only after the above are verified.

## Latest implementation and verification

- Portuguese (Portugal) browser interface: career selection, dashboard, squad/4-3-3 selection, match results, calendar, standings.
- Single-career localStorage autosave, explicit save, JSON export/import, validated recovery from a previous snapshot.
- Local tests: 10 engine/storage tests and 1 built-UI event/render test. The latter exercises club selection, XI changes, all 10 rounds and 30 results, menu/resume, import, standings/calendar and recovery with a lightweight DOM harness. It is not a real browser rendering test.
- Local HTTP server responded successfully. A Chromium/Playwright smoke test was attempted, but the Chromium binary is absent in this execution environment. Therefore the graphical, reload, keyboard and visual acceptance boxes remain unchecked.
- No release tag or hosted web version yet. Development uses Node.js 24 and `npm run demo:web`.

## Out of scope in this phase

Historical databases, real photographs/logos, 2D pitch animation, online multiplayer, advanced AI, transfers, detailed coaching, competition types beyond the test league, and international football. These should not become blockers for the vertical slice.

## First real UI milestone

Build only four functional views: career creation, squad and lineup, matchday, season overview. UI state calls the engine through commands and reads derived views; rendering never decides match results. Use keyboard-friendly controls and accessible tables. No recreation of a proprietary game interface.

## Definition of done for individual work

Tests for changed core logic; no unexplained data changes; stable save schema or explicit migration; documentation kept current; reproducible run command; no copied proprietary expressions/assets. Use small commits and feature flags for experimental rules.
