# Historical newgens — independent research v0.1

29 candidate footballers across 14 entry seasons, 2002/03–2023/24. This is a new, separately researched catalog of real-world factual identity/profile fields and original editorial ratings, **not an export of the CM/FM or Bosman database**.

- `catalog-v0.1.json`: records with stable local IDs, DOB, reference club, national/youth affiliation reference, position codes, entry proposal, factual sources, observed game evidence where located and editorial CA/PA. `realisedPeakEstimate` is a separate editorial estimate (null when not assessed). No engine club or staff ID is inferred.
- `timeline-v0.1.json`: compatible with the existing historical planner. Each event is an eligibility notice, not an instruction to insert a player or force a transfer. The effective date is a project proposal based on football facts; it is not asserted as a real transfer date.
- `earliestEditionEvidence`: oldest evidence located in this batch (9 profiles); not proof that earlier versions did not contain the player. Null means not checked/confirmed. CM4 is supported by a retrospective article for Paim; CM03/04 Adu has a third-party profile. No CA/PA or other game-specific attributes were copied.
- Bosman comparison: searched individual names and relevant spelling variants on the public schedule. All 29 have no identified nominal match, not proof that the player is absent from every Bosman dataset or the starting career. 11 separate positive examples are listed to demonstrate exclusions, not as imported profiles. Before real insertion reconcile full name/aliases, DOB, current roster, scheduled entries and club IDs. The previously audited 3,734 scheduled entries are the comparison baseline, not part of this catalog.
- Dates are proposed at July 1 of the relevant season when possible; two unusually young debutants have dates anchored to documented competitive senior debuts instead. Nationality data are references for research and must not automatically set historical eligibility or change a player's national team. In particular later citizenship or youth representation may differ from birth or entry date.
- CA/PA use the project 1–200 scale; the initial CA is an original age/level proposal, hypothetical PA captures upside rather than the eventual career. The separate realised-peak estimate is optional and is not an authoritative rating. PA 180+ reserved for exceptional international stars, not granted to this first batch. Ratings remain reviewable.
- Sources are public factual biographical evidence and links to reports of game presence. Not redistributing any third-party database, proprietary ratings, text or images.

## Local verification and review

```sh
npm test
npm run bosman -- timeline data/newgens/timeline-v0.1.json 2001-07-29 2008-07-01
```

Tests validate the internal schema, unique identity keys, plausible ages, missing values, rating constraints and alignment of the existing planner with the two files. No in-game smoke test, write-back, actual new player creation or comprehensive cross-version matching has been performed. Candidate count is **29**, confirmed new in the installed game **0**. Do not mix with the Android save project.
