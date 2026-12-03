# Requirements Document

## Introduction

Phantom Inbox is a browser-based phishing-awareness training experience for small-business staff. Players investigate three fictional email cases inside a dark, editorial "haunted inbox" UI, gather evidence using structured tools, make a response decision, and receive a scored debrief. All interaction is client-only with no backend; progress persists in localStorage. The game concludes on a results screen with a downloadable plain-text report and a reset option.

## Glossary

- **Application**: The Phantom Inbox single-page React application running in the browser.
- **Case**: One of the three fictional email scenarios a player must investigate and decide on.
- **Player**: The small-business staff member using the Application for training.
- **Inbox View**: The three-column layout showing all Cases in the left rail, the selected email in the center panel, and the Investigation Desk in the right rail.
- **Investigation Desk**: The right-rail panel containing Evidence Tools and Decision Buttons.
- **Evidence Tool**: One of the per-Case interactive checks (Inspect Sender, Compare Invoice / Inspect Link / Check Conversation History, Call Known Contact / Bookmark Check) that reveal factual clues.
- **Evidence Check**: A single recorded use of one Evidence Tool on one Case; each unique check is recorded at most once per Case.
- **Decision**: The Player's single chosen response for a Case: "Verify independently", "Report as suspicious", or "Proceed with request".
- **Debrief**: The per-Case revealed truth and scoring rationale shown after a Decision is made.
- **Decision Score**: The aggregate 0–100 numeric score calculated from all three Case decisions.
- **Evidence Coverage**: The percentage of unique Evidence Checks the Player completed across all three Cases, expressed as a percentage.
- **Results Screen**: The final screen shown when all three Cases are resolved, displaying Decision Score, Evidence Coverage, per-Case review, a practical checklist, and report export.
- **Report**: The plain-text (.txt) downloadable summary of the Player's session, generated client-side.
- **SessionState**: The localStorage-persisted object recording which checks are completed, which decisions are made, and their scores.
- **Case 1 – Invoice Fraud**: The "A small change to our invoice" Case from Nadia at accounts@meridian-supplies.example.
- **Case 2 – Gift Card Scam**: The "Need this before midnight" Case from a Marcus director lookalike.
- **Case 3 – Legitimate Notice**: The "Your account needs attention" Lumen Workspace security notice.
- **Conditional Partial Credit**: The rule that applies only to Case 3 Proceed decisions — partial credit is awarded only when the independent Bookmark Check was recorded before the Decision.
- **Focus Trap**: Keyboard navigation confined within an open dialog until it is dismissed.
- **Reduced-Motion Mode**: The operating-system preference `prefers-reduced-motion: reduce`, which the Application honours by disabling non-essential animations.

---

## Requirements

### Requirement 1: Application Bootstrap and Persistence

**User Story:** As a Player, I want my progress to be saved automatically so that I can close the browser and resume from where I left off.

#### Acceptance Criteria

1. WHEN the Application loads, THE Application SHALL read SessionState from localStorage key `phantom-inbox-session` and restore the validated Evidence Checks, Decisions and selected Case.
2. IF localStorage is blocked, throws, or contains data that is malformed JSON, has an outdated or unknown `version`, or fails validation (unknown Case or evidence ids, invalid Decision values, wrong types), THEN THE Application SHALL start a fresh in-memory SessionState and continue without crashing or showing an error to the Player.
3. WHEN SessionState changes, THE Application SHALL write it to localStorage on a best-effort basis. UI updates SHALL NOT depend on a successful write; a write failure (quota, blocked access) SHALL be ignored and play SHALL continue with in-memory progress.
4. THE Application SHALL validate stored checks, Decisions, selected Case and version, and SHALL derive scores from validated Decisions plus the Evidence Checks recorded at decision time. Stored score totals, if present, SHALL be ignored.
5. THE Application SHALL be a fully client-side static bundle requiring no backend, authentication, or network requests after the initial page load.

---

