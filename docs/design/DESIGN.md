# Phantom Inbox visual specification

Source: image generated with OpenAI image generation by Codex, 2 December 2026. Design selected by Codex within the user's approval to build the proposed app. Reference: primary-concept.png (1488×1058). No claim of user review of this exact image.

## Layout and design tokens
- Reference has full dark ink canvas (#111c1c), warm ivory text (#f4f0e3), muted sage (#c2cbb2), thin pale sage boundaries (#a9b6a0), paper panel (#f3eedf), near-black paper text (#151b17), chartreuse action (#d5ee83).
- Header: envelope/spark outline icon, Phantom Inbox in bold serif left; How to play and Restart at right; 1px horizontal rule. Main heading: Someone is counting on you to click. Supporting line: Inspect the evidence. Make the call. Keep the office safe.
- Desktop main: three adjacent panels with 8–12px gutters. Reference widths approximately 27%/45%/27%; give central message sufficient width. Outer margin 20–36px. Main top around 220–235px in 1058px height. Main max-width 1440.
- Left dark framed rail with heading Tonight’s inbox and 0 of 3 resolved. Three rows separated by 1px rules, selected chartreuse left border and muted sage translucent fill. Footer illustration of ghost in empty office. Utility status updates with actual progress.
- Center warm ivory paper with 8px corners, 28–34px padding. Serif subject, sans metadata, divider; readable serif body; outlined invoice attachment row with native Inspect invoice button; lower rule and italic reminder.
- Right dark framed rail, 22px padding, serif headings. Three outlined evidence buttons with meaningful 1.6px line icons, full width. Evidence coverage line. Divider. Three decision buttons, first chartreuse, second outline, third muted outline (still enabled unless legitimately unavailable).
- Bottom slim horizontal rule and simulation label.
- Avoid shadows, extra badges, rounded bento cards, gradients, embellishment. Light paper texture may be CSS subtle noise only if it matches; no image-as-UI.

## Typography and components
- Headings: Georgia or similar editorial serif. Main heading clamp(2.1rem, 4.1vw, 3.8rem), compact line height. Panel headings ~1.65rem; subject ~1.8rem. Body serif ~1.2rem with 1.5 line height. Sans chrome/system UI 0.95–1rem; buttons 1rem medium. Use device-appropriate proportional scaling.
- Icon inventory: Mail + small sparkle brand, User sender, FileText invoice, Phone contact, Link destination, History conversation, Check/check-circle visited checks, X close, ArrowRight next. Use lucide-react or equivalent consistent outline style. No emoji substitutes for UI controls.
- Shared button geometry ~48px high min, 6px radius, 1px border; primary lime-black, outline dark/ivory, paper lime-black.

## State continuation and intentional adaptations
The reference is the initial case. Evidence views, debrief, results, help, reset confirmation and mobile must extend this same visual system. Functionally necessary copy, real state indicators, dialogs and results are permitted additions. Initial screenshot has 0 checks and no modal. Training label is always discoverable. The reference art includes an office illustration; create and use the matching standalone generated asset instead of copying a crop from the UI image.

Mobile: single column with compact horizontal/stacked message selector, then paper, then investigation desk. No horizontal page overflow. Avoid three shrunk columns. Respect reduced motion and keyboard focus. Keep the lesson readable when zoomed.

## Allowed initial copy
Phantom Inbox; How to play; Restart; Someone is counting on you to click.; Inspect the evidence. Make the call. Keep the office safe.; Tonight’s inbox; 0 of 3 resolved; A small change to our invoice; Nadia · Accounts; Need this before midnight; Marcus · Director; Your account needs attention; Lumen Workspace; Investigation desk; Three ways to look closer.; Inspect sender; Compare invoice; Call known contact; 0 of 3 checks completed; What will you do?; Verify independently; Report as suspicious; Proceed with request; Invoice MS-2048.pdf; Inspect invoice; Don’t decide on appearances. Check the evidence first.; Training simulation · All people, companies and messages are fictional.

Other email body and evidence content comes from BUILD_BRIEF.md and Kiro's authored scenarios. Avoid inventing extra product modules or claims.
