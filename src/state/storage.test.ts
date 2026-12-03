import { afterEach, describe, expect, it, vi } from 'vitest';
import { createInitialState, sessionReducer } from './reducer';
import { pointsForCase } from './scoring';
import { clearSession, loadSession, parseSession, saveSession, STORAGE_KEY } from './storage';

function progressed() {
  let state = createInitialState();
  state = sessionReducer(state, { type: 'RECORD_CHECK', caseId: 'invoice', evidenceId: 'contact' });
  state = sessionReducer(state, { type: 'DECIDE', caseId: 'invoice', decision: 'report' });
  return sessionReducer(state, { type: 'SELECT_CASE', caseId: 'lumen' });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('persistence round trip', () => {
  it('saves and loads the same state', () => {
    const state = progressed();
    expect(saveSession(state)).toBe(true);
    expect(loadSession()).toEqual(state);
  });

  it('clears stored progress', () => {
    saveSession(progressed());
    clearSession();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(loadSession()).toEqual(createInitialState());
  });
});

describe('parseSession rejects untrusted data', () => {
  const good = () => JSON.parse(JSON.stringify(progressed()));

  it.each([
    ['null', null],
    ['empty string', ''],
    ['malformed JSON', '{not json'],
    ['array', '[]'],
    ['number', '42'],
  ])('rejects %s', (_label, raw) => {
    expect(parseSession(raw)).toBeNull();
  });

  it('rejects an outdated or unknown version', () => {
    expect(parseSession(JSON.stringify({ ...good(), version: 0 }))).toBeNull();
    expect(parseSession(JSON.stringify({ ...good(), version: 2 }))).toBeNull();
    const { version: _version, ...noVersion } = good();
    expect(parseSession(JSON.stringify(noVersion))).toBeNull();
  });

  it('rejects an unknown selected case', () => {
    expect(parseSession(JSON.stringify({ ...good(), selectedCaseId: 'phish' }))).toBeNull();
  });

  it('rejects an unknown or foreign evidence id', () => {
    const data = good();
    data.cases.invoice.checks = ['sender', 'telepathy'];
    expect(parseSession(JSON.stringify(data))).toBeNull();
    const foreign = good();
    foreign.cases.invoice.checks = ['bookmark']; // belongs to the Lumen case
    expect(parseSession(JSON.stringify(foreign))).toBeNull();
  });

  it('rejects an invalid decision or wrong types', () => {
    const data = good();
    data.cases.giftcards.decision = 'panic';
    expect(parseSession(JSON.stringify(data))).toBeNull();
    const types = good();
    types.cases.lumen.checks = 'bookmark';
    expect(parseSession(JSON.stringify(types))).toBeNull();
    const missing = good();
    delete missing.cases.lumen;
    expect(parseSession(JSON.stringify(missing))).toBeNull();
  });

  it('de-duplicates repeated stored checks', () => {
    const data = good();
    data.cases.giftcards.checks = ['sender', 'sender', 'contact'];
    expect(parseSession(JSON.stringify(data))?.cases.giftcards.checks).toEqual(['sender', 'contact']);
  });

  it('ignores stored score totals and derives points from decision plus checks', () => {
    const data = good();
    data.score = 100;
    data.decisionScore = 100;
    data.cases.invoice.points = 100;
    data.cases.invoice.score = 100;
    const parsed = parseSession(JSON.stringify(data));
    expect(parsed).not.toBeNull();
    expect(parsed).not.toHaveProperty('score');
    expect(parsed?.cases.invoice).toEqual({ checks: ['contact'], decision: 'report' });
    expect(pointsForCase(parsed!, 'invoice')).toBe(80);
  });
});

describe('storage failures never stop play', () => {
  it('falls back to a fresh state on corrupt stored data', () => {
    window.localStorage.setItem(STORAGE_KEY, '{oops');
    expect(loadSession()).toEqual(createInitialState());
  });

  it('falls back when reading throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(loadSession()).toEqual(createInitialState());
  });

  it('reports a failed write without throwing (quota exceeded)', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    expect(saveSession(progressed())).toBe(false);
  });

  it('survives localStorage itself being inaccessible', () => {
    const spy = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    expect(loadSession()).toEqual(createInitialState());
    expect(saveSession(progressed())).toBe(false);
    expect(clearSession()).toBe(false);
    spy.mockRestore();
  });
});
