# PRISM — Product requirements

## Motivation and audience
A project manager overseeing simultaneous projects must consolidate trackers, assess productivity and quality, manage availability and anticipate delivery risks. Corrective decisions require further manual analysis. PRISM supports operations managers facing these problems using fictional data.

## Solution and journey
Review portfolio performance, inspect a risk and its contributing factors, simulate a qualified worker transfer, compare baseline and proposed outcomes across affected projects, then approve or discard and review decision history.

## Functional requirements
| ID | Priority | Requirement and acceptance criterion |
|---|---|---|
| R01 | P0 | Executive dashboard shows portfolio KPIs and risk summaries. |
| R02 | P0 | Display performance for at least two projects. |
| R03 | P0 | Show assigned and available workforce capacity. |
| R04 | P0 | Flag quality and SLA risks with visible contributing measures. |
| R05 | P0 | Simulate qualified worker transfers and compare both projects against baseline. Reject infeasible transfers. |
| R06 | P0 | Explain recommendations with inputs and expected trade-offs. |
| R07 | P0 | Provide a fictional demonstration dataset. |
| R08 | P0 | Import CSV with schema and value validation and actionable errors. |
| R09 | P0 | Record approved and discarded decisions with outcome summaries. |
| R10 | P0 | Reset to the demonstration baseline after confirmation. |
| R11 | P0 | Support keyboard navigation and responsive layouts. |
| R12 | P0 | Automate calculation and validation tests. |
| R13 | P0 | Provide a runnable local release with documented startup. |
| R14 | P1 | Generate a genuine AI management briefing if feasible. |
| R15 | P1 | Export a report of current results. |
| R16 | P1 | Add comparative visualizations for scenario outcomes. |

## Non-functional requirements
Calculations must be deterministic for identical inputs. Keep business logic separate from UI. Use accessible labels and readable layouts at mobile and desktop widths. Local operation should require minimal setup and no paid service.

## Assumptions and limitations
Capacity and qualification data are supplied by the user or synthetic dataset. Predictions are scenario estimates under explicit assumptions. CSV import needs a documented schema. No real personnel data should be used.

## Out of scope
Authentication, enterprise integrations, automatic staffing changes, production forecasting guarantees and paid AI dependencies.

## Acceptance checks
- Given two projects, the dashboard displays both and portfolio totals match their inputs.
- Given an unqualified worker or insufficient available capacity, a transfer is rejected without baseline changes.
- Given a valid transfer, show before and after measures for both projects and explain the calculation.
- Approving changes the active scenario state once. Discarding preserves it. Both actions appear in history.
- Invalid CSV rows produce row-level errors and leave existing data unchanged.
- Reset requires confirmation and restores the synthetic baseline.
- Keyboard users can reach all controls and layouts remain usable at 375 and 1280 pixels.
- A documented clean local start and automated test command succeed on the supported runtime.
