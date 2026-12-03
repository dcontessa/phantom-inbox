import { useEffect, useReducer, type Dispatch } from 'react';
import { sessionReducer, type Action } from '../state/reducer';
import { loadSession, saveSession } from '../state/storage';
import type { SessionState } from '../state/types';

/** Session state with validated load and best-effort save. A failed write never affects the UI. */
export function useSession(): [SessionState, Dispatch<Action>] {
  const [state, dispatch] = useReducer(sessionReducer, undefined, loadSession);
  useEffect(() => {
    saveSession(state);
  }, [state]);
  return [state, dispatch];
}
