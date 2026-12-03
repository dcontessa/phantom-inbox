import { describe, expect, it } from 'vitest';
import { createInitialState, sessionReducer, type Action } from './reducer';
import {
  alternativePoints,
  casePoints,
  decisionScore,
  evidenceCoverage,
  pointsForCase,
  SCORING_TABLE,
  TOTAL_CHECKS,
} from './scoring';
import { CASE_EVIDENCE, CASE_IDS, DECISIONS, type EvidenceId, type SessionState } from './types';

function play(actions: Action[]): SessionState {
  return actions.reduce(sessionReducer, createInitialState());
}

describe('casePoints: every row of the scoring table', () => {
  const rows: [Parameters<typeof casePoints>[0], Parameters<typeof casePoints>[1], EvidenceId[], number][] = [
    ['invoice', 'verify', [], 100],
    ['invoice', 'report', ['contact'], 80],
    ['invoice', 'report', ['sender', 'invoice'], 50],
    ['invoice', 'proceed', [], 0],
    ['invoice', 'proceed', ['sender', 'invoice', 'contact'], 0],
    ['giftcards', 'report', [], 100],
    ['giftcards', 'verify', [], 80],
    ['giftcards', 'proceed', [], 0],
    ['lumen', 'verify', ['bookmark'], 100],
    ['lumen', 'verify', ['sender', 'link'], 80],
    ['lumen', 'proceed', ['bookmark'], 60],
    ['lumen', 'proceed', ['sender', 'link'], 0],
    ['lumen', 'proceed', [], 0],
    ['lumen', 'report', [], 40],
    ['lumen', 'report', ['bookmark'], 40],
  ];
  it.each(rows)('%s / %s with %j = %i', (caseId, decision, checks, expected) => {
    expect(casePoints(caseId, decision, checks)).toBe(expected);
  });

  it('keeps every possible result within 0-100 and is deterministic', () => {
    for (const id of CASE_IDS) {
      for (const decision of DECISIONS) {
        const a = casePoints(id, decision, CASE_EVIDENCE[id]);
        const b = casePoints(id, decision, CASE_EVIDENCE[id]);
        expect(a).toBe(b);
        expect(a).toBeGreaterThanOrEqual(0);
        expect(a).toBeLessThanOrEqual(100);
      }
    }
  });

  it('never rewards proceeding on the unsafe cases', () => {
    expect(SCORING_TABLE.invoice.proceed.points).toBe(0);
    expect(SCORING_TABLE.giftcards.proceed.points).toBe(0);
  });

  it('lists alternatives using the same decision-time checks', () => {
    expect(alternativePoints('lumen', ['bookmark'])).toEqual({ verify: 100, report: 40, proceed: 60 });
    expect(alternativePoints('lumen', [])).toEqual({ verify: 80, report: 40, proceed: 0 });
  });
});

describe('decisionScore and evidenceCoverage', () => {
  it('is 0 with nothing resolved', () => {
    const state = createInitialState();
    expect(decisionScore(state)).toBe(0);
    expect(evidenceCoverage(state)).toBe(0);
  });

  it('scores a best-path run as 100 with full coverage', () => {
    const state = play([
      ...CASE_EVIDENCE.invoice.map((e): Action => ({ type: 'RECORD_CHECK', caseId: 'invoice', evidenceId: e })),
      { type: 'DECIDE', caseId: 'invoice', decision: 'verify' },
      ...CASE_EVIDENCE.giftcards.map((e): Action => ({ type: 'RECORD_CHECK', caseId: 'giftcards', evidenceId: e })),
      { type: 'DECIDE', caseId: 'giftcards', decision: 'report' },
      ...CASE_EVIDENCE.lumen.map((e): Action => ({ type: 'RECORD_CHECK', caseId: 'lumen', evidenceId: e })),
      { type: 'DECIDE', caseId: 'lumen', decision: 'verify' },
    ]);
    expect(decisionScore(state)).toBe(100);
    expect(evidenceCoverage(state)).toBe(100);
  });

  it('scores the worst run as 0', () => {
    const state = play([
      { type: 'DECIDE', caseId: 'invoice', decision: 'proceed' },
      { type: 'DECIDE', caseId: 'giftcards', decision: 'proceed' },
      { type: 'DECIDE', caseId: 'lumen', decision: 'proceed' },
    ]);
    expect(decisionScore(state)).toBe(0);
    expect(evidenceCoverage(state)).toBe(0);
  });

  it('averages and rounds case points', () => {
    // 100 + 100 + 60 = 260 / 3 = 86.67 -> 87
    const state = play([
      { type: 'DECIDE', caseId: 'invoice', decision: 'verify' },
      { type: 'DECIDE', caseId: 'giftcards', decision: 'report' },
      { type: 'RECORD_CHECK', caseId: 'lumen', evidenceId: 'bookmark' },
      { type: 'DECIDE', caseId: 'lumen', decision: 'proceed' },
    ]);
    expect(decisionScore(state)).toBe(87);
    expect(evidenceCoverage(state)).toBe(Math.round((1 / TOTAL_CHECKS) * 100));
  });

  it('counts only decision-time checks in coverage', () => {
    const state = play([
      { type: 'RECORD_CHECK', caseId: 'invoice', evidenceId: 'sender' },
      { type: 'DECIDE', caseId: 'invoice', decision: 'verify' },
      { type: 'RECORD_CHECK', caseId: 'invoice', evidenceId: 'invoice' }, // after decision
      { type: 'RECORD_CHECK', caseId: 'invoice', evidenceId: 'contact' }, // after decision
    ]);
    expect(evidenceCoverage(state)).toBe(Math.round((1 / TOTAL_CHECKS) * 100));
    expect(state.cases.invoice.checks).toEqual(['sender']);
  });

  it('does not let a missed independent check be added after the decision to lift the score', () => {
    const state = play([
      { type: 'DECIDE', caseId: 'lumen', decision: 'proceed' },
      { type: 'RECORD_CHECK', caseId: 'lumen', evidenceId: 'bookmark' },
    ]);
    expect(pointsForCase(state, 'lumen')).toBe(0);
  });

  it('does not count unresolved cases checks toward coverage', () => {
    const state = play([{ type: 'RECORD_CHECK', caseId: 'giftcards', evidenceId: 'sender' }]);
    expect(evidenceCoverage(state)).toBe(0);
  });
});
