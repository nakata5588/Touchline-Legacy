# Roadmap — installed-engine companion

| Phase | Theme | Player-visible outcome |
|---|---|---|
| B01 | Local integration | Launch and identify the installed game; discover local career files; validate a real installation |
| R1 | Private Codespaces runtime (priority gate) | Launch actual Bosman, play/save/reload in the browser; browser opened per user, save/reload pending. See [setup](CODESPACES.md) |
| B02 | Read-only career data | Season and named roster read verified; current date, attributes, fixtures/results pending |
| H01–H07 | Historical careers | Chronological planner implemented; real cohorts and earlier start research pending (see [historical careers](HISTORICAL-CAREERS.md)) |
| B03 | Modern companion UI | [First panel](PAINEL.md) implemented for club and player search, manual XIs, scouting priorities and notes. Real Codespaces data check pending |
| B04 | Analysis | One local roster comparison baseline implemented. Opponent reports, match statistics and development/financial analysis pending |
| B05 | Desktop experience | One entry point to launch the installed game and companion; explore documented interoperable functionality |

The installed game remains the engine and source of truth. No write-back or gameplay integrations are assumed: investigate documented interfaces, compatibility and tests first. The independent simulator roadmap is paused; code remains in the same repository for experiments.
