export const CASE_IDS = ['invoice', 'giftcards', 'lumen'] as const;
export type CaseId = (typeof CASE_IDS)[number];

export const EVIDENCE_IDS = ['sender', 'invoice', 'history', 'link', 'contact', 'bookmark'] as const;
export type EvidenceId = (typeof EVIDENCE_IDS)[number];

export const DECISIONS = ['verify', 'report', 'proceed'] as const;
export type Decision = (typeof DECISIONS)[number];

export const DECISION_LABELS: Record<Decision, string> = {
  verify: 'Verify independently',
  report: 'Report as suspicious',
  proceed: 'Proceed with request',
};

/** The three evidence checks available for each case, in desk order. */
export const CASE_EVIDENCE: Record<CaseId, readonly [EvidenceId, EvidenceId, EvidenceId]> = {
  invoice: ['sender', 'invoice', 'contact'],
  giftcards: ['sender', 'history', 'contact'],
  lumen: ['sender', 'link', 'bookmark'],
};

export interface CaseProgress {
  /** Unique checks, in the order they were first opened. Frozen once a decision exists. */
  checks: EvidenceId[];
  decision: Decision | null;
}

export interface SessionState {
  version: 1;
  selectedCaseId: CaseId;
  cases: Record<CaseId, CaseProgress>;
}

export const STORAGE_VERSION = 1 as const;

export function isCaseId(value: unknown): value is CaseId {
  return typeof value === 'string' && (CASE_IDS as readonly string[]).includes(value);
}

export function isDecision(value: unknown): value is Decision {
  return typeof value === 'string' && (DECISIONS as readonly string[]).includes(value);
}

export function isEvidenceId(value: unknown): value is EvidenceId {
  return typeof value === 'string' && (EVIDENCE_IDS as readonly string[]).includes(value);
}
