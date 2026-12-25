# PRISM — Operations Control Tower

Predict risks. Simulate decisions. Measure outcomes.

PRISM is a local-first operations decision workspace with fictional data and a deterministic workforce simulation engine.

## Run locally
Use Node.js 24.18.0. Install locked dependencies with npm ci, then run npm run dev. Open the local URL printed by Vite. On Windows PowerShell use npm.cmd instead of npm if needed.

## Demonstration
Open Overview and select Review simulation. Inspect the Horizon to Orion transfer, discard it or confirm approval, then review the updated overview and Decision History. Reset restores the demonstration data after confirmation.

## Verification
- npm test
- npm run typecheck
- npm run build
- npm run preview

Data stays in browser local storage. CSV import accepts three files and validates before replacement. Forecasts assume constant rates and weekday working. Recommendations are deterministic and use bounded search. No language model is connected.

See [architecture](docs/ARCHITECTURE.md), [decision engine](docs/DECISION_ENGINE.md), [traceability](docs/TRACEABILITY.md), [project state](docs/PROJECT_STATE.md) and [evidence](docs/evidence/EVIDENCE.md).
