# Architecture

## Proposed stack
React, TypeScript, Vite and modern CSS for the interface. Use localStorage for a versioned workspace snapshot. Prefer Node's built-in test runner for pure logic where the chosen TypeScript execution strategy supports it; verify commands during setup. Vite and React require dependency installation in a later authorized session. If unavailable, use browser ES modules, CSS and a Node built-in HTTP server with node:test. No backend, authentication or paid service is required.

```mermaid
flowchart TD
  UI[React views] --> Controller[Workspace actions]
  Controller --> Import[CSV validation]
  Controller --> Store[Versioned local storage adapter]
  Controller --> Engine[Pure decision engine]
  Seed[Deterministic synthetic seed] --> Controller
  Engine --> Metrics[Performance, capacity, quality and SLA metrics]
  Engine --> Sim[Transfer validation and simulation]
  Engine --> Rank[Recommendation ranking and explanations]
  Sim --> Metrics
  Rank --> Sim
  Controller --> History[Decision history]
```

## Boundaries
Planned modules under src/domain cover contracts, validation, seed, metrics, simulation and ranking. src/state owns actions, history and persistence. src/ui owns views and styles. Tests exercise domain functions and state transitions independently of rendering.

## Stored contracts
Project has id, name, total and completed work units, start and due dates, budget and actual spend in currency units, and required skill. Worker has id, fictional label, skills, productive units per working day, daily cost and availability. Allocation assigns one worker to at most one project in the current snapshot; unassigned workers may be available. Quality observation has project id, date, inspected and defective counts. Decision has unique id, base revision, transfer worker IDs, donor and recipient, timestamp, outcome and metric snapshots. Store the seed version, reference date, current allocations, revision and history. All forecasts, risk flags and rankings are derived.

## Synthetic seed
Use a fixed seed and configurable ISO reference date. Generate 60 workers with stable IDs, varied rates and skills across Atlas, Orion, Phoenix, Nova and Horizon. Target Atlas healthy, Orion delivery-critical, Phoenix quality deterioration, Nova short-staffed and Horizon with spare capacity. Verify these conditions against derived metrics in tests. Dates and quantities are synthetic.

## Experience
Executive overview prioritizes risk and links to project intelligence. Workforce view shows skills and assignments. Simulator selects recipient, donor and eligible workers, previews both outcomes and portfolio changes, and offers explicit approve or discard. History shows decisions; import validates before replacement. Reset confirms and restores the seed. Use semantic controls, visible focus, text risk labels and responsive tables. Provide actionable errors, empty states and loading feedback where asynchronous work exists. Target a two-minute overview-to-approval demonstration.

## State integrity
Preview clones allocations. Approval checks the current revision and revalidates the transfer, then atomically updates the in-memory snapshot and records the decision. Persist a single versioned snapshot and report storage failures. Reject duplicate decision IDs and stale previews. Discard records an outcome without changing allocations. Reset restores seed and clears history after confirmation. Validate persisted data on load and offer recovery if invalid. Cross-tab writes are best-effort with revision checks and storage events; no multi-user transaction guarantee.
