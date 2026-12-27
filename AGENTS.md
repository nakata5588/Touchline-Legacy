# Project working instructions

- Keep this original football-management simulator independent; do not copy proprietary game code, assets, database content, UI or translated executable functions.
- Preserve the fast management philosophy and use modern features selectively.
- Read docs/PHASE-01.md, docs/ARCHITECTURE.md, and docs/PROVENANCE.md before changes.
- Keep simulation pure and reproducible; separate domain logic from UI and persistence adapters.
- Run `npm test` before committing. Add focused regression tests for changed logic.
- Use synthetic design/test data unless data provenance is verified and documented.
- Keep versioned save schema and compatibility in mind. No silent breaking changes.
- Do not claim a feature is complete without verification. Update roadmap/acceptance criteria on meaningful milestones.
- Do not add a dependency, public release, or change licence without explaining the tradeoff.
