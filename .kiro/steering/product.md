# Phantom Inbox: product rules

Training game for small-business staff. Three authored, fictional cases: invoice change (compromised supplier mailbox), director gift-card request, legitimate security notice.

- Teach evidence-based decisions. Never imply a matching sender address alone proves legitimacy, and never call the Case 1 sender "spoofed".
- Scenario evidence is simulated. Use only reserved `.example` domains, fictional names and masked account digits in cases. Evidence tools make no real calls or requests. The separately labelled survival guide may link to official sources; art, fonts and recorded audio are self-hosted assets.
- Do not call evidence "AI detection". Do not claim a high score means the player can detect real fraud.
- Scoring is deterministic and derived from decision plus decision-time checks. Evidence viewed after deciding never changes score or coverage.
- Initial view is the inbox with no automatic modal.
- Source of truth: `BUILD_BRIEF.md`, `docs/design/DESIGN.md`, `docs/SPEC_REVIEW.md`, `.kiro/specs/phantom-inbox/`.
- Kiro's supervised implementation workflow does not publish, push or submit. Codex handles the user-authorized GitHub/demo publication and Devpost draft; final submission remains a separate step.
