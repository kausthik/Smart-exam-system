import { useEffect, useRef } from 'react';

/**
 * useAutoSave — calls saveFn every `intervalMs` (default 30s)
 * whenever `data` changes. Skips if paused or data hasn't changed.
 */
export function useAutoSave({ data, saveFn, intervalMs = 30_000, paused = false }) {
  const savedRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (paused) return;

    timerRef.current = setInterval(() => {
      const serialised = JSON.stringify(data);
      if (serialised !== savedRef.current) {
        savedRef.current = serialised;
        saveFn(data);
      }
    }, intervalMs);

    return () => clearInterval(timerRef.current);
  }, [data, saveFn, intervalMs, paused]);
}
