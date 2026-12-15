// Payments (docs/adr/0083): the data billing-state, create-kid and delete-family need.
// `supabase_billing.ts` implements it with the service role; `testing/fake_billing.ts` in memory.
import type { FamilyBillingFacts } from '@ig-skool/shared';

export interface BillingStore {
  /** family_billing_state(): null when the id is not a parent's. */
  familyFacts(parentId: string): Promise<FamilyBillingFacts | null>;
  /**
   * grant_free_week(): the kid's free week while the family has one left; the end of the week,
   * or null when none is left. `memory` are the parent's keyed hashes (trial_memory.ts).
   */
  grantFreeWeek(parentId: string, kidId: string, memory: string[]): Promise<string | null>;
  /** remember_family_trials(): keeps the family's free weeks used under its hashes. */
  rememberTrials(parentId: string, memory: string[]): Promise<number>;
}
