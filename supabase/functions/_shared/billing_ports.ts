// Payments (docs/adr/0085, 0127): the data billing-state, create-kid and delete-kid need.
// `supabase_billing.ts` implements it with the service role; `testing/fake_billing.ts` in memory.
import type { FamilyBillingFacts } from '@ig-skool/shared';

export interface GrantChange {
  adminId: string;
  kidId: string;
  on: boolean;
  endsAt: string | null;
  reason: string;
}

export interface BillingStore {
  /** family_billing_state(): null when the id is not a parent's. */
  familyFacts(parentId: string): Promise<FamilyBillingFacts | null>;
  /**
   * recompute_family_access(): rebuilds the family's paid places from its subscription and its
   * kids (create-kid once the kid is made, delete-kid after it is gone); the number covered.
   */
  recomputeFamily(parentId: string): Promise<number>;
  /**
   * set_kid_grant(): replaces or removes the kid's admin grant and writes the audit entry, in one
   * transaction. False when there was none to remove.
   */
  setGrant(change: GrantChange): Promise<boolean>;
}
