// The BillingStore in memory for the Deno tests, with the rules of the SQL functions
// family_billing_state() and recompute_family_access() (adr 0085).
import { type FamilyBillingFacts, MAX_KIDS_PER_FAMILY } from '@ig-skool/shared';
import type { BillingStore, GrantChange } from '../billing_ports.ts';
import type { FakeWorld } from './fakes.ts';

export interface FakeEntitlement {
  kidId: string;
  kind: 'trial' | 'pro' | 'grant';
  startsAt: string;
  endsAt: string | null;
}

export class FakeBilling implements BillingStore {
  entitlements: FakeEntitlement[] = [];
  /** The live subscription of a family (status active), by parent. */
  subscriptions = new Map<string, { level: number; provider: string; periodEnd: string }>();

  constructor(private readonly world: FakeWorld) {}

  private now(): Date {
    return new Date(this.world.clock);
  }

  private current(kidId: string): FakeEntitlement[] {
    const now = this.now().toISOString();
    return this.entitlements.filter(
      (e) => e.kidId === kidId && e.startsAt <= now && (e.endsAt === null || e.endsAt > now),
    );
  }

  familyFacts(parentId: string): Promise<FamilyBillingFacts | null> {
    if (this.world.profiles.get(parentId)?.role !== 'parent') return Promise.resolve(null);
    const kids = [...this.world.profiles.values()].filter(
      (p) => p.role === 'kid' && p.parent_id === parentId,
    );
    const sub = this.subscriptions.get(parentId);
    const max = this.world.settings.get('family.max_kids');
    return Promise.resolve({
      free_period: this.world.settings.get('free_period') === true,
      max_kids: typeof max === 'number' ? max : MAX_KIDS_PER_FAMILY,
      moves_left: 2,
      subscription: sub
        ? {
            level: sub.level,
            billing_interval: 'month',
            provider: sub.provider,
            status: 'active',
            current_period_end: sub.periodEnd,
            grace_ends_at: null,
            pending_level: null,
            pending_interval: null,
            pending_kid_ids: null,
            auto_renew: true,
          }
        : this.world.webSubscription(parentId),
      kids: kids.map((k) => {
        const order = ['grant', 'pro', 'trial'];
        const current = this.current(k.id).sort(
          (a, b) => order.indexOf(a.kind) - order.indexOf(b.kind),
        );
        const ends = current.map((e) => e.endsAt);
        return {
          id: k.id,
          first_name: k.display_name,
          seat: this.world.proSeats.includes(k.id),
          created_at: this.now().toISOString(),
          access: current[0]?.kind ?? 'none',
          access_ends_at:
            ends.length === 0 || ends.includes(null) ? null : (ends.sort().at(-1) ?? null),
        };
      }),
    });
  }

  /** The family's first `level` seats, the longest-held first, get a `pro` row to the period end. */
  recomputeFamily(parentId: string): Promise<number> {
    if (this.world.profiles.get(parentId)?.role !== 'parent') {
      return Promise.reject(new Error('not a parent'));
    }
    const kids = [...this.world.profiles.values()].filter(
      (p) => p.role === 'kid' && p.parent_id === parentId,
    );
    const family = new Set(kids.map((k) => k.id));
    this.entitlements = this.entitlements.filter(
      (e) => e.kind !== 'pro' || (!family.has(e.kidId) && this.world.profiles.has(e.kidId)),
    );
    const now = this.now().toISOString();
    const sub = this.subscriptions.get(parentId);
    if (!sub || sub.periodEnd <= now) return Promise.resolve(0);
    const covered = this.world.proSeats.filter((id) => family.has(id)).slice(0, sub.level);
    for (const kidId of covered) {
      this.entitlements.push({ kidId, kind: 'pro', startsAt: now, endsAt: sub.periodEnd });
    }
    return Promise.resolve(covered.length);
  }

  setGrant(change: GrantChange): Promise<boolean> {
    const { kidId, adminId, on, endsAt, reason } = change;
    const before = this.entitlements.length;
    this.entitlements = this.entitlements.filter((e) => e.kidId !== kidId || e.kind !== 'grant');
    if (!on && this.entitlements.length === before) return Promise.resolve(false);
    if (on) {
      this.entitlements.push({ kidId, kind: 'grant', startsAt: this.now().toISOString(), endsAt });
    }
    this.world.auditLog.push({
      actor_id: adminId,
      action: on ? 'kid.grant_pro' : 'kid.remove_pro',
      entity: 'profiles',
      entity_id: kidId,
      data: { reason },
    });
    return Promise.resolve(true);
  }
}
