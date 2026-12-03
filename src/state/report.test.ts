import { describe, expect, it } from 'vitest';
import { createInitialState, sessionReducer, type Action } from './reducer';
import { buildReport } from './report';

const DATE = new Date('2026-12-02T10:00:00Z');

describe('buildReport', () => {
  const actions: Action[] = [
    { type: 'RECORD_CHECK', caseId: 'invoice', evidenceId: 'sender' },
    { type: 'RECORD_CHECK', caseId: 'invoice', evidenceId: 'contact' },
    { type: 'DECIDE', caseId: 'invoice', decision: 'verify' },
    { type: 'DECIDE', caseId: 'giftcards', decision: 'proceed' },
    { type: 'RECORD_CHECK', caseId: 'lumen', evidenceId: 'bookmark' },
    { type: 'DECIDE', caseId: 'lumen', decision: 'proceed' },
  ];
  const state = actions.reduce(sessionReducer, createInitialState());
  const text = buildReport(state, DATE);

  it('includes scores, decisions and the date', () => {
    expect(text).toContain('Date: 2026-12-02');
    expect(text).toContain('Decision score: 53 / 100'); // (100 + 0 + 60) / 3
    expect(text).toContain('Evidence coverage: 33% (3 of 9 checks');
    expect(text).toContain('Your decision: Verify independently (100 / 100)');
    expect(text).toContain('Your decision: Proceed with request (0 / 100)');
    expect(text).toContain('Your decision: Proceed with request (60 / 100)');
  });

  it('lists missed checks and the checklist', () => {
    expect(text).toContain('Checks missed: Compare invoice');
    expect(text).toContain('PRACTICAL CHECKLIST');
  });

  it('states that the checks were simulated and is deterministic', () => {
    expect(text).toContain('simulated');
    expect(buildReport(state, DATE)).toBe(text);
  });

  it('handles unresolved cases', () => {
    expect(buildReport(createInitialState(), DATE)).toContain('Not resolved.');
  });
});
