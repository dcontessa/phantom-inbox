import { createInitialState } from './reducer';
import {
  CASE_EVIDENCE,
  CASE_IDS,
  isCaseId,
  isDecision,
  isEvidenceId,
  STORAGE_VERSION,
  type CaseProgress,
  type CaseId,
  type SessionState,
} from './types';

export const STORAGE_KEY = 'phantom-inbox-session';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseProgress(caseId: CaseId, value: unknown): CaseProgress | null {
  if (!isRecord(value)) return null;
  const { checks, decision } = value;
  if (!Array.isArray(checks)) return null;
  const allowed = CASE_EVIDENCE[caseId] as readonly string[];
  const unique: CaseProgress['checks'] = [];
  for (const item of checks) {
    if (!isEvidenceId(item) || !allowed.includes(item)) return null;
    if (!unique.includes(item)) unique.push(item);
  }
  if (decision !== null && !isDecision(decision)) return null;
  return { checks: unique, decision: decision ?? null };
}

/**
 * Validate raw stored text. Returns null for anything untrusted: bad JSON, wrong version,
 * unknown ids, wrong types. Any stored score totals are ignored; scores are derived.
 */
export function parseSession(raw: string | null | undefined): SessionState | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.version !== STORAGE_VERSION) return null;
  if (!isCaseId(data.selectedCaseId)) return null;
  if (!isRecord(data.cases)) return null;
  const cases = {} as SessionState['cases'];
  for (const id of CASE_IDS) {
    const progress = parseProgress(id, data.cases[id]);
    if (!progress) return null;
    cases[id] = progress;
  }
  return { version: STORAGE_VERSION, selectedCaseId: data.selectedCaseId, cases };
}

function getStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null; // blocked access can throw on property read
  }
}

/** Load validated progress, or a fresh state. Never throws. */
export function loadSession(): SessionState {
  try {
    return parseSession(getStorage()?.getItem(STORAGE_KEY)) ?? createInitialState();
  } catch {
    return createInitialState();
  }
}

/** Best-effort save. Returns false on any failure; callers must not depend on it. */
export function saveSession(state: SessionState): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearSession(): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