### Requirement 2: Inbox View Layout

**User Story:** As a Player, I want to see all three Cases at a glance so that I can track my progress and choose which to investigate.

#### Acceptance Criteria

1. THE Application SHALL render a three-column desktop layout with a left Case-list rail (≈27% width), a center email panel (≈45% width), and a right Investigation Desk rail (≈27% width), with 8–12 px gutters between columns.
2. WHILE the viewport width is 768–1023 px (tablet breakpoint), THE Application SHALL render a two-column layout with the Investigation Desk displayed below the email panel.
3. WHILE the viewport width is below 768 px (phone breakpoint), THE Application SHALL render a single-column layout stacking the Case list, email panel, and Investigation Desk vertically with no horizontal overflow.
4. THE Application SHALL display the `public/images/office-ghost.png` illustration in the footer of the left rail.
5. THE Application SHALL display a persistent simulation label reading "Training simulation · All people, companies and messages are fictional." visible on every screen of the application.
6. THE Application SHALL display a header containing the application name "Phantom Inbox", a "How to play" button, and a "Restart" button.

---

### Requirement 3: How to Play Dialog

**User Story:** As a first-time Player, I want to understand the game rules before starting so that I can make informed decisions.

#### Acceptance Criteria

1. WHEN the Application loads (first visit or resumed), THE Application SHALL show the inbox with NO modal open. The How to Play dialog opens only when the Player activates "How to play".
2. WHEN the Player activates the "How to play" button, THE Application SHALL open the How to Play dialog.
3. WHILE the How to Play dialog is open, THE Application SHALL confine keyboard focus within the dialog (Focus Trap).
4. WHEN the Player presses the Escape key while the How to Play dialog is open, THE Application SHALL close the dialog and return keyboard focus to the element that opened it.
5. WHEN the How to Play dialog is closed by any method, THE Application SHALL return keyboard focus to the triggering element.

---

### Requirement 4: Case List

**User Story:** As a Player, I want to see each Case's status in the inbox list so that I know which are unresolved and which I have completed.

#### Acceptance Criteria

