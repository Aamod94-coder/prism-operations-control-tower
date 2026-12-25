# PRISM development guide

PRISM is a synthetic-data operations decision-support application. Its goal is explainable cross-project workforce simulation.

## Current state
Core engine and responsive React workspace implemented. Consult docs/PROJECT_STATE.md and docs/evidence/EVIDENCE.md before work. Run npm.cmd test, npm.cmd run typecheck and npm.cmd run build on Windows.

## Engineering rules
- Keep deterministic business calculations independent of presentation. Test calculation logic first and add a failing regression test before fixing bugs.
- Explain recommendations using inputs and calculated consequences. Require human approval to apply a decision. Never silently modify baseline data.
- Use fictional data only. Exclude employer and client information and never hardcode credentials.
- Design for keyboard access, readable contrast and responsive layouts.
- Use verified commands only. Run relevant checks before declaring completion and report failures honestly.
- Make meaningful commits. Update evidence and project state after major work. Never fabricate results, tool use or approvals.
- Establish architecture boundaries in the design stage before implementation.

## Continuous integration

Run `npm run verify` for the combined checks. CI uses Node.js 24 and npm ci on Linux. Failed checks prevent artifact upload. Verify hosted results before claiming CI success.

## Pages deployment

Production builds use the repository base path. Run `node scripts/verify-production.mjs` after building. Deploy only verified main builds through the github-pages environment. Record hosted deployment results when observed.
