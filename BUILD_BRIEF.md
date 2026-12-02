# Phantom Inbox

Approved product direction, 2 December 2026. Prepared by Codex for implementation in Kiro. This file is planning input, not evidence of Kiro-authored code.

## Outcome
Build a complete, polished, playable browser training experience for small-business staff. Investigate three fictional messages in an after-hours office, inspect evidence, choose a response, then learn why it was safe or unsafe. Target Kiroween 2026 Costume Contest. The Halloween design must communicate investigation and progress, not obscure content.

## Boundaries
- New project in this folder only. Do not read or copy any sibling project, account data, contacts, email, personal files, or credentials.
- Use React, TypeScript and Vite. Use a simple predictable state model, static scenario data, local persistence and client-only interaction. No backend, paid APIs, login or real messages needed.
- Kiro should write actual requirements/design/tasks, implement the application and meaningful tests, and run checks. Keep honest development records. Do not manufacture transcripts or claim Codex-written work as Kiro-authored.
- Do not publish, push, send messages, register services, or submit Devpost. Local build and preview only in this phase.
- Do not spawn subagents. Work directly in the current Kiro session.

## Core journey
Start directly in the inbox with an optional How to play dialog. Select any unresolved case. Inspect sender, compare invoice / inspect link / check conversation history, and verify via an independently known contact or bookmarked app. Evidence opens in an accessible inspector dialog or integrated panel. Each unique check is recorded once. Then make one response: Verify independently, Report as suspicious, or Proceed with request. Show a specific debrief and revealed truth, never just correct/incorrect. Lock a resolved case's scoring; allow revisiting evidence/debrief. Move to the next unresolved case. When all three are resolved, show a results screen with decision score, evidence coverage, per-case review and practical checklist, export/download a readable report, and replay/reset with confirmation. Reload resumes progress. Handle corrupted or old localStorage safely. All UI must work.

## Three cases
1. A small change to our invoice — Nadia, supplier accounts. Amount RM 4,850, invoice MS-2048. The exact sender address is accounts@meridian-supplies.example and appears to be the known supplier. Original invoice had bank ending 1042; attached revision uses 7781 and deadline pressure. Independent known-contact check reveals supplier mailbox compromise and unchanged bank details. Verify independently is the preferred first response; reporting after obtaining corroboration is also safe. Never teach that a matching sender alone proves legitimacy.
2. Need this before midnight — Marcus, director. An urgent request to buy RM 1,200 in gift cards and send the codes; lookalike sender / a different reply-to address, secrecy and pressure. Inspect sender, review prior conversation, call the director's known number. Known contact confirms the director made no request. Reporting is preferred; independent verification is safe. Proceed is unsafe.
3. Your account needs attention — Lumen Workspace. Legitimate routine security notice that a session needs review, deliberately ominous wording but no request to supply a password by reply. The email link destination matches the fictional documented service domain; independently opening the bookmarked service confirms the same notice and the user's own session. Include subtle nuance: valid-looking domains alone aren't proof. Preferred route is independent verification through bookmark. Proceed may earn credit ONLY if the independent service check was performed first. Blanket reporting receives constructive feedback on false positives. The message link is an inert simulation control, never a real external link.

Use reserved .example domains, fictional people/companies, masked account digits, no functional malicious links. The game teaches evidence-based decisions; a high safety score does not claim the player can detect all real-world fraud. Keep copy practical, not legalistic. Do not call evidence 'AI detection'.

## Scoring
Design and document a small transparent scoring table. Three cases, one decision each, bounded decision score 0–100 and separate evidence coverage. Repeated evidence clicks cannot add points. Resolving twice cannot double count. Scoring must be deterministic and covered by tests for all decisions, conditional legitimate proceeding, repeated inspection/resolution, reset and persistence validation. Missed checks can be viewed after decision but cannot retroactively inflate the recorded score. UI announces state changes accessibly. Explain different safe options without rewarding reckless decisions.

## Visual specification
Read docs/design/DESIGN.md and inspect docs/design/primary-concept.png. The accepted direction is an editorial, dark, haunted inbox with an ivory reading panel and chartreuse functional highlights. Use the generated public/images/office-ghost.png once available as the left-rail illustration. Keep all UI text and controls code-native. Match the reference's composition and details; preserve wording unless required by functional state. Use crisp simple line icons. Avoid generic purple gradients, giant marketing hero, decorative cards, metrics dashboards, and fake runtime AI claims.

## Required implementation quality
- Responsive: desktop three-column layout; tablet two-column with investigation below; phone vertical panels and usable message selection.
- Keyboard operation, visible focus, dialog focus trap and return focus, Escape close, semantic headings, legible contrast, reduced-motion support.
- Calm optional ghost/office-light progress cues; no flashing or automatic sound.
- Clear simulation label, discoverable How to play, persistence and reset, results and report.
- Separate scenario content, state/scoring logic, components and styles. App composes components rather than containing all implementation.
- Build a compelling complete first version before optional extras. No dead controls.

## Kiro workflow and evidence
Create real .kiro/specs/phantom-inbox/{requirements,design,tasks}.md and project steering from this brief, then implement. Use current supported hook format for a useful quality task if available; do not guess a bogus hook schema. Keep the .kiro folder tracked, not ignored. Log actual Kiro changes and verification in docs/kiro-evidence/BUILD_LOG.md. Add README local setup/build/test instructions, architecture, learning objectives, .example simulation explanation, Kiro contribution statement; add MIT license with Caroline Ang as copyright holder. Record uncompleted checks honestly.

## Completion
Run npm install, meaningful tests, TypeScript checks and production build. Start Vite on 127.0.0.1:5188 for browser review. Report files created, check results, known limitations and next steps. A runnable tested local app is the goal of this phase, not a submitted hackathon entry.
