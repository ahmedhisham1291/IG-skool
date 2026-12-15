// What the apps show as open or locked, in one place (W37). The server decides access with
// can_access_lesson(); this only mirrors it for display. While app_settings.free_period is true
// every lesson is open. With it false (payments, docs/adr/0085), a kid's lessons are open while
// billing-state answers `open` for the kid; otherwise the kid sees "ask your parent".
import type { KidBillingState } from './billing.ts';

export interface AccessFacts {
  /** app_settings.free_period: every published lesson is open while true. */
  freePeriod: boolean;
  /** The kid's own access from billing-state; 'none' when unknown or ended. */
  kidAccess: 'open' | 'none';
  /** When the kid's access ends, if it ends. */
  accessEndsAt: string | null;
}

/**
 * The facts from the public `free_period` value (anything but true reads as off) and, when the
 * free period is off, the kid's billing-state answer.
 */
export function accessFactsFrom(
  freePeriodValue: unknown,
  kid?: KidBillingState | null,
): AccessFacts {
  const open = kid?.access === 'open';
  return {
    freePeriod: freePeriodValue === true,
    kidAccess: open ? 'open' : 'none',
    accessEndsAt: open ? (kid?.ends_at ?? null) : null,
  };
}

/** Whether a lesson shows as open. Every lesson of the kid gets the same answer. */
export function canOpenLesson(facts: AccessFacts): boolean {
  return facts.freePeriod || facts.kidAccess === 'open';
}
