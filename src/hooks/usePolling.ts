import { useEffect, useRef } from 'react';
import { POLL_INTERVAL_MS } from '../utils/constants';

/**
 * Invokes an async polling callback on a fixed interval while `enabled` is true.
 */
export function usePolling(
  callback: () => Promise<void> | void,
  enabled: boolean,
  intervalMs = POLL_INTERVAL_MS,
): void {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    const timer = window.setInterval(async () => {
      if (!cancelled) {
        await savedCallback.current();
      }
    }, intervalMs);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [enabled, intervalMs]);
}
