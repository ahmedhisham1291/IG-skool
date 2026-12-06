/** Seconds to wait before another code may be sent, never below zero. */
export function secondsLeft(sentAt: number | null, now: number, cooldownS: number): number {
  if (sentAt === null) return 0;
  return Math.max(0, Math.ceil(cooldownS - (now - sentAt) / 1000));
}

/** Supabase lets a new code go after 60 s; the server limits sends further (3 in 15 minutes). */
export const RESEND_COOLDOWN_S = 60;
