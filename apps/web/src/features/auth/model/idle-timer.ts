// The browser side of idle sign-out, as pure functions the hook and its tests share.

export type IdlePhase = 'active' | 'warning' | 'expired';

export function idlePhase(
  lastActivity: number,
  now: number,
  timeoutMs: number,
  warningMs: number,
): { phase: IdlePhase; remainingMs: number } {
  const remainingMs = Math.max(0, lastActivity + timeoutMs - now);
  if (remainingMs === 0) return { phase: 'expired', remainingMs };
  if (remainingMs <= warningMs) return { phase: 'warning', remainingMs };
  return { phase: 'active', remainingMs };
}

/** "1:05" for 65 seconds; rounds up so the count never shows 0:00 early. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
