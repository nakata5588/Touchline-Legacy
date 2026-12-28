# Roadmap — installed-engine companion

| Phase | Theme | Player-visible outcome |
|---|---|---|
| B01 | Local integration | Launch and identify the installed game; discover local career files; validate a real installation |
| R1 | Private Codespaces runtime (priority gate) | Launch actual Bosman, play/save/reload in the browser; pending live acceptance. See [setup](CODESPACES.md) |
| B02 | Read-only career data | Season and named roster read verified; current date, attributes, fixtures/results pending |
| H01–H07 | Historical careers | Chronological planner implemented; real cohorts and earlier start research pending (see [historical careers](HISTORICAL-CAREERS.md)) |
| B03 | Modern companion UI | Search, squad planner, recruitment filters, scouting and dashboard using validated career data |
| B04 | Analysis | Historical snapshots, opponent reports, match statistics and development/financial analysis where supported |
| B05 | Desktop experience | One entry point to launch the installed game and companion; explore documented interoperable functionality |

The installed game remains the engine and source of truth. No write-back or gameplay integrations are assumed: investigate documented interfaces, compatibility and tests first. The independent simulator roadmap is paused; code remains in the same repository for experiments.
