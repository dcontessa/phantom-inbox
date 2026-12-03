import {
  CASE_IDS,
  type CaseId,
  type Decision,
  type EvidenceId,
  type SessionState,
} from './types';

/**
 * One scoring rule. `points` is awarded when `requires` is absent or was among the
 * checks recorded BEFORE the decision; otherwise `without` is awarded.
 */
export interface ScoreRule {
  points: number;
  requires?: EvidenceId;
  without?: number;
}

export const SCORING_TABLE: Record<CaseId, Record<Decision, ScoreRule>> = {
  invoice: {
    verify: { points: 100 },
    report: { points: 80, requires: 'contact', without: 50 },
    proceed: { points: 0 },
  },
  giftcards: {
    verify: { points: 80 },
    report: { points: 100 },
    proceed: { points: 0 },
  },
  lumen: {
    verify: { points: 100, requires: 'bookmark', without: 80 },
    report: { points: 40 },
    proceed: { points: 60, requires: 'bookmark', without: 0 },
  },
};

export const MAX_CHECKS_PER_CASE = 3;
export const TOTAL_CHECKS = CASE_IDS.length * MAX_CHECKS_PER_CASE;

/** Points (0-100) for one decision, given the checks recorded before it. Pure and deterministic. */
export function casePoints(
  caseId: CaseId,
  decision: Decision,
  decisionTimeChecks: readonly EvidenceId[],
): number {
  const rule = SCORING_TABLE[caseId][decision];
  if (rule.requires && !decisionTimeChecks.includes(rule.requires)) {
    return rule.without ?? 0;
  }
  return rule.points;
}

/** Points for what the player would have received for each alternative, given the same checks. */
export function alternativePoints(
  caseId: CaseId,
  decisionTimeChecks: readonly EvidenceId[],
): Record<Decision, number> {
  return {
    verify: casePoints(caseId, 'verify', decisionTimeChecks),
    report: casePoints(caseId, 'report', decisionTimeChecks),
    proceed: casePoints(caseId, 'proceed', decisionTimeChecks),
  };
}

export function resolvedCaseIds(state: SessionState): CaseId[] {
  return CASE_IDS.filter((id) => state.cases[id].decision !== null);
}

export function resolvedCount(state: SessionState): number {
  return resolvedCaseIds(state).length;
}

export function allResolved(state: SessionState): boolean {
  return resolvedCount(state) === CASE_IDS.length;
}

/** Locked points for a case, or null while unresolved. Derived, never stored. */
export function pointsForCase(state: SessionState, caseId: CaseId): number | null {
  const progress = state.cases[caseId];
  if (progress.decision === null) return null;
  return casePoints(caseId, progress.decision, progress.checks);
}

/** Sum of resolved points divided by all three cases; unresolved cases contribute zero. */
export function decisionScore(state: SessionState): number {
  const points = resolvedCaseIds(state).map((id) => pointsForCase(state, id) ?? 0);
  if (points.length === 0) return 0;
  const total = points.reduce((sum, p) => sum + p, 0);
  return Math.min(100, Math.max(0, Math.round(total / CASE_IDS.length)));
}

/** Decision-time checks across resolved cases. */
export function scoredCheckCount(state: SessionState): number {
  return resolvedCaseIds(state).reduce((sum, id) => sum + state.cases[id].checks.length, 0);
}

/** Percentage of the nine possible checks completed before decisions. */
export function evidenceCoverage(state: SessionState): number {
  return Math.round((scoredCheckCount(state) / TOTAL_CHECKS) * 100);
}
