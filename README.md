# PRISM — Operations Control Tower

Predict risks. Simulate decisions. Measure outcomes.

PRISM is a local-first operations decision workspace with fictional data and a deterministic workforce simulation engine.

## Run locally
Use Node.js 24.18.0. Install locked dependencies with npm ci, then run npm run dev. Open the local URL printed by Vite. On Windows PowerShell use npm.cmd instead of npm if needed.

## GitHub Pages

The intended production URL is https://aamod94-coder.github.io/prism-operations-control-tower/ . Deployment is pending a successful remote run. GitHub Pages provides static hosting for this local-first application without a server or database.

Run `npm run verify` and `node scripts/verify-production.mjs` locally. Use `npm run preview` to inspect the production build at the repository base path printed by Vite. Development remains at the local root.

The CI workflow packages the verified dist directory for Pages on main pushes and manual dispatch from main. Pull requests run verification only. Deployment requires a successful verification job and uses the github-pages environment. The deployment URL is exposed in the job output.

To roll back, revert the faulty commit on main and run the workflow, or rerun a previously successful Pages deployment workflow for a known-good commit. Confirm the resulting deployment URL and assets after the run.

## Demonstration
Open Overview and select Review simulation. Inspect the Horizon to Orion transfer, discard it or confirm approval, then review the updated overview and Decision History. Reset restores the demonstration data after confirmation.

## Verification

Run `npm run verify` for type checking, tests and the production build. On Windows use `npm.cmd run verify` if needed.

GitHub Actions runs on pushes and pull requests to main, and on manual dispatch. It installs from the lockfile, checks types, runs tests, builds and checks production assets. Successful runs upload the dist directory for local preview for seven days. Any failed step stops the job before upload.
- npm test
- npm run typecheck
- npm run build
- npm run preview

Data stays in browser local storage. CSV import accepts three files and validates before replacement. Forecasts assume constant rates and weekday working. Recommendations are deterministic and use bounded search. No language model is connected.

See [architecture](docs/ARCHITECTURE.md), [decision engine](docs/DECISION_ENGINE.md), [traceability](docs/TRACEABILITY.md), [project state](docs/PROJECT_STATE.md) and [evidence](docs/evidence/EVIDENCE.md).
