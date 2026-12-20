// Payments (docs/adr/0085): the data billing-state, create-kid, delete-kid and delete-family need.
// `supabase_billing.ts` implements it with the service role; `testing/fake_billing.ts` in memory.
import type { FamilyBillingFacts } from '@ig-skool/shared';

export interface BillingStore {
  /** family_billing_state(): null when the id is not a parent's. */
  familyFacts(parentId: string): Promise<FamilyBillingFacts | null>;
  /**
   * grant_free_week(): the kid's free week while the family has one left; the end of the week,
   * or null when none is left. `memory` are the parent's keyed hashes (trial_memory.ts). It ends
   * by recomputing the family's paid places, so a new kid of a paying family is covered at once.
   */
  grantFreeWeek(parentId: string, kidId: string, memory: string[]): Promise<string | null>;
  /**
   * revoke_free_week(): create-kid, before it deletes a kid it could not finish, gives the kid's
   * free week back (its trial row, then one of trials_used); false when the kid had none.
   */
  revokeFreeWeek(parentId: string, kidId: string): Promise<boolean>;
  /**
   * recompute_family_access(): rebuilds the family's paid places from its subscription and its
   * kids in creation order (delete-kid, after the kid is gone); the number of kids covered.
   */
  recomputeFamily(parentId: string): Promise<number>;
  /** remember_family_trials(): keeps the family's free weeks used under its hashes. */
  rememberTrials(parentId: string, memory: string[]): Promise<number>;
}
