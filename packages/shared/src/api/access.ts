// What the apps show as open or locked, in one place (W37). The server decides access with
// can_access_lesson(); this only mirrors it for display. Today a lesson is open while
// app_settings.free_period is true (plans are unused). When plans arrive, the facts gain the
// kid's entitlements and canOpenLesson answers per lesson, and its callers stay as they are.

export interface AccessFacts {
  /** app_settings.free_period: every published lesson is open while true. */
  freePeriod: boolean;
}

/** The facts from the public `free_period` value; anything but true reads as locked. */
export function accessFactsFrom(freePeriodValue: unknown): AccessFacts {
  return { freePeriod: freePeriodValue === true };
}

/** Whether a lesson shows as open. Every lesson gets the same answer until plans are used. */
export function canOpenLesson(facts: AccessFacts): boolean {
  return facts.freePeriod;
}
