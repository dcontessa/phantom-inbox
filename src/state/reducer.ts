import { CASE_EVIDENCE, CASE_IDS, type CaseId, type Decision, type EvidenceId, type SessionState, STORAGE_VERSION } from './types';

export type Action =
  | { type: 'SELECT_CASE'; caseId: CaseId }
  | { type: 'RECORD_CHECK'; caseId: CaseId; evidenceId: EvidenceId }
  | { type: 'DECIDE'; caseId: CaseId; decision: Decision }
  | { type: 'RESET' };

export function createInitialState(): SessionState {
  return {
    version: STORAGE_VERSION,
    selectedCaseId: 'invoice',
    cases: {
      invoice: { checks: [], decision: null },
      giftcards: { checks: [], decision: null },
      lumen: { checks: [], decision: null },
    },
  };
}

/** Pure reducer. Invalid, duplicate or post-resolution actions return the same state object. */
export function sessionReducer(state: SessionState, action: Action): SessionState {
  switch (action.type) {
    case 'SELECT_CASE': {
      if (state.selectedCaseId === action.caseId) return state;
      return { ...state, selectedCaseId: action.caseId };
    }
    case 'RECORD_CHECK': {
      const progress = state.cases[action.caseId];
      if (progress.decision !== null) return state; // frozen: learning only
      if (!CASE_EVIDENCE[action.caseId].includes(action.evidenceId)) return state;
      if (progress.checks.includes(action.evidenceId)) return state; // each check once
      return {
        ...state,
        cases: { ...state.cases, [action.caseId]: { ...progress, checks: [...progress.checks, action.evidenceId] } },
      };
    }
    case 'DECIDE': {
      const progress = state.cases[action.caseId];
      if (progress.decision !== null) return state; // cannot resolve twice
      return {
        ...state,
        cases: { ...state.cases, [action.caseId]: { checks: [...progress.checks], decision: action.decision } },
      };
    }
    case 'RESET':
      return createInitialState();
  }
}

/** Next unresolved case after `fromId` in inbox order (wrapping), or null when all are resolved. */
export function nextUnresolved(state: SessionState, fromId: CaseId): CaseId | null {
  const start = CASE_IDS.indexOf(fromId);
  for (let step = 1; step <= CASE_IDS.length; step += 1) {
    const id = CASE_IDS[(start + step) % CASE_IDS.length];
    if (id && state.cases[id].decision === null) return id;
  }
  return null;
}
