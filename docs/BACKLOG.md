# Delivery backlog

All stories are pending. Dependencies refer to story IDs.

| Story | Requirements | Priority | User value and acceptance | Dependencies | Verification | Status |
|---|---|---|---|---|---|---|
| S01 | R07 | P0 | Load fictional projects and qualified workers consistently | None | Dataset tests | Pending |
| S02 | R03, R05 | P0 | Compare feasible transfers without changing baseline; reject invalid transfers | S01 | Unit tests | Pending |
| S03 | R04, R06 | P0 | Explain risk flags and trade-offs from measures | S02 | Unit tests | Pending |
| S04 | R01, R02, R11 | P0 | Browse portfolio and projects on narrow and wide screens | S01, S03 | Browser checks | Pending |
| S05 | R05, R09, R10 | P0 | Approve or discard scenarios, inspect history and reset with confirmation | S02, S04 | State and browser tests | Pending |
| S06 | R08 | P0 | Import valid CSV and report invalid rows without partial changes | S01 | Validation tests | Pending |
| S07 | R12, R13 | P0 | Run automated checks and launch locally from instructions | S02–S06 | Test and clean-start checks | Pending |
| S08 | R14, R15, R16 | P1 | Evaluate briefing, exports and scenario visualization after P0 | S07 | Feature checks | Pending |
