import { CircleCheck } from 'lucide-react';
import { SCENARIOS } from '../data/scenarios';
import { resolvedCount } from '../state/scoring';
import { CASE_IDS, type CaseId, type SessionState } from '../state/types';

const LIGHT_STATUS = [
  'Office lights low. Nothing resolved yet.',
  'One desk cleared. The lamp warms up.',
  'Two desks cleared. Nearly lit.',
  'All desks cleared. Office lights on.',
] as const;

interface InboxRailProps {
  state: SessionState;
  onSelect: (id: CaseId) => void;
}

export function InboxRail({ state, onSelect }: InboxRailProps) {
  const resolved = resolvedCount(state);
  return (
    <aside className="panel rail" aria-labelledby="inbox-heading">
      <div className="rail-head">
        <h2 id="inbox-heading">Tonight’s inbox</h2>
        <p className="muted-line">{resolved} of 3 resolved</p>
      </div>
      <nav aria-label="Messages">
        <ul className="case-list">
          {CASE_IDS.map((id) => {
            const scenario = SCENARIOS[id];
            const isResolved = state.cases[id].decision !== null;
            const selected = state.selectedCaseId === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  className={`case-row${selected ? ' is-selected' : ''}`}
                  aria-current={selected ? 'true' : undefined}
                  onClick={() => onSelect(id)}
                >
                  <span className="case-subject">{scenario.subject}</span>
                  <span className="case-meta">
                    <span>{scenario.listSender}</span>
                    <span className="case-time">
                      {isResolved ? (
                        <span className="resolved-tag">
                          <CircleCheck aria-hidden="true" size={16} strokeWidth={1.8} />
                          <span>Resolved</span>
                        </span>
                      ) : null}
                      {scenario.time}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="rail-art" data-lights={resolved}>
        <p className="rail-status">{LIGHT_STATUS[resolved] ?? LIGHT_STATUS[0]}</p>
        <img
          className="crew-art"
          src={`${import.meta.env.BASE_URL}images/haunted-office-crew.png`}
          alt="A haunted office: a skeleton in a tie leans on his desk by an old monitor while a green ghost baker in an apron raises a glowing whisk behind him."
        />
        {/* Phone-only perch: the flying dragon is hidden on small screens so it never covers the message. */}
        <img
          className="perch-dragon"
          src={`${import.meta.env.BASE_URL}images/broom-dragon.png`}
          alt=""
          aria-hidden="true"
          decoding="async"
        />
      </div>
    </aside>
  );
}
