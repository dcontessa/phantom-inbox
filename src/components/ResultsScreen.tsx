import { useRef } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { CHECKLIST, RESULTS_DISCLAIMER } from '../data/content';
import { SCENARIOS } from '../data/scenarios';
import { useFocusOnSignal } from '../hooks/useFocusOnSignal';
import { decisionScore, evidenceCoverage, pointsForCase, scoredCheckCount, TOTAL_CHECKS } from '../state/scoring';
import { CASE_IDS, DECISION_LABELS, type CaseId, type SessionState } from '../state/types';

interface ResultsScreenProps {
  state: SessionState;
  onReview: (id: CaseId) => void;
  onDownload: () => void;
  onReplay: () => void;
  focusSignal: number;
}

export function ResultsScreen({ state, onReview, onDownload, onReplay, focusSignal }: ResultsScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useFocusOnSignal(headingRef, focusSignal, 'results');
  const score = decisionScore(state);
  const coverage = evidenceCoverage(state);

  return (
    <div className="results">
      <section className="panel results-summary" aria-labelledby="results-heading">
        <h2 id="results-heading" ref={headingRef} tabIndex={-1}>
          Your results
        </h2>
        <p className="muted-line">All three messages resolved.</p>
        <img
          className="results-art"
          src={`${import.meta.env.BASE_URL}images/office-ghost.png`}
          alt="The office at night with the lamp on, an old monitor showing a small ghost, and an empty chair."
        />
        <dl className="score-list">
          <div>
            <dt>Decision score</dt>
            <dd>
              <span className="score-num">{score}</span>
              <span className="score-of"> / 100</span>
            </dd>
          </div>
          <div>
            <dt>Evidence coverage</dt>
            <dd>
              <span className="score-num">{coverage}%</span>
              <span className="score-of">
                {' '}
                ({scoredCheckCount(state)} of {TOTAL_CHECKS} checks)
              </span>
            </dd>
          </div>
        </dl>
        <p className="small-note light">{RESULTS_DISCLAIMER}</p>
        <div className="results-actions">
          <button type="button" className="btn btn-lime" onClick={onDownload}>
            <Download aria-hidden="true" size={20} strokeWidth={1.8} />
            <span>Download report</span>
          </button>
          <button type="button" className="btn btn-outline" onClick={onReplay}>
            <RotateCcw aria-hidden="true" size={20} strokeWidth={1.8} />
            <span>Play again</span>
          </button>
        </div>
      </section>

      <section className="paper results-review" aria-labelledby="review-heading">
        <h2 id="review-heading">Case by case</h2>
        <ol className="review-list">
          {CASE_IDS.map((id) => {
            const scenario = SCENARIOS[id];
            const progress = state.cases[id];
            const points = pointsForCase(state, id) ?? 0;
            return (
              <li key={id}>
                <h3>{scenario.subject}</h3>
                <p className="locked-line">
                  {progress.decision ? DECISION_LABELS[progress.decision] : 'Not resolved'} · {points} of 100 points ·{' '}
                  {progress.checks.length} of 3 checks
                </p>
                <p>{scenario.lesson}</p>
                <button type="button" className="btn btn-paper btn-sm" onClick={() => onReview(id)}>
                  Review this case
                </button>
              </li>
            );
          })}
        </ol>
        <h2 id="checklist-heading">Practical checklist</h2>
        <ul className="checklist">
          {CHECKLIST.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
