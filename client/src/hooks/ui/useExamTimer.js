import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useExamTimer — drives the countdown clock.
 * @param {number}   durationMinutes  - total allowed time
 * @param {number}   startedAt        - epoch ms when exam started
 * @param {Function} onExpire         - called when time hits 0
 * @param {boolean}  paused           - pause the tick (e.g., on submit dialog)
 */
export function useExamTimer({ durationMinutes, startedAt, onExpire, paused = false }) {
  const totalSeconds = durationMinutes * 60;

  const calcRemaining = useCallback(() => {
    if (!startedAt) return totalSeconds;
    const elapsed = Math.floor((Date.now() - startedAt) / 1000);
    return Math.max(0, totalSeconds - elapsed);
  }, [startedAt, totalSeconds]);

  const [secondsLeft, setSecondsLeft] = useState(calcRemaining);
  const expiredRef = useRef(false);

  useEffect(() => {
    // Resync on mount in case of page refresh
    setSecondsLeft(calcRemaining());
    expiredRef.current = false;
  }, [startedAt, calcRemaining]);

  useEffect(() => {
    if (paused) return;

    const tick = setInterval(() => {
      const remaining = calcRemaining();
      setSecondsLeft(remaining);

      if (remaining === 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpire?.();
      }
    }, 1000);

    return () => clearInterval(tick);
  }, [paused, calcRemaining, onExpire]);

  const hours   = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const formatted = hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const pct       = totalSeconds > 0 ? (secondsLeft / totalSeconds) * 100 : 0;
  const isWarning = secondsLeft <= 300 && secondsLeft > 60;  // last 5 min
  const isDanger  = secondsLeft <= 60;                        // last 1 min

  return { secondsLeft, formatted, pct, isWarning, isDanger };
}
