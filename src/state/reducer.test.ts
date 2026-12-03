import { describe, expect, it } from 'vitest';
import { createInitialState, nextUnresolved, sessionReducer } from './reducer';
import { pointsForCase } from './scoring';

describe('sessionReducer', () => {
  it('records each unique check once', () => {
    let state = createInitialState();
    state = sessionReducer(state, { type: 'RECORD_CHECK', caseId: 'invoice', evidenceId: 'sender' });
    const again = sessionReducer(state, { type: 'RECORD_CHECK', caseId: 'invoice', evidenceId: 'sender' });
    expect(again).toBe(state);
    expect(state.cases.invoice.checks).toEqual(['sender']);
  });

  it('ignores evidence that does not belong to the case', () => {
    const state = createInitialState();
    const next = sessionReducer(state, { type: 'RECORD_CHECK', caseId: 'invoice', evidenceId: 'bookmark' });
    expect(next).toBe(state);
  });

  it('resolves a case once and ignores a second decision', () => {
    let state = createInitialState();
    state = sessionReducer(state, { type: 'DECIDE', caseId: 'giftcards', decision: 'report' });
    const second = sessionReducer(state, { type: 'DECIDE', caseId: 'giftcards', decision: 'proceed' });
    expect(second).toBe(state);
    expect(state.cases.giftcards.decision).toBe('report');
    expect(pointsForCase(second, 'giftcards')).toBe(100);
  });

  it('freezes checks once a decision exists', () => {
    let state = createInitialState();
    state = sessionReducer(state, { type: 'RECORD_CHECK', caseId: 'lumen', evidenceId: 'sender' });
    state = sessionReducer(state, { type: 'DECIDE', caseId: 'lumen', decision: 'verify' });
    const after = sessionReducer(state, { type: 'RECORD_CHECK', caseId: 'lumen', evidenceId: 'bookmark' });
    expect(after).toBe(state);
    expect(pointsForCase(after, 'lumen')).toBe(80);
  });

  it('selects cases without touching progress', () => {
    const state = sessionReducer(createInitialState(), { type: 'SELECT_CASE', caseId: 'lumen' });
    expect(state.selectedCaseId).toBe('lumen');
    expect(state.cases).toEqual(createInitialState().cases);
  });

  it('resets everything', () => {
    let state = createInitialState();
    state = sessionReducer(state, { type: 'RECORD_CHECK', caseId: 'invoice', evidenceId: 'contact' });
    state = sessionReducer(state, { type: 'DECIDE', caseId: 'invoice', decision: 'verify' });
    state = sessionReducer(state, { type: 'SELECT_CASE', caseId: 'lumen' });
    expect(sessionReducer(state, { type: 'RESET' })).toEqual(createInitialState());
  });

  it('finds the next unresolved case, wrapping, and null when done', () => {
    let state = createInitialState();
    expect(nextUnresolved(state, 'invoice')).toBe('giftcards');
    state = sessionReducer(state, { type: 'DECIDE', caseId: 'giftcards', decision: 'report' });
    expect(nextUnresolved(state, 'invoice')).toBe('lumen');
    state = sessionReducer(state, { type: 'DECIDE', caseId: 'lumen', decision: 'verify' });
    expect(nextUnresolved(state, 'lumen')).toBe('invoice');
    state = sessionReducer(state, { type: 'DECIDE', caseId: 'invoice', decision: 'verify' });
    expect(nextUnresolved(state, 'invoice')).toBeNull();
  });
});
