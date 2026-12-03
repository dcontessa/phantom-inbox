# Observed build and verification record

## 2 December 2026 — Kiro implementation

Kiro IDE 1.6.8 wrote the project requirements/design/tasks and steering, scaffold, fictional scenarios, reducer, scoring, validated local persistence, report builder, React components and styles. The supervised workflow and source evidence are recorded in PROVENANCE.md and the two screenshots in this folder.

Codex reviewed specifications and code, then played the core app in Chrome. Findings in `docs/IMPLEMENTATION_REVIEW.md` were resolved: conditional feedback, constructive legitimate-notice feedback, repository-relative assets, real-browser dialog focus return, artwork sizing, font/import precedence and mobile layout.

The full three-case browser run produced 100/100 decision score and 44% evidence coverage from a deliberate four-of-nine checks. Missed checks opened after deciding did not change the result. Reload recovery, final debrief before results, case review, report download and both reset paths were checked. The downloaded report matched the run.

Kiro implemented the initial haunted stage, optional phrase hunt, independent settings and Web Audio soundscape. Codex applied the user's escalating visual direction: torn/living frames, roaming dragon and spirits, shaking cat and panels, looming banshee, ghostly type and violet/charcoal palette. Browser review caught and fixed the phrase target's hover/focus pause selector. Motion-off mode presents stationary hunt targets.

Codex added The Real Horror guide and case consequences, and integrated the original Suno recording as a separately controlled opera. Official recovery guidance was checked live. The guide's links, keyboard focus return, narrow screens and independence from score were verified.

## 3 December 2026 — release preparation

Codex corrected a race where an interrupted old play request could reset a newer opera attempt, and corrected media-test cleanup ordering. The new test reproduces rapid on/off/on with an older rejected promise.

- `npm test`: **142 passed, 10 files**; no media-pause warning after the cleanup correction.
- `npm run build`: passed TypeScript checking and Vite production build.
- Explicit `npm run typecheck` and final hosted-browser results are recorded at publication below.

Prior production-browser checks: 390px and 320px widths without horizontal overflow; reduced-motion initial state; stationary phrase catches; all three panel animations; pointer-transparent art; image loading; guide focus restoration; manual banshee call; zero-volume slider; Web Audio context running then closed after mute; actual recorded-opera playback then pause. Older console entries came from extension message-channel errors; no new app error was observed in that check.

Screenshots and concept comparison are recorded in `docs/design/DESIGN.md`. The final appearance intentionally differs from the original restrained concept because the user explicitly requested full-screen haunting and a year-round identity.

## Scope and limitations

Tests verify software behaviour, not whether a sound is frightening or whether players can reliably detect real fraud. Scenarios are fixed and simulated, with no external detection service. Automated checks do not substitute for cross-browser/device accessibility testing. Publication and submission evidence is recorded below.

## Publication

- Source published to https://github.com/dcontessa/phantom-inbox (full implementation commit `898cb83`; heading refinement `c89c68f`).
- GitHub Pages deployed at https://dcontessa.github.io/phantom-inbox/; initial deployment action completed successfully.
- Hosted Chrome exercise: all three cases, all nine checks, all final debriefs, results **100/100 decision score and 100% evidence coverage (9/9)**. Results survived reload; sound controls remained off. The new QA session was then restarted through its confirmation dialog.
- Actual hosted opera playback: metadata duration 178.0135 seconds, readyState 4, playback time advancing; mute worked. Artwork and the self-hosted Creepster font loaded.
- `npm run typecheck`: passed. `npm run build`: passed again after the typography refinement.
- Typography follow-up: Creepster now also styles panel/game headings and the survival-guide title; message text, evidence, controls and recovery advice retain readable faces. Chrome checked 1440px desktop, 390px and 320px mobile, with no horizontal overflow. Guide opening/closing worked; observed console warnings/errors originated in installed browser extensions.
- Follow-up screenshot review found a selected guide-tab hover rule reducing contrast. Corrected the selector; Chrome verified white text on dark purple while selected/hovered, and the production build passed.
- Final Pages deploy: `gh-pages` commit `9c0c7e9`; hosted Chrome confirmed the updated heading font and guide-tab contrast.
- Devpost project story, demo/repository URLs, Kiro/testing/asset disclosures, thumbnail and four captioned gallery images saved and reopened successfully. At that preparation stage the entry was still a draft; video publication and final submission are recorded below. Details are in `devpost-submission.md`.

## 3 December 2026 — Demo video prepared

- Recorded the actual hosted app: optional phrase hunt, independent controls, all three cases and nine evidence checks, 100/100 results, report download and survival guide. Used actual Kiro workflow screenshots as clearly labeled development evidence.
- Rendered a 143.121-second 1920×1080 H.264/AAC video with synthetic narration, burned-in captions and the original Suno score. Reviewed twelve sampled frames, verified complete audio decoding and measured peak level at -3.3 dB; Chrome playback advanced without a media error. Subjective audio quality still benefits from creator review.
- Imported the finished video into vidIQ and saved a YouTube draft. The creator subsequently approved the exact public video, completed YouTube verification and approved final Devpost terms/submission. Production assets remain outside the app repository in the sibling `Phantom-Inbox-Video` folder.

## 3 December 2026 — Video published and entry submitted

- Public video: https://www.youtube.com/watch?v=joiNQDUr-dI. YouTube Studio displayed Public visibility and completed SD/HD processing. The watch page played the 2m23s demo. Publishing charged zero vidIQ credits.
- Saved the YouTube URL in Devpost, reopened the public preview and confirmed its embedded video. Completed the required eligibility declarations using the submitter’s supplied details and approval.
- Accepted the final Official Rules and Devpost Terms of Service after explicit action-time confirmation, then submitted. Devpost displayed “Project submitted!” and “SUBMITTED TO — Kiroween 2026.” No incomplete-submission badge remained.
- The confirmed editing deadline is 4 December 2026, 2 PM Pacific / 5 PM Eastern (5 December, 6 AM Malaysia). The finalization notice prohibits changes to the entry and linked materials after that deadline until winners are announced.

## 3 December 2026 — ElevenLabs narration revision published

- The creator chose the lively Jessica voice from ElevenLabs, then reviewed the finished replacement and explicitly approved public publication and the Devpost update. The factual script and app footage are unchanged; scene timing and captions follow the new narration, and the music mix is lower.
- Published replacement: https://www.youtube.com/watch?v=XBHSPXy59RU — 144.466667 seconds, 1920×1080 H.264/AAC. YouTube Studio confirmed Public visibility and completed HD processing; watch-page playback worked. The description credits ElevenLabs Jessica (Eleven v4).
- Checked transcript coverage, six sampled frames, full audio decoding and a -0.8 dB audio peak. Local Chrome playback advanced without media errors. These checks do not substitute for subjective listening; the creator approved the voice sample and finished cut.
- Saved the new demo URL in the existing Devpost entry and reopened the project page: its iframe references the new video and the page still displays “SUBMITTED TO — Kiroween 2026.” The original YouTube upload remains unchanged.
- No application code changed. The new production files remain outside this repository, under `Phantom-Inbox-Video/voiceover-v2` and `Phantom-Inbox-Video/render-v2`.
