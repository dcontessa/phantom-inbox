# Phantom Inbox

Working submission packet. Devpost draft only; final entry has not been submitted.

## One-line Summary
A haunted inbox where small-business teams inspect suspicious messages, verify the evidence and practise safer decisions—before a real scam arrives. Built with Kiro.

## Problem
A familiar sender, a pressing deadline and an ordinary invoice can make a dangerous request feel routine. Small-business staff need practice deciding what to check, not another list of suspicious words.

## Solution
Phantom Inbox turns an after-hours office into a short investigation. Three fictional messages cover a compromised supplier mailbox, director impersonation requesting gift-card codes, and a genuine account notice. The learner inspects evidence and chooses a response, then sees what happened and why.

## Why This Matters
The important habit is independent verification. A matching address can belong to a compromised mailbox; ominous language can appear in a real notice. The lesson is to judge evidence rather than appearances.

## How We Used AI
Kiro IDE 1.6.8 is the development tool. It created requirements, design, task and steering documents in the root .kiro directory and is implementing the React/TypeScript application and its tests. Completion and validation results must be updated after the build finishes. No runtime AI service is used: the training cases are deterministic and fictional.

OpenAI image generation produced the visual concept and original office-ghost artwork. These are development/design assets, not Kiro-generated images.

## How We Used Codex
Codex prepared the product brief and visual direction, operated Kiro at the user's request, reviewed its specifications and code, and handles verification, GitHub publication and the Devpost draft. See docs/kiro-evidence/PROVENANCE.md for the distinction between observed contributions.

## Key Features
Build in progress; verify before publishing these claims:
- Three cases with distinct evidence and decision feedback.
- Separate decision score and evidence coverage, frozen when a decision is made.
- Case-by-case debrief and practical safety checklist.
- Downloadable plain-text training report.
- Local progress recovery, help and confirmed restart.
- Responsive interface and keyboard-operable evidence dialogs.

## Architecture
React and TypeScript on Vite. Fictional scenario content is separate from a pure reducer and scoring rules. Browser localStorage is best-effort and validated on load. No backend, inbox connection, authentication, payment, real email or live security detection.

## Testing Instructions
Pending final verification. Intended route: open the app, inspect the sender and revised invoice, call the saved supplier contact, then choose Verify independently. Continue through the director impersonation and genuine-notice cases. Read the final debrief before opening results. Review earlier cases and download the report. No login or credentials are needed.

## Public Demo Link
TODO: deploy and verify the working application.

## Public Repository Link
https://github.com/dcontessa/phantom-inbox

Repository created; implementation has not yet been pushed.

## Demo Video
TODO: record and publish a public YouTube demo under three minutes. A 2m30s outline is in docs/DEMO_PLAN.md. No video exists yet.

## Screenshot Shot List
Capture the implemented app: initial inbox, invoice comparison, independently verified legitimate notice, and completed results. Do not present the generated visual concept as a working-app screenshot.

## Submission Readiness Notes
The project name and pitch are saved in Devpost. Remaining: finish and verify the Kiro implementation; publish repository and demo; save the accurate write-up; add screenshots and public demo video; obtain the user's personal eligibility and survey answers; review final rules/terms before the final submission action.

## Known Limitations
Educational simulation with three fixed scenarios. It cannot scan mail or determine whether a real message is safe. Scores reflect this exercise's rules, not certification. All people, organizations and messages are fictional; checks and calls are simulated.

## TODO Official Form Fields
Category: Costume Contest.

Technology requirement: describe Kiro IDE specs, steering, application and test authorship with verified evidence. Do not claim Kiro Crew, hooks, MCP integrations, property-based testing or powers unless actually used.

Pre-existing work: new project started on 2 December 2026. Standard libraries plus newly generated original artwork. No code imported from other hackathon projects.

User answers needed: country of residence, individual/team/organization, AWS employment, Kiroween 2025 registration, and the two experience survey responses. Leave unrelated bonus prizes unselected.
