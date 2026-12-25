# Planned test coverage

Core tests are implemented in src/domain/*.test.ts. Primary browser acceptance checks were performed in OCT-006 on a separate local origin. See evidence for scope.

| Case | Expected result |
|---|---|
| Orion baseline 100 units, capacity 16, Monday start | 7 working days, Tuesday next week, 2 days late |
| Horizon baseline 60 units, capacity 24 | 3 days, Wednesday, zero delay |
| Transfer one 8-unit worker | Orion 24/day, 5 days; Horizon 16/day, 4 days; total delay 0 |
| Worker conservation | Five unique allocations before and after |
| Wrong skill or unavailable worker | Reject, unchanged snapshot |
| Duplicate worker in request | Reject |
| Positive work, zero capacity | Forecast unavailable, no Infinity |
| Zero remaining work | Complete, zero future duration |
| Deadline passed with work remaining | Overdue even with unknown forecast |
| Zero inspections or budget | Corresponding rate unavailable |
| Negative values or completed above total | Validation error |
| Preview and discard | Allocations unchanged; discard logged |
| Approval then repeated approval | One state change; duplicate rejected |
| Revision changed since preview | Reject stale approval |
| Reset confirmed | Seed restored and history cleared |
| Malformed CSV or unknown references | Row errors; no partial import |
| Valid persisted snapshot | Round-trip preserves revision and history |
| Invalid stored snapshot | Recovery offered without crash |
| No action outranks transfer | Recommend no action |
| Equal scores | Stable deterministic ordering |
| Responsive and keyboard flow | Overview, preview, approval, history and import usable at 375 and 1280px |

## Invariants
Inputs remain unchanged during calculation. Allocations reference known workers and projects and are unique by worker. Rates and displayed metrics are finite or explicitly unavailable. Repeated calls with identical inputs produce identical results. Approval rechecks the revision and constraints.

## OCT-006 regression coverage
Risk-specific explanations cover delivery, quality, capacity and known financial exposure, including concurrent risks. Tests cover surplus, unknown and zero-baseline comparisons, optional rationale limits and historical project impact. Browser checks cover preview focus, harmful transfers, approval, persistence, history, invalid import and reset.

## OCT-008

Persisted history tests cover malformed IDs and valid round trips. Import selection tests cover oversized and failed reads, out-of-order completion, replacement and invalid/valid CSV. Browser checks remain pending after connection timeouts.
