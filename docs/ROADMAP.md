# Roadmap — in-game historical careers

The active milestone is a real 2001/02 game, save, reload and first season transition using the installed Bosman UI. Keep the separate planner paused. New features should be available in the game itself.

| Phase | Theme | Player-visible outcome |
|---|---|---|
| H03a | [Native test profile](CODESPACES.md#carreira-histórica) | First-run settings and synthetic rule reader tested. Explicit native save-folder default for new profiles; existing settings preserved; read-only diagnostic tested. Live 0.9.0 save/reload and real player intake pending. |
| B01 | Local integration | Launch and identify the installed game; discover local career files; validate a real installation |
| R1 | Private Codespaces runtime (priority gate) | Launch actual Bosman, play/save/reload in the browser; browser opened per user, save/reload pending. See [setup](CODESPACES.md) |
| R1-W | [Native Windows test](DESKTOP.md) | Same branch and historical settings; synthetic profile and isolation tests passed, live Windows save/reload pending. |
| B02 | Read-only career data | Season and named roster read verified; current date, attributes, fixtures/results pending |
| H01–H07 | Historical careers | Chronological planner implemented; real cohorts and earlier start research pending (see [historical careers](HISTORICAL-CAREERS.md)) |
| B03 | Standalone UI (paused) | [First panel](PAINEL.md) implemented for club and player search, manual XIs, scouting priorities and notes. Real Codespaces data check pending |
| B04 | Analysis | One local roster comparison baseline implemented. Opponent reports, match statistics and development/financial analysis pending |
| B05 | Desktop experience | Use native game features. New menus need a supported extension mechanism or compatible build inputs. |

The installed game remains the engine and source of truth. No write-back or gameplay integrations are assumed: investigate documented interfaces, compatibility and tests first. The independent simulator roadmap is paused; code remains in the same repository for experiments.


## Sequencing after the first real save

- Confirm the native save directory, season, rules, one match and reload before any new feature.
- Verify one season transition (competition change news, league format, new players); hand roster/regen investigation to the separate historical-player workstream. No duplicated player dataset.
- Inventory native 0.9.0 features before proposing replacements. Team views, saved teams, staff attributes, finances visibility, graphics and positional fit are already documented options, not new Touchline implementations. Enable additional rules only after a deliberate choice.
- Evaluate supported custom database and editor interfaces with private test copies. Distinguish an editor field from an in-game management mechanic. A ticket-price decision, sponsorship negotiation, facilities construction or new native menu needs a documented integration route or author cooperation; do not promise it based on save editing.
- The upstream source is 0.8.16 and additional 0.9.0 source is unpublished. Do not copy or recreate proprietary engine/UI code, patch the binary, or distribute protected game assets. A supported extension path or author-provided permissions would be evaluated before native custom menu work.

