# Review notes for the first implementation

Codex code review, 2 December 2026. Resolve before release; do not claim these are already fixed.

1. In DebriefPanel, when a conditional scoring requirement is missing, do not show an outcome headline/body that says the learner checked first. In particular, Lumen Proceed without the bookmark check currently would say "Reasonable here, because you checked first" followed by a contradictory missing-check warning. Show a conditional headline and the appropriate explanation instead. Apply the same truthful wording to Verify without its required bookmark check.
2. Lumen's false-alarm feedback should teach independent verification without discouraging a learner from reporting uncertainty. Replace the suggestion that reporting costs the security contact time/makes real reports easier to ignore with supportive guidance: a check would establish this notice is genuine; follow the team's reporting process whenever uncertain.
3. Deployment will be under a GitHub Pages repository path. Use Vite's relative base (or an explicit deployment base) and BASE_URL-aware public image paths. A hardcoded /images path breaks at /phantom-inbox/.

Track completed fixes and substantive tests in the actual build log.

## Observed browser findings

4. Escape closes a dialog but focus returns to document.body instead of the evidence button. Dialog currently captures the opener in useEffect after its parent is made inert, which is too late in a real browser. Capture the actual opener before the inert commit and restore it after closing. Verify in Chrome as well as unit tests.
5. At 1488x1058 the illustration's intrinsic height stretches all three panels beyond the initial viewport and hides the reminder/footer. Bound the artwork height (around 320px on desktop, crop with object-fit) so the initial 700px workspace fits the concept. Let debrief content grow naturally.
6. Buttons should use the sans font from the concept, including the paper attachment action and decision buttons. Check CSS import precedence: responsive overrides in layout.css should load after the base panel rules.
7. The 390px screenshot has a two-line brand and a three-line How to play label. Give the mobile header a full-width brand row and a separate compact controls row. Compact the inbox on phones: hide its decorative illustration, retain the short lighting status, and avoid the empty 220px art minimum. Put the attachment action on its own row on phones so the filename does not break into four lines. Recheck at 390px and 320px for clipped content, including resolved inbox rows.

Browser checks already completed by Codex: three cases, last-case debrief before explicit results, frozen missed checks, reload, case review/back-to-results, help, and both reset paths. Decisions scored 100/100 and 44% evidence for a deliberate 4-of-9-check test run. Dev server is already running at 127.0.0.1:5188; reuse it rather than starting a duplicate process.

## Resolution — 3 December 2026

All seven findings above were fixed in the reviewed implementation and verified in the original browser pass. The later user-authorized full-haunt redesign intentionally expands the illustration and page height beyond finding 5's original restrained composition; it retains responsive single-column layouts, clear controls and motion-off mode. The app was rechecked at 390px and 320px after the guide/opera addition. See docs/kiro-evidence/BUILD_LOG.md for the completed checks and current limitations.
