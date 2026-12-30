# Provenance and third-party material

## Technical reference

CM 01/02: Bosman Edition:
https://github.com/maxevans60/cm0102-bosman-edition

Its README describes a C static-recompilation toolchain, an SDL2 runtime, checked integration points, and automated regression tests. The published code is version 0.8.16; the additional 0.9.0 code is not published. The upstream [licence](https://github.com/maxevans60/cm0102-bosman-edition/blob/main/LICENSE) states that its repository code and Bosman releases from 0.9.0 are licensed under PolyForm Noncommercial 1.0.0 from 27 December 2026. Certain third-party contributions remain GPL-3.0. The licence does not cover the original game, data, logo or Update Team databases. No upstream code or game files are bundled here.

## Boundary

This is an independently developed companion for an existing installation of a football-management game, with a retained experimental simulator. We will not include, reconstruct or derive the engine from that original game's executable or generated translations of its proprietary functions, nor copy proprietary presentation, assets, text or databases. The companion may launch a game already installed by the user and consume documented interfaces or user-provided data without copying the original game.

## Reuse review

No Bosman source code has been copied into this initial repository. Before reusing *any* standalone open-source utility:

1. Verify the precise source file, revision, authorship, licence and whether it is genuinely independent of proprietary code/data.
2. Document the source URL, commit and relevant notices in a third-party manifest.
3. Review the exact revision and applicable licence (including noncommercial use and required notices for PolyForm, and applicable GPL requirements for GPL components). A separate permission review is required for proprietary material; no commercial distribution of Bosman is assumed. Source release terms for this project are not chosen yet.
4. Keep data and assets separate; accept only original, public-domain or properly licensed content with provenance.

This is a technical project guardrail, not a legal opinion. Do not upload proprietary executable files, database packs, images or credentials to the repository.

## Read-only format references

The independently implemented TypeScript metadata and selected-roster readers use structural file-format facts documented by Bosman in [the save-container utility](https://github.com/maxevans60/cm0102-bosman-edition/blob/main/tools/save/savfile.py), [the name-table utility](https://github.com/maxevans60/cm0102-bosman-edition/blob/main/tools/save/edit_names.py), and the documented season marker in [season.c](https://github.com/maxevans60/cm0102-bosman-edition/blob/main/src/recomp_rt/win/season.c). No source code or game database content was copied into our repository. The 0.9.0 version marker was checked empirically against the user-provided save. Actual roster data stays in the user-controlled save and is read on demand. The division reader uses two club-record fields, the division and the one of the season before, located by observation in 0.9.0 test careers and consistent with the fixtures that the game showed. The finance reader uses the balance position documented in [the money utility](https://github.com/maxevans60/cm0102-bosman-edition/blob/main/tools/save/edit_money.py) and the wage bill position named in [the inflation notes](https://github.com/maxevans60/cm0102-bosman-edition/blob/main/src/recomp_rt/win/inflation_frame.c); balances were checked against the state dump of the official 0.9.0 build. The position of the first-season ticket rule was located by observation: two new 0.9.0 test careers that differ only in that option, checked against the rule that the game shows for each career. The no-dividend rule was located the same way and checked against the rule that the game reports when it loads the save. The real-fitness rule was located and checked in the same way. The condition reader uses a field located by observation in 0.9.0 test careers and compared with the condition column of the game's own squad screen for one club on two dates. The managers-retire-later rule was located like the other rules and checked against the rule that the game reports when it loads the save. The retirement reader uses a list located by observation in 0.9.0 test careers; birth dates were checked against two profile screens of the game. The manager style rule was located like the other rules and checked against the rule that the game reports when it loads the save. The manager style reader uses three fields located by observation in 0.9.0 test careers and compared with the style that the game's profile screen describes for two managers in two careers. The fresh-skills rule was located like the other rules and checked against the rule that the game reports when it loads the save. The newcomer reader uses four player fields whose positions follow the original game's commonly known player record; they were checked by the range of every field in a 0.9.0 test career and compared with two profile screens of the game; its count of real players matched the installed game's own list in two careers. The regen fixes rule was located like the other rules and checked against the rule that the game reports when it loads the save. The Positioning field follows the same player record; the regen fixes rule changed its average for new goalkeepers. The year of birth was checked against one profile screen. The list of real players was read locally for the comparisons and is not in this repository. Tests use synthetic records. Historical event example data is intentionally fictional.


## Competition corrections

The `formats.tsv` generator was written independently from the published [format-file contract](https://github.com/maxevans60/cm0102-bosman-edition/blob/main/docs/format-file.md). It reads the rules table of the user's own installation at run time. That table and any generated `formats.tsv` stay out of this repository; tests use an invented table.

## Historical profile

The [Bosman settings reference](https://maxevans60.github.io/cm0102-bosman-edition/#questions) documents the options used for the initial native profile. The published runtime documents a separate user folder in [main.c](https://github.com/maxevans60/cm0102-bosman-edition/blob/main/src/recomp_rt/win/main.c). The read-only diagnostic uses structural facts about the version 1 rule record from [rules.c](https://github.com/maxevans60/cm0102-bosman-edition/blob/main/src/recomp_rt/win/rules.c), [rules.h](https://github.com/maxevans60/cm0102-bosman-edition/blob/main/src/recomp_rt/win/rules.h) and [rules_list.h](https://github.com/maxevans60/cm0102-bosman-edition/blob/main/src/recomp_rt/win/rules_list.h). The layout in 0.9.0 still needs comparison against an actual career. No upstream source or database records were imported.
