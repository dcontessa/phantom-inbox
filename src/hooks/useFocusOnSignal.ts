import { useEffect, type RefObject } from 'react';

/**
 * Move focus to an element when `signal` changes to a positive number. The signal is 0 on
 * load, so nothing steals focus until the player has acted. On phones the element is also
 * scrolled into view, because the panels are stacked.
 */
export function useFocusOnSignal(ref: RefObject<HTMLElement | null>, signal: number, key: string): void {
  useEffect(() => {
    if (signal <= 0) return;
    const el = ref.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const phone = typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 767px)').matches;
    if (phone) el.scrollIntoView?.({ block: 'start' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signal, key]);
}
