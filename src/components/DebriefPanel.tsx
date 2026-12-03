import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { APP_TEXT } from '../data/content';
import { CASE_STAKES } from '../data/safety';
import type { Scenario } from '../data/scenarios';
import { alternativePoints, SCORING_TABLE } from '../state/scoring';
import {
  CASE_EVIDENCE,
  DECISION_LABELS,
  DECISIONS,
  type CaseId,
  type CaseProgress,
  type Decision,
  type EvidenceId,
} from '../state/types';
import { useFocusOnSignal } from '../hooks/useFocusOnSignal';
import { EvidenceIcon } from './EvidenceIcon';
import { MessageBody } from './MessagePanel';

interface DebriefPanelProps {
  scenario: Scenario;
  progress: CaseProgress & { decision: Decision };
  points: number;
  nextCaseId: CaseId | null;
  allResolved: boolean;
  onNext: () => void;
  onViewResults: () => void;
  onEvidence: (id: EvidenceId) => void;
  onSafety: () => void;
  focusSignal: number;
}

export function DebriefPanel({
  scenario,
  progress,
  points,
  nextCaseId,
  allResolved,
  onNext,
  onViewResults,
  onEvidence,
  onSafety,
  focusSignal,
}: DebriefPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useFocusOnSignal(headingRef, focusSignal, `${scenario.id}-debrief`);

  const base = scenario.outcomes[progress.decision];
  const rule = SCORING_TABLE[scenario.id][progress.decision];
  const missingRequired = rule.requires ? !progress.checks.includes(rule.requires) : false;
  const outcome = missingRequired && base.missing ? base.missing : base;
  const alternatives = alternativePoints(scenario.id, progress.checks);
  const missed = CASE_EVIDENCE[scenario.id].filter((id) => !progress.checks.includes(id));

  return (
    <article className="paper debrief" aria-labelledby="message-heading">
      <p className="kicker">Debrief</p>
      <h2 id="message-heading" ref={headingRef} tabIndex={-1}>
        {scenario.subject}
      </h2>
      <p className="locked-line">
        <strong>{DECISION_LABELS[progress.decision]}</strong> · {points} of 100 points · {progress.checks.length} of 3 checks
        before deciding
      </p>

      <section aria-labelledby="debrief-why">
        <h3 id="debrief-why">{outcome.headline}</h3>
        <p>{outcome.text}</p>
      </section>

      <section aria-labelledby="debrief-truth">
        <h3 id="debrief-truth">What was really happening</h3>
        {scenario.truth.map((para) => (
          <p key={para}>{para}</p>
        ))}
        <p className="lesson">{scenario.lesson}</p>
      </section>

      <section className="case-stakes" aria-labelledby="debrief-stakes">
        <h3 id="debrief-stakes">Beyond the screen: {CASE_STAKES[scenario.id].title}</h3>
        <p>{CASE_STAKES[scenario.id].consequence}</p>
        <p><strong>Your defence:</strong> {CASE_STAKES[scenario.id].protection}</p>
        <button type="button" className="btn btn-paper btn-sm" onClick={onSafety}>Open the scam survival guide</button>
      </section>

      <section aria-labelledby="debrief-compare">
        <h3 id="debrief-compare">How each response would have scored</h3>
        <ul className="compare-list">
          {DECISIONS.map((decision) => (
            <li key={decision}>
              <span>
                {DECISION_LABELS[decision]}
                {decision === scenario.preferred ? ' (preferred)' : ''}
                {decision === progress.decision ? ' (your choice)' : ''}
              </span>
              <span>{alternatives[decision]}</span>
            </li>
          ))}
        </ul>
        <p className="small-note">Scores use the checks you had completed when you decided.</p>
      </section>

      {missed.length > 0 ? (
        <section aria-labelledby="debrief-missed">
          <h3 id="debrief-missed">Checks you didn’t use</h3>
          <p className="small-note">Open them to learn. They are not scored and won’t change your result.</p>
          <ul className="missed-list">
            {missed.map((id) => {
              const item = scenario.evidence.find((e) => e.id === id);
              if (!item) return null;
              return (
                <li key={id}>
                  <button type="button" className="btn btn-paper btn-sm" onClick={() => onEvidence(id)}>
                    <EvidenceIcon name={item.icon} size={20} />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <details className="original">
        <summary>Show the original message</summary>
        <div className="original-body">
          <MessageBody scenario={scenario} onEvidence={onEvidence} />
        </div>
      </details>

      <p className="small-note">{APP_TEXT.simulatedNote}</p>

      <div className="debrief-actions">
        {allResolved ? (
          <button type="button" className="btn btn-lime" onClick={onViewResults}>
            <span>View results</span>
            <ArrowRight aria-hidden="true" size={20} strokeWidth={1.8} />
          </button>
        ) : nextCaseId ? (
          <button type="button" className="btn btn-lime" onClick={onNext}>
            <span>Next unresolved message</span>
            <ArrowRight aria-hidden="true" size={20} strokeWidth={1.8} />
          </button>
        ) : null}
      </div>
    </article>
  );
}