1. THE Application SHALL display all three Cases in the left rail, each showing sender name, subject line, and resolution status.
2. WHEN a Case is selected, THE Application SHALL highlight the selected Case with a chartreuse (#d5ee83) left border and a muted sage translucent fill.
3. WHEN a Case has been resolved (Decision recorded), THE Application SHALL display a visual resolved indicator on that Case's row in the inbox list.
4. THE Application SHALL display a progress counter in the left rail showing the number of Cases resolved out of three (e.g., "0 of 3 resolved").
5. WHEN the Player activates a Case row, THE Application SHALL load that Case's email into the center panel and update the Investigation Desk for that Case.

---

### Requirement 5: Email Panel

**User Story:** As a Player, I want to read each fictional email in full so that I can gather context before using evidence tools.

#### Acceptance Criteria

1. WHEN a Case is selected, THE Application SHALL display the email's sender name, sender address, subject, and body in the center ivory paper panel (#f3eedf background, #151b17 text).
2. THE Application SHALL render Case 1 email body with: supplier name Nadia at accounts@meridian-supplies.example, invoice reference MS-2048, amount RM 4,850, original bank account ending 1042, revised bank account ending 7781, and a deadline pressure statement.
3. THE Application SHALL render Case 2 email body with: a sender name matching the director (Marcus) but a different reply-to address, an urgent request for RM 1,200 in gift cards, instructions to send the codes, and secrecy and time-pressure language.
4. THE Application SHALL render Case 3 email body with: sender "Lumen Workspace", a session-review security notice with deliberately ominous wording, an inert simulation link whose displayed URL matches the fictional lumenworkspace.example domain, and no request for a password by reply.
5. THE Application SHALL display an "Inspect invoice" button within the Case 1 email panel that opens the Invoice Evidence dialog when activated.
6. THE Application SHALL display a reminder below the email body reading "Don't decide on appearances. Check the evidence first."

---

### Requirement 6: Evidence Tools

**User Story:** As a Player, I want to use structured evidence tools to investigate each Case so that my decision is based on facts rather than surface appearances.

#### Acceptance Criteria

1. THE Application SHALL provide three Evidence Tool buttons in the Investigation Desk for each Case, with icons from lucide-react and descriptive labels.
2. WHEN the Player activates an Evidence Tool button for a Case, THE Application SHALL open an accessible modal dialog presenting the evidence content for that tool and Case.
3. WHILE an Evidence Tool dialog is open, THE Application SHALL apply a Focus Trap.
4. WHEN the Player presses Escape while an Evidence Tool dialog is open, THE Application SHALL close the dialog and return keyboard focus to the button that opened it.
5. WHEN an Evidence Tool dialog is closed by any method, THE Application SHALL return keyboard focus to the triggering button.
6. WHEN the Player opens an Evidence Tool dialog for the first time for a given Case, THE Application SHALL record that Evidence Check in SessionState before displaying the dialog content.
7. THE Application SHALL record each unique Evidence Check at most once per Case; re-opening an already-opened Evidence Tool SHALL NOT add an additional check record.
8. THE Application SHALL display an evidence coverage counter in the Investigation Desk showing the number of unique checks completed for the current Case out of three.
9. THE Application SHALL provide for Case 1: "Inspect sender" (shows an EXACT match with the known supplier address and states that a matching address alone does not prove legitimacy; it SHALL NOT describe the sender as spoofed, because the authored case is a compromised supplier mailbox), "Compare invoice" (reveals the 1042 → 7781 bank change and deadline pressure), and "Call known contact" (reveals mailbox compromise and unchanged real bank details).
10. THE Application SHALL provide for Case 2: "Inspect sender" (reveals lookalike sender and different reply-to), "Review conversation" (reveals no prior gift-card requests), and "Call known contact" (reveals the director made no request).
11. THE Application SHALL provide for Case 3: "Inspect sender" (domain matches the documented fictional service domain, with the caveat that a valid-looking domain alone is not proof), "Inspect link" (destination matches the documented domain; the link is inert), and "Open bookmarked service" (the same notice appears and the session is the Player's own).
12. EVERY Evidence Tool, link, invoice, contact and bookmarked service SHALL be a simulation. THE Application SHALL NOT make any network request for them, SHALL label checks as simulated, and SHALL explain that `.example` destinations are intentional reserved domains.
13. WHILE a Case is resolved, opening an Evidence Tool SHALL show its content for learning only and SHALL NOT record a check or change scored coverage or points.

---

### Requirement 7: Decision Buttons

**User Story:** As a Player, I want to record my response to each Case so that I receive scored feedback on my judgment.

#### Acceptance Criteria

1. THE Investigation Desk SHALL display three Decision Buttons for each Case: "Verify independently", "Report as suspicious", and "Proceed with request".
2. WHILE a Case has not been resolved, THE Application SHALL enable all three Decision Buttons.
3. WHEN the Player activates a Decision Button for an unresolved Case, THE Application SHALL record the Decision in SessionState, calculate and lock the Case score, and immediately display the Debrief for that Case.
4. WHEN a Case has been resolved, THE Application SHALL disable all three Decision Buttons for that Case and display the locked Decision and score.
5. THE Application SHALL prevent a second Decision from overwriting or double-counting a previously recorded Decision and score for the same Case.

---

### Requirement 8: Scoring Rules

**User Story:** As a Player, I want scoring to reflect the quality of my evidence-based decision so that I understand the safety implications of each choice.

#### Acceptance Criteria

1. THE Application SHALL award each Case 0–100 points from this fixed table:
   - Case 1: Verify independently 100. Report as suspicious 80 if the known-contact check was recorded before the Decision, otherwise 50. Proceed 0.
   - Case 2: Report as suspicious 100. Verify independently 80. Proceed 0.
   - Case 3: Verify independently 100 if the bookmarked-service check was recorded before the Decision, otherwise 80. Proceed 60 ONLY if the bookmarked-service check was recorded before the Decision, otherwise 0. Report as suspicious 40.
2. THE Decision Score SHALL be the average of the three Case points rounded to the nearest integer (equal weight), bounded 0–100. It SHALL be computed from resolved Cases only; unresolved Cases contribute no points.
3. WHEN the Player makes a Decision, THE Application SHALL freeze the Case's Evidence Checks as they stood at that moment ("decision-time checks") and evaluate every conditional rule against them only.
4. Once a Case is resolved, its Decision, decision-time checks and points SHALL be immutable. Later evidence viewing, repeated clicks, repeated Decisions or reloads SHALL NOT change them.
5. THE Evidence Coverage SHALL be the sum of decision-time checks across resolved Cases ÷ 9 × 100, rounded to the nearest integer. Post-decision learning never increases it.
6. THE scoring SHALL be deterministic and pure: identical Decisions and decision-time checks always yield identical points, and the score is always derived, never stored.

---

### Requirement 9: Debrief View

**User Story:** As a Player, I want to see the revealed truth and scoring rationale after each Decision so that I learn why my choice was safe or unsafe.

#### Acceptance Criteria

1. WHEN a Decision is recorded for a Case, THE Application SHALL display the Debrief for that Case within the same center panel, replacing the email body view.
2. THE Debrief for Case 1 SHALL reveal that the supplier's mailbox was compromised, the real bank account ending is still 1042, and that "Verify independently" was the preferred response.
3. THE Debrief for Case 2 SHALL reveal that the director made no such request, the sender was a lookalike with a different reply-to, and that "Report as suspicious" was the preferred response.
4. THE Debrief for Case 3 SHALL reveal that the notice was legitimate, that the Bookmark Check was the definitive verification step, and SHALL provide contextual feedback differentiating "Verify independently", "Proceed" with and without the Bookmark Check, and "Report as suspicious" with constructive false-positive feedback.
5. WHILE a Case is resolved, THE Application SHALL allow the Player to open any Evidence Tool (including ones missed) to learn, but SHALL NOT record checks or alter the locked score or coverage.
6. THE Application SHALL display the Player's locked Decision, per-Case points and decision-time check count in the Debrief view, and SHALL explain how the other responses would have fared, without rewarding reckless decisions.
7. WHEN the third Case is resolved, THE Application SHALL stay on that Case's Debrief and show a "View results" action. It SHALL NOT jump straight to the Results Screen.
8. THE Debrief SHALL describe checks as simulated and SHALL NOT imply a real network request occurred.

---

### Requirement 10: Results Screen

**User Story:** As a Player, I want to see my overall performance after resolving all Cases so that I can measure how well I applied the training.

#### Acceptance Criteria

1. WHEN all three Cases are resolved AND the Player activates "View results" (or reloads with all Cases resolved), THE Application SHALL display the Results Screen. From it the Player SHALL be able to open any resolved Case's Debrief and return to results without any score change.
2. THE Results Screen SHALL display the Decision Score (0–100) and Evidence Coverage percentage.
3. THE Results Screen SHALL display a per-Case review summarising each Case's Decision, score contribution, and key learning point.
4. THE Results Screen SHALL display a practical checklist of real-world phishing-awareness actions.
5. WHEN the Player activates the "Export report" control, THE Application SHALL generate a plain-text (.txt) report client-side and trigger a browser file download, with no server request or additional dependency.
6. THE Results Screen SHALL provide a "Play again" / "Reset" control.
7. WHEN the Player activates the Reset control, THE Application SHALL display a confirmation dialog before clearing SessionState and restarting the Application.
8. WHILE the reset confirmation dialog is open, THE Application SHALL apply a Focus Trap.
9. WHEN the Player confirms reset, THE Application SHALL clear the `phantom-inbox-session` localStorage key and reload the Application to its initial state.

---

### Requirement 11: Accessibility

**User Story:** As a Player using keyboard navigation or assistive technology, I want all interactions to be fully operable so that the training is usable regardless of input method or ability.

#### Acceptance Criteria

1. THE Application SHALL be fully operable via keyboard alone; every interactive control SHALL be reachable via Tab and activatable via Enter or Space.
2. THE Application SHALL display a visible focus indicator on every focused interactive element that meets WCAG 2.1 AA contrast requirements.
3. THE Application SHALL use semantic HTML elements (headings in correct hierarchy, `<button>`, `<nav>`, `<main>`, `<dialog>` or role="dialog") throughout.
4. THE Application SHALL announce dynamic state changes (Evidence Check recorded, Decision made, dialog opened) using ARIA live regions or native dialog roles so that screen readers convey updates to the Player.
5. WHILE `prefers-reduced-motion: reduce` is active, THE Application SHALL disable all non-essential CSS transitions and animations.
6. THE Application SHALL meet WCAG 2.1 AA contrast ratios for all text and interactive element boundaries.
7. WHERE a dialog is open, THE Application SHALL apply a Focus Trap preventing Tab focus from leaving the dialog until it is dismissed.
8. WHEN a dialog is dismissed, THE Application SHALL return focus to the element that triggered the dialog.

---

### Requirement 12: Visual Design

**User Story:** As a Player, I want the visual design to feel dark and editorial so that the training atmosphere is immersive and the UI controls are clearly distinct.

#### Acceptance Criteria

1. THE Application SHALL use the following design tokens: canvas #111c1c, ivory text #f4f0e3, sage #c2cbb2, chartreuse #d5ee83, paper #f3eedf, paper text #151b17.
2. THE Application SHALL use Georgia or equivalent editorial serif for headings and email body text, and system sans-serif for UI chrome and buttons.
3. THE Application SHALL use lucide-react outline icons for all icon-bearing controls; emoji SHALL NOT be used as UI controls.
4. THE Application SHALL apply a minimum touch target height of 48 px to all interactive buttons.
5. THE Application SHALL use 6 px border-radius and 1 px borders on buttons and panels consistent with the design specification.
6. THE Application SHALL render the primary Decision Button ("Verify independently") with chartreuse (#d5ee83) background and near-black (#151b17) text; secondary buttons with outline style.
7. THE Application SHALL display no drop shadows, gradients, decorative badges, or marketing hero sections not present in the design specification.

---

### Requirement 13: Code Quality and Project Structure

**User Story:** As a developer maintaining or reviewing Phantom Inbox, I want the codebase to follow clear separation of concerns so that scenario content, scoring logic, and UI components are independently understandable and testable.

#### Acceptance Criteria

1. THE Application SHALL separate static scenario content (all three Case emails, evidence content, and debrief text) into a dedicated data module, with no scenario copy embedded inside component or logic files.
2. THE Application SHALL isolate all scoring and SessionState mutation logic in a dedicated module, independent of React components.
3. THE Application SHALL compose the UI from discrete React components rather than implementing all rendering inside a single component.
4. THE Application SHALL be buildable with `npm install && npm run build` and produce a valid static bundle under `dist/`.
5. THE Application SHALL pass `tsc --noEmit` with zero TypeScript errors.
6. THE Application SHALL include meaningful automated tests covering: every row of the scoring table, Conditional Partial Credit for Case 3 Proceed, repeated Evidence Check recording (idempotency), re-resolution attempt (double-count prevention), Evidence Coverage calculation, session reset, and localStorage persistence round-trip.
7. THE Application SHALL include a `README.md` with local setup, build, test, and preview instructions; architecture overview; learning objectives; .example domain explanation; and a Kiro contribution statement.
8. THE Application SHALL include an MIT licence file crediting Caroline Ang as copyright holder.
9. THE Application SHALL log actual build and verification results in `docs/kiro-evidence/BUILD_LOG.md`.
