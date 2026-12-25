# Decision engine

## Units and assumptions
Use finite nonnegative work units, currency units and daily productive rates. Completed work cannot exceed total work. Each worker has one allocation and a fixed daily rate while available. A transfer is effective at the start of the reference working day. Weekdays are Monday through Friday in ISO calendar dates; holidays, ramp-up, dependencies and future absences are outside the initial model. Normalize weekend reference dates to the next weekday. Due dates remain calendar dates and their last usable working day is the preceding weekday. Forecasts assume constant rates and no new work.

## Formulas
- Completion = 100 × completed / total. Zero total is valid only with zero completed and is treated as complete.
- Remaining = total − completed.
- Daily capacity = sum of available assigned worker rates in work units per working day.
- Remaining working days through deadline = count of weekdays from normalized reference through due date inclusive, floored at zero.
- Required throughput = remaining / remaining working days. When work remains and no days remain, display overdue or unavailable, with no numeric rate.
- Forecast duration = ceil(remaining / capacity). For positive duration, finish is the duration-th weekday starting at reference inclusive. Completed work has no future duration; show completed. Positive work with zero capacity has no finite forecast.
- Delay = max(0, weekdays strictly after due date through forecast finish). A missed deadline with unfinished work is overdue even when forecast is unavailable.
- Workforce shortfall = max(0, required throughput − capacity) in units/day. Optional equivalent workers = ceil(shortfall / stated reference worker rate); label as an estimate.
- Quality defect rate = 100 × defective / inspected. Variance = current rate minus target rate in percentage points. Missing or zero inspections yield unknown.
- Budget utilization = 100 × actual / budget when budget > 0. Zero budget yields unknown utilization.
- Forecast expenditure = actual + sum of daily assigned worker costs × forecast duration. This simplified labor-only incremental estimate excludes other future costs. Unknown duration yields unknown expenditure unless work is complete.
- Portfolio impact = sum of project delay working days and count of critical breaches, before and after. If any unfinished project has unknown finish, report unknown totals and count unforecastable projects separately. Project-days are additive, not calendar elapsed days.

## Validation and risk
Reject negative, nonfinite or inconsistent values, duplicate IDs, unknown references and invalid dates. Preserve unknowns for missing observations. Flag delivery risk for positive projected delay or overdue work; critical for delay of at least three working days or unforecastable unfinished work. Flag quality risk when defect rate exceeds target. Flag shortage when required throughput exceeds capacity. Display unknown measures as unavailable. Round only for display except duration uses ceiling. Store raw values for comparisons.

## Simulation and ranking
Validate distinct projects, unique worker IDs, donor membership, availability and recipient skill for every worker. Remove each selected allocation from donor and assign to recipient once. Compare all projects on a cloned snapshot. Reject empty transfers and stale approvals. Preserve worker count and total assigned headcount for transfers.

Enumerate no action and eligible donor/quantity alternatives. For each quantity select workers by descending rate then stable ID; this bounded heuristic does not exhaust all combinations. Rank lexicographically by unforecastable projects, critical breaches, total delay, newly introduced delivery risks, forecast expenditure, then number moved. Compare unknown costs after known costs and use stable IDs for ties. Show no action when it ranks at least as well. Explain metric differences and donor disadvantages. Optional generated briefing is separate and must not be presented as the calculation engine.

## Worked example
Reference Monday 2026-12-21, both due Friday 2026-12-25. Orion has 100 units remaining, two workers at 8 units/day each. Horizon has 60 remaining, three workers at 8 each. All are available, and one Horizon worker has Orion's required skill. Assume equal daily cost of 100 per worker and zero actual spend for the illustration.

Baseline Orion capacity 16, duration ceil(100/16)=7, finish Tuesday 2026-12-29, delay 2 weekdays. Horizon capacity 24, duration ceil(60/24)=3, finish Wednesday 2026-12-23, delay 0.
Move one eligible worker from Horizon to Orion. Orion capacity 24, duration 5, finish Friday 2026-12-25, delay 0. Horizon capacity 16, duration 4, finish Thursday 2026-12-24, delay 0. Both require 20 and 12 units/day respectively. Total delay falls from 2 to 0 project-days. Five workers remain allocated. Estimated expenditure changes from 2×100×7 + 3×100×3 = 2300 to 3×100×5 + 2×100×4 = 2300. Horizon finishes one weekday later. These estimates assume workers remain assigned through each project's forecast duration.

Quality targets are stored as project percentages in [0,100]. Define portfolio expenditure as the sum of project forecasts only when all are known. If an unfinished project is unforecastable, rank it explicitly before numeric delay comparisons. Limit supported date range and numeric magnitudes during validation to prevent overflow.

## Implementation clarification
Worker costs are hourly. Each forecast working day bills a full eight hours, including partial final days. Historical spend is included once per project; forecast labor is incremental. Quality observations are historical and transfers do not predict defect changes. The example assumes 12.5 per hour, or 100 per full day.
