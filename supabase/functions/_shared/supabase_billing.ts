// The real BillingStore (adr 0085): the family's billing functions in SQL, with the service role.
import type { SupabaseClient } from '@supabase/supabase-js';
import { type FamilyBillingFacts, familyBillingFacts } from '@ig-skool/shared';
import type { BillingStore, GrantChange } from './billing_ports.ts';
import { check } from './supabase_ports.ts';

export class SupabaseBillingStore implements BillingStore {
  constructor(private readonly db: SupabaseClient) {}

  async familyFacts(parentId: string): Promise<FamilyBillingFacts | null> {
    const res = await this.db.rpc('family_billing_state', { p_parent: parentId });
    const data: unknown = check(res, 'family_billing_state');
    return data === null ? null : familyBillingFacts.parse(data);
  }

  async recomputeFamily(parentId: string): Promise<number> {
    const res = await this.db.rpc('recompute_family_access', { parent: parentId });
    return Number(check(res, 'recompute_family_access') ?? 0);
  }

  async setGrant(change: GrantChange): Promise<boolean> {
    const res = await this.db.rpc('set_kid_grant', {
      p_admin: change.adminId,
      p_kid: change.kidId,
      p_on: change.on,
      p_ends_at: change.endsAt,
      p_reason: change.reason,
    });
    return check(res, 'set_kid_grant') === true;
  }
}
