# Codex review of the initial Kiro requirements

Apply these corrections to the spec and implementation before completion:

1. The initial view must be the inbox with no automatic modal, matching the concept and BUILD_BRIEF. How to play is user-opened. Requirement 3.1 currently conflicts with the brief.
2. Case 1 sender inspection must show an exact match with the known supplier address and explain that this alone does not prove legitimacy. It must not call the sender spoofed: the authored case is mailbox compromise. Correct Requirement 6.9.
3. localStorage failures (blocked access, quota, malformed JSON or outdated schema) must never stop play or crash rendering. Fall back to in-memory progress. Persist valid state best-effort; do not require successful writes before UI updates.
4. Evidence coverage is frozen for each case at decision time. Post-decision learning/review is allowed but never increases scored coverage or decision points. Ensure the spec is consistent on this.
5. After the third decision, show that case's debrief with a View results action. Do not jump immediately to aggregate results and hide the final teaching moment. Results must let players review individual resolved cases and return to results without changing scores.
6. Never make a real network request for the fictional bookmarked service, link, contact or invoice. Describe simulated checks as simulated, including debrief wording; a `.example` destination is intentional.
7. Validate stored checks, decisions, selected case, version and score inputs. Derive computed score from validated decision + decision-time checks rather than trusting arbitrary stored totals.

These are concrete consistency/behavior fixes from the approved brief, not new product scope. Codex authored this review; Kiro should apply the changes and record its work honestly.
