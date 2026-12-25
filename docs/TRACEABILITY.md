# Traceability

| Requirement | Story | Implementation | Tests | Evidence |
|---|---|---|---|---|
| R01 | S04 | src/ui/portfolio.tsx | Core tests; browser review | OCT-004/005/006 |
| R02 | S04 | src/ui/portfolio.tsx | Core tests; browser review | OCT-004/005/006 |
| R03 | S02 | src/ui/portfolio.tsx | Core tests; browser review | OCT-004/005/006 |
| R04 | S03 | src/ui/portfolio.tsx | Core tests; browser review | OCT-004/005/006 |
| R05 | S02, S05 | src/ui/simulator.tsx | Core tests; browser review | OCT-004/005/006 |
| R06 | S03 | src/ui/simulator.tsx | Core tests; browser review | OCT-004/005/006 |
| R07 | S01 | src/domain/seed.ts | Core tests; browser review | OCT-004/005/006 |
| R08 | S06 | src/ui/data.tsx | Core tests; browser review | OCT-004/005/006 |
| R09 | S05 | src/ui/data.tsx | Core tests; browser review | OCT-004/005/006 |
| R10 | S05 | src/ui/confirm.tsx | Core tests; browser review | OCT-004/005/006 |
| R11 | S04 | src/ui/styles.css | Core tests; browser review | OCT-004/005/006 |
| R12 | S07 | src/domain/*.test.ts | Core tests; browser review | OCT-004/005/006 |
| R13 | S07 | package.json | Build check | OCT-004/005/006 |
| R14 | S08 | Pending | Pending | Pending |
| R15 | S08 | Pending | Pending | Pending |
| R16 | S08 | Pending | Pending | Pending |


P0 interfaces are integrated. R14–R16 remain pending.

P1 R14–R16 remain pending. Browser review covers the primary journey and responsive overview. Formal accessibility compliance remains unverified.

R01, R03–R06 and R09 also use src/domain/riskIntelligence.ts, src/domain/comparison.ts and src/domain/state.ts. Regression tests are in riskIntelligence.test.ts, riskCombination.test.ts and refinement.test.ts.

## OCT-008

BUG-001 maps to validation.ts and persistedHistory.test.ts. BUG-002 maps to importSelection.ts, importSelection.test.ts and data.tsx. Evidence records browser limitations.

## OCT-010

CI verification maps to .github/workflows/ci.yml and the npm verify script. Local results are recorded in OCT-010. Hosted execution remains pending.

## OCT-011

Pages deployment maps to .github/workflows/ci.yml, vite.config.ts and scripts/verify-production.mjs. Local asset verification passed. Remote deployment remains pending.
