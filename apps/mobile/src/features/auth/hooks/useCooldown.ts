import { useEffect, useState } from 'react';
import { RESEND_COOLDOWN_S, secondsLeft } from '../model/cooldown';

/**
 * Counts down after a code was sent. `start()` when a code goes out; `sentOnArrival` when the
 * screen opens right after one was sent.
 */
export function useCooldown(sentOnArrival = false, cooldownS = RESEND_COOLDOWN_S) {
  const [sentAt, setSentAt] = useState<number | null>(() => (sentOnArrival ? Date.now() : null));
  const [now, setNow] = useState(() => Date.now());
  const left = secondsLeft(sentAt, now, cooldownS);
  useEffect(() => {
    if (left <= 0) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [left]);
  return {
    left,
    start: () => {
      const t = Date.now();
      setSentAt(t);
      setNow(t);
    },
  };
}
