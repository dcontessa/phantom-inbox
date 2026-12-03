import { Check, Lock } from 'lucide-react';
import type { Scenario } from '../data/scenarios';
import { CASE_EVIDENCE, DECISION_LABELS, DECISIONS, type CaseProgress, type Decision, type EvidenceId } from '../state/types';
import { EvidenceIcon } from './EvidenceIcon';
import { PhraseHunt } from './PhraseHunt';

interface InvestigationDeskProps {
  scenario: Scenario;
  progress: CaseProgress;
  onEvidence: (id: EvidenceId) => void;
  onDecide: (decision: Decision) => void;
  motionOn: boolean;
  onAnnounce: (message: string) => void;
}

const DECISION_STYLE: Record<Decision, string> = {
  verify: 'btn-lime',
  report: 'btn-outline',
  proceed: 'btn-muted',
};

export function InvestigationDesk({ scenario, progress, onEvidence, onDecide, motionOn, onAnnounce }: InvestigationDeskProps) {
  const resolved = progress.decision !== null;
  const done = progress.checks.length;
  return (
    <aside className="panel desk" aria-labelledby="desk-heading">
      <h2 id="desk-heading">Investigation desk</h2>
      <p className="muted-line">Three ways to look closer.</p>

      <ul className="evidence-list">
        {CASE_EVIDENCE[scenario.id].map((evidenceId) => {
          const item = scenario.evidence.find((e) => e.id === evidenceId);
          if (!item) return null;
          const recorded = progress.checks.includes(evidenceId);
          return (
            <li key={evidenceId}>
              <button type="button" className="btn btn-outline btn-evidence" onClick={() => onEvidence(evidenceId)}>
                <EvidenceIcon name={item.icon} />
                <span className="btn-label">{item.label}</span>
                {recorded ? (
                  <>
                    <Check aria-hidden="true" className="done-mark" size={20} strokeWidth={2} />
                    <span className="sr-only">(checked)</span>
                  </>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>

      <p className="coverage" aria-live="off">
        {done} of 3 checks completed
        {resolved ? ' before your decision' : ''}
      </p>
      {resolved ? (
        <p className="desk-note">Missed checks can still be opened to learn from. They won’t change your score.</p>
      ) : null}

      <hr className="rule" />

      <h3>What will you do?</h3>
      <div className="decision-list">
        {DECISIONS.map((decision) => {
          const chosen = progress.decision === decision;
          return (
            <button
              key={decision}
              type="button"
              className={`btn btn-decision ${DECISION_STYLE[decision]}${chosen ? ' is-chosen' : ''}`}
              disabled={resolved}
              onClick={() => onDecide(decision)}
            >
              {chosen ? <Check aria-hidden="true" size={20} strokeWidth={2} /> : null}
              <span>{DECISION_LABELS[decision]}</span>
              {chosen ? <span className="sr-only">(your locked decision)</span> : null}
            </button>
          );
        })}
      </div>
      {resolved ? (
        <p className="locked-note">
          <Lock aria-hidden="true" size={16} strokeWidth={1.8} /> Decision locked for this message.
        </p>
      ) : null}

      <PhraseHunt motionOn={motionOn} onAnnounce={onAnnounce} />
    </aside>
  );
}
