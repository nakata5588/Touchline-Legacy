# Roadmap — in-game historical careers

The active milestone is a real 2001/02 game, save, reload and first season transition using the installed Bosman UI. Keep the separate planner paused. New features should be available in the game itself.

| Phase | Theme | Player-visible outcome |
|---|---|---|
| H03a | [Native test profile](CODESPACES.md#carreira-histórica) | First-run settings and synthetic rule reader tested. Live 0.9.0 save/reload and real player intake pending. |
| B01 | Local integration | Launch and identify the installed game; discover local career files; validate a real installation |
| R1 | Private Codespaces runtime (priority gate) | Launch actual Bosman, play/save/reload in the browser; browser opened per user, save/reload pending. See [setup](CODESPACES.md) |
| B02 | Read-only career data | Season and named roster read verified; current date, attributes, fixtures/results pending |
| H01–H07 | Historical careers | Chronological planner implemented; real cohorts and earlier start research pending (see [historical careers](HISTORICAL-CAREERS.md)) |
| B03 | Standalone UI (paused) | [First panel](PAINEL.md) implemented for club and player search, manual XIs, scouting priorities and notes. Real Codespaces data check pending |
| B04 | Analysis | One local roster comparison baseline implemented. Opponent reports, match statistics and development/financial analysis pending |
| B05 | Desktop experience | Use native game features. New menus need a supported extension mechanism or compatible build inputs. |

The installed game remains the engine and source of truth. No write-back or gameplay integrations are assumed: investigate documented interfaces, compatibility and tests first. The independent simulator roadmap is paused; code remains in the same repository for experiments.
