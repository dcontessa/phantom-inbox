# Design: Phantom Inbox

Concise design for `requirements.md` (as corrected by `docs/SPEC_REVIEW.md`). Visual rules live in `docs/design/DESIGN.md`.

## Architecture

React 19 + TypeScript + Vite, client-only. Four layers with one-way dependencies:

```
src/data/        static scenario copy, help text, checklist (no logic)
src/state/       pure logic: types, scoring, reducer, storage, report
src/components/  presentational React components, no scoring rules
src/App.tsx      composes components; owns UI-only state (screen, dialogs, announcements)
src/styles/      base.css (tokens, controls, dialogs), layout.css (grid/responsive), panels.css
```

## State model

```ts
SessionState = { version: 1; selectedCaseId: CaseId; cases: Record<CaseId, { checks: EvidenceId[]; decision: Decision | null }> }
```

- Persisted: `SessionState` only, under `phantom-inbox-session`.
- Not persisted (App `useState`): `screen` (`case` | `results`), open dialog, live-region message, focus token.
- Reducer actions: `SELECT_CASE`, `RECORD_CHECK`, `DECIDE`, `RESET`. All are no-ops (return the same object) when invalid, duplicate, or aimed at a resolved case.
- Scores are never stored. `casePoints(caseId, decision, checks)` derives them. Checks freeze when a case resolves, because `RECORD_CHECK` is ignored on resolved cases.

## Scoring table (src/state/scoring.ts)

| Case | Verify independently | Report as suspicious | Proceed with request |
|---|---|---|---|
| 1 Invoice | 100 | 80 with contact check, else 50 | 0 |
| 2 Gift cards | 80 | 100 | 0 |
| 3 Lumen notice | 100 with bookmark check, else 80 | 40 | 60 only with bookmark check, else 0 |

Decision score = round(average of resolved case points), 0–100. Coverage = decision-time checks across resolved cases ÷ 9. Post-decision viewing is display-only.

## Persistence (src/state/storage.ts)

`parseSession(raw)` returns a validated `SessionState` or `null`. It rejects non-JSON, wrong `version`, unknown ids, evidence not belonging to the case, bad decisions, and wrong types; checks are de-duplicated. `loadSession` and `saveSession` wrap every `localStorage` access in try/catch. A failure means in-memory play with no error shown. Saves run in an effect after render, so the UI never waits on a write.

## UI flow

Inbox (no modal) → select case → Evidence dialogs record checks (first open per case only) → decide → debrief in the centre panel (decision, points, truth, why, other options, missed checks) → "Next unresolved case" or, after the third decision, "View results" → results (scores, per-case review, checklist, report download, replay). Reviewing a case from results opens its debrief and returns via "View results".

## Dialogs and accessibility

One `Dialog` component: `role="dialog"` `aria-modal`, labelled by its title, focus moves into it, Tab and Shift+Tab cycle inside, Escape and backdrop close it, focus returns to the trigger. Background shell gets `inert` while a dialog is open. A visually hidden `aria-live="polite"` region announces checks, decisions, case changes and reset. Reduced motion disables transitions.

## Report

`buildReport(state, date)` returns plain text (scores, per-case decision, points, checks, lessons, checklist, simulation note). Download uses a `Blob` and a temporary anchor. No network.

## Testing strategy (Vitest + Testing Library)

- scoring: every table row, conditional rules, bounds, determinism.
- reducer: idempotent checks, ignored second decision, frozen checks, reset.
- storage: round trip, corrupt JSON, old version, bad ids, blocked storage, failed writes, ignored stored totals.
- report: contents and simulation wording.
- App: no modal on load, dialog focus trap/Escape/return focus, full three-case flow, debrief before results, reload resume, reset confirmation.
