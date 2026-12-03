# Phantom Inbox: engineering rules

- Stack: React, TypeScript (strict), Vite, Vitest + Testing Library, lucide-react icons. No backend, no extra runtime dependencies without a reason.
- Layout: scenario copy in `src/data`, pure logic in `src/state`, UI in `src/components`, CSS in `src/styles`. No scenario copy or scoring rules inside components.
- Never trust localStorage. Validate everything, wrap access in try/catch, fall back to in-memory state.
- Accessibility is required: keyboard use, visible focus, dialog focus trap with Escape and focus return, semantic headings, live-region announcements, `prefers-reduced-motion`.
- Visual tokens and layout come from `docs/design/DESIGN.md`. Later user-authorized haunted revisions in docs/HAUNTED_REVISION.md supersede the initial restraint: irregular living frames, purple/charcoal atmosphere, generated roaming spirits and optional synthesized audio. Keep clear controls, no emoji substitutes, and a calm motion-off mode.
- Before finishing a change run `npm test`, `npm run typecheck`, `npm run build`.
- Dev server: `npm run dev` serves 127.0.0.1:5188.
- Record real Kiro work and check results in `docs/kiro-evidence/BUILD_LOG.md`. Do not write unverified claims.
