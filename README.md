# Phantom Inbox

**The night shift never ends.** A haunted-office training game for small-business teams: inspect suspicious messages, verify evidence and practise safer decisions before a real scam arrives.

Built for Kiroween 2026, Costume Contest. [Public demo](https://dcontessa.github.io/phantom-inbox/) · [Repository](https://github.com/dcontessa/phantom-inbox)

![Phantom Inbox running in Chrome](docs/screenshots/haunted-inbox.jpg)

## Play

No account, credentials or installation needed. Pick one of three fictional messages, use the investigation desk, then choose a response. Each decision locks its score and evidence coverage. Read the debrief, finish all three cases and download the training report.

- A compromised supplier mailbox requests a bank-detail change.
- An impersonated director requests gift-card codes.
- A genuine account notice rewards independent verification rather than fear alone.

The optional phrase hunt reveals manipulation cues when you catch weaving statements. It has its own counter and never changes the case score. Ghosts, a spectral baker, a skeleton accountant, a broom-riding dragon and a shaking ghost cat haunt the office. Turn **Haunting** off for a still view; reduced-motion preferences start it off automatically.

**Ghoul sound** adds locally synthesized singing, shrieks, hounds and cat calls; **Summon a scare** triggers one rotating sound immediately. **Opera** plays our original Suno-generated score. Both audio controls start off, have separate volume controls and work independently of motion. The opera pauses when the page is hidden and requires a click to resume; synthesized effects suspend in the background.

**The Real Horror** guide connects the scares to possible financial loss, stolen accounts and disrupted work. It includes prevention, scenario consequences and practical recovery steps, with Malaysia-specific reporting routes clearly labelled and official source links. Reading the guide does not affect your score.

## Run locally

Requires Node.js 20.19+ or 22.12+ compatible with Vite 8; developed and checked with Node 26.7.0 and npm 11.19.0.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5188/ . For production verification:

```sh
npm test
npm run typecheck
npm run build
npm run preview -- --port 5189
```

Vite uses relative asset URLs so the built `dist/` can be hosted under a repository path. Sound is self-hosted; there is no Suno API dependency at runtime.

## Architecture and scope

React + TypeScript + Vite; CSS animations, Web Audio and Lucide icons. Scenario copy lives in `src/data`, pure scoring/reducer/storage/report logic in `src/state`, and views in `src/components`. Progress is validated before loading from localStorage and falls back to memory if storage is unavailable. Restart asks for confirmation.

All people, companies, messages, links, documents and calls in the three cases are fictional. The evidence tools do not fetch anything or contact anyone. This is authored training, not live email scanning, runtime AI detection or security certification. There is no backend, login, analytics or inbox connection. The app loads its own art/font/audio assets; official guidance links open external sites only when selected.

Decision score is separate from evidence coverage. Checks viewed after a decision are available for learning but cannot improve the recorded result. Local progress is editable browser data and is not a tamper-proof assessment record.

## Meaningful Kiro use

Kiro IDE 1.6.8 authored the specifications and steering files, core React application, fictional cases, pure logic, persistence, dialogs, debriefs, report export, initial haunted stage, phrase hunt, synthesized sound engine and the main automated test suites. Codex directed the workflow, reviewed and browser-tested it, and implemented later requested visual refinements, the survival guide and the recorded-opera player. OpenAI image generation made the artwork; Suno made the recorded score from an original brief and lyrics.

See [development provenance](docs/kiro-evidence/PROVENANCE.md), [build log](docs/kiro-evidence/BUILD_LOG.md), [Kiro specs](.kiro/specs/phantom-inbox/) and [asset notices](ASSET_NOTICES.md). No Kiro hooks, Crew, powers, MCP integrations or property-based testing are claimed.

## Verification

On 3 December 2026: 142 tests passed across 10 files; TypeScript and the production build passed. Tests cover decisions, frozen checks, malformed storage, reports, keyboard/dialog flows, phrase hunts, audio lifecycle and cancellation, and survival-guide score independence. Chrome review covers the full case flow, report download, desktop and 390/320px layouts, reduced motion, independent sound controls and real opera playback. See the build log for limits and deployment checks.

Application source is MIT licensed. Fonts, generated artwork and music have separate notices; see [ASSET_NOTICES.md](ASSET_NOTICES.md).
