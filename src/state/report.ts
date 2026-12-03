import { CHECKLIST, RESULTS_DISCLAIMER } from '../data/content';
import { SCENARIOS } from '../data/scenarios';
import { alternativePoints, decisionScore, evidenceCoverage, pointsForCase, scoredCheckCount, TOTAL_CHECKS } from './scoring';
import { CASE_EVIDENCE, CASE_IDS, DECISION_LABELS, type SessionState } from './types';

/** Build the plain-text training report. Pure: the date is passed in so output is deterministic. */
export function buildReport(state: SessionState, date: Date): string {
  const lines: string[] = [];
  lines.push('PHANTOM INBOX: TRAINING REPORT');
  lines.push('Training simulation. All people, companies and messages are fictional.');
  lines.push(`Date: ${date.toISOString().slice(0, 10)}`);
  lines.push('');
  lines.push(`Decision score: ${decisionScore(state)} / 100`);
  lines.push(`Evidence coverage: ${evidenceCoverage(state)}% (${scoredCheckCount(state)} of ${TOTAL_CHECKS} checks completed before deciding)`);
  lines.push('');
  lines.push('CASE REVIEW');

  for (const id of CASE_IDS) {
    const scenario = SCENARIOS[id];
    const progress = state.cases[id];
    lines.push('');
    lines.push(`${scenario.subject} (${scenario.listSender})`);
    if (progress.decision === null) {
      lines.push('  Not resolved.');
      continue;
    }
    const points = pointsForCase(state, id) ?? 0;
    const done = CASE_EVIDENCE[id]
      .filter((e) => progress.checks.includes(e))
      .map((e) => scenario.evidence.find((x) => x.id === e)?.label ?? e);
    const missed = CASE_EVIDENCE[id]
      .filter((e) => !progress.checks.includes(e))
      .map((e) => scenario.evidence.find((x) => x.id === e)?.label ?? e);
    const alt = alternativePoints(id, progress.checks);
    lines.push(`  Your decision: ${DECISION_LABELS[progress.decision]} (${points} / 100)`);
    lines.push(`  Preferred response: ${DECISION_LABELS[scenario.preferred]}`);
    lines.push(`  Checks before deciding (${done.length} of 3): ${done.length ? done.join(', ') : 'none'}`);
    lines.push(`  Checks missed: ${missed.length ? missed.join(', ') : 'none'}`);
    lines.push(
      `  Points for each response with your checks: Verify ${alt.verify}, Report ${alt.report}, Proceed ${alt.proceed}`,
    );
    lines.push(`  What happened: ${scenario.truth.join(' ')}`);
    lines.push(`  Lesson: ${scenario.lesson}`);
  }

  lines.push('');
  lines.push('PRACTICAL CHECKLIST');
  for (const item of CHECKLIST) lines.push(`  - ${item}`);
  lines.push('');
  lines.push(RESULTS_DISCLAIMER);
  lines.push('Checks in this simulation were simulated. No messages were sent and no network requests were made for them.');
  lines.push('');
  return lines.join('\n');
}
