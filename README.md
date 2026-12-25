# PRISM
AI Operations Control Tower

Predict risks. Simulate decisions. Measure outcomes.

PRISM is a local-first operations decision-support project using fictional data. The deterministic core engine is implemented. The interface currently contains only a build entry point.

## Local commands
Use Node.js 24.18.0 and the lockfile. After installing dependencies with npm ci on a connected machine:

- npm run dev — start Vite locally
- npm test — run the non-interactive test suite
- npm run typecheck — check strict TypeScript
- npm run build — type-check and build production assets
- npm run preview — preview the production build

On Windows PowerShell use npm.cmd if script execution is restricted.

See [architecture](docs/ARCHITECTURE.md), [decision engine](docs/DECISION_ENGINE.md), [test plan](docs/TEST_PLAN.md), [project state](docs/PROJECT_STATE.md) and [evidence](docs/evidence/EVIDENCE.md). Fictional import examples are in samples/.
