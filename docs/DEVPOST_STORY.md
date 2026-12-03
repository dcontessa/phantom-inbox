## Inspiration

The scariest message in a small business is often completely ordinary: a familiar supplier, a small invoice change, or a director who needs something before midnight. Phantom Inbox makes that moment into a short, memorable practice session.

## What it does

Step into an office after dark and investigate three fictional messages: a payment change sent from a compromised supplier mailbox, a director impersonation requesting gift-card codes, and a genuine account-security notice. Inspect senders, compare invoices or link destinations, and verify through a saved contact or your own bookmark. Then choose a response and read the case debrief.

Decision score and evidence coverage are separate. Checks are counted once and frozen when a decision is made, so opening missed clues later helps you learn without rewriting your result. Finish all three cases to review your decisions, get a practical checklist and download a plain-text training report. Progress is saved locally when browser storage is available.

An optional peekaboo phrase hunt turns manipulative language into something you can catch: haunted statements weave out of the shadows, and each catch reveals a practical warning cue. Its catch counter is separate from the case score. The haunted cast includes a skeleton accountant, a spectral baker with a cursed whisk, a black dragon riding a broom with purple ribbons, roaming banshees and a frazzled spectral cat. Crooked frames shudder around torn paper, under a ghostly title: the night shift never ends. Motion and locally synthesized ghoul sound have independent controls; sound starts off. The soundscape varies ghostly singing, banshee shrieks, hound calls and cat yowls, with an adjustable volume and a manual scare button.

An independently controlled original Suno opera adds a theatrical night-shift score. It is self-hosted and starts only when the player chooses to play it. “The Real Horror” survival guide gives the haunting a year-round purpose: understand possible financial loss, account misuse and work disruption, then learn what to do after clicking, sharing details or sending money. Each case debrief connects its fictional stakes to a practical defence. The guide links to official sources and clearly labels Malaysia-specific reporting information.

## How we built it with Kiro

Kiro IDE 1.6.8 generated the requirements, design, tasks and steering documents in the root .kiro directory, then implemented the React/TypeScript application, fictional case data, state reducer, scoring rules, validated local persistence, evidence dialogs, debriefs, results and report export. Kiro also implemented the haunted stage, phrase hunt and Web Audio lifecycle, and authored automated tests for the application.

Codex prepared the product brief and visual direction, operated the Kiro workflow, reviewed its specifications and code, and played through the app in Chrome to identify fixes. Codex implemented later visual refinements, the survival guide and the recorded-opera player, including their tests. OpenAI image generation produced the original haunted-office artwork and visual concept; Suno produced the original recorded score. Those assets are not claimed as Kiro output. The repository records this division of work in docs/kiro-evidence and its asset notices.

The app uses Vite, React, TypeScript, CSS, Web Audio and Lucide icons. Cases run locally and deterministically: there is no runtime AI service, inbox access or backend. All calls, documents and links are simulated; .example addresses keep the scenarios fictional.

## Challenges and what we learned

A real sender address can still belong to a compromised mailbox, while a frightening notice can be legitimate. We designed the cases around independent verification rather than a simplistic list of suspicious words.

We also separated the quality of a decision from the amount of evidence inspected. The learner can return to missed checks, but those checks must not silently improve the original score. Browser review checked this behavior, reload recovery, the final debrief, results navigation, restart confirmation and the downloaded report.

The final local suite has 142 passing tests across 10 files. TypeScript checking and the production build pass. Audio tests cover cleanup and interrupted playback; guide tests check that learning and recovery advice do not alter the exercise result.

## Why Costume Contest

The entire office is haunted: moonlit windows, drifting fog, watching eyes and creeping tendrils surround the inbox, while the broom dragon weaves in and out of the shadows. The cold ash message sheet and violet investigation controls keep the evidence readable against midnight charcoal. The office lighting changes as cases are resolved, and caught phrases turn theatrical scares into useful discussion prompts. Motion can be turned off; the phrase hunt then offers stationary targets. Decorations do not block controls, and the main exercise never depends on speed.

## What is next

More locally relevant scenarios, facilitator discussion prompts and optional multilingual content for the year-round supernatural night shift. The current release is an educational simulation with three authored cases, not a live scam detector or a certification of security knowledge.
