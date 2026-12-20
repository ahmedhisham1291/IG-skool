// The real BillingStore (adr 0085): the SQL functions of the free week, with the service role.
import type { SupabaseClient } from '@supabase/supabase-js';
import { type FamilyBillingFacts, familyBillingFacts } from '@ig-skool/shared';
import type { BillingStore } from './billing_ports.ts';
import { check } from './supabase_ports.ts';

export class SupabaseBillingStore implements BillingStore {
  constructor(private readonly db: SupabaseClient) {}

  async familyFacts(parentId: string): Promise<FamilyBillingFacts | null> {
    const res = await this.db.rpc('family_billing_state', { p_parent: parentId });
    const data: unknown = check(res, 'family_billing_state');
    return data === null ? null : familyBillingFacts.parse(data);
  }

  async grantFreeWeek(parentId: string, kidId: string, memory: string[]): Promise<string | null> {
    const res = await this.db.rpc('grant_free_week', {
      p_parent: parentId,
      p_kid: kidId,
      p_memory: memory,
    });
    const until: unknown = check(res, 'grant_free_week');
    return typeof until === 'string' ? until : null;
  }

  async revokeFreeWeek(parentId: string, kidId: string): Promise<boolean> {
    const res = await this.db.rpc('revoke_free_week', { p_parent: parentId, p_kid: kidId });
    return check(res, 'revoke_free_week') === true;
  }

  async recomputeFamily(parentId: string): Promise<number> {
    const res = await this.db.rpc('recompute_family_access', { parent: parentId });
    return Number(check(res, 'recompute_family_access') ?? 0);
  }

  async rememberTrials(parentId: string, memory: string[]): Promise<number> {
    const res = await this.db.rpc('remember_family_trials', {
      p_parent: parentId,
      p_memory: memory,
    });
    return Number(check(res, 'remember_family_trials') ?? 0);
  }
}
