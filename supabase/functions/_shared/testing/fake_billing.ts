// The BillingStore in memory for the Deno tests, with the rules of the SQL functions
// family_billing_state(), grant_free_week(), revoke_free_week(),
// recompute_family_access() and remember_family_trials() (adr 0085).
import {
  FREE_WEEK_DAYS,
  FREE_WEEKS_PER_FAMILY,
  type FamilyBillingFacts,
  MAX_KIDS_PER_FAMILY,
} from '@ig-skool/shared';
import type { BillingStore } from '../billing_ports.ts';
import type { FakeWorld } from './fakes.ts';

const DAY_MS = 24 * 60 * 60 * 1000;
const MEMORY_MS = 365 * DAY_MS;

export interface FakeEntitlement {
  kidId: string;
  kind: 'trial' | 'pro' | 'grant';
  startsAt: string;
  endsAt: string | null;
}

export class FakeBilling implements BillingStore {
  trialsUsed = new Map<string, number>();
  entitlements: FakeEntitlement[] = [];
  /** The live subscription of a family (status active), by parent. */
  subscriptions = new Map<string, { level: number; provider: string; periodEnd: string }>();
  memory = new Map<string, { used: number; expiresAt: string }>();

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
      trials_used: this.trialsUsed.get(parentId) ?? 0,
      subscription: sub
        ? {
            level: sub.level,
            billing_interval: 'month',
            provider: sub.provider,
            status: 'active',
            current_period_end: sub.periodEnd,
            grace_ends_at: null,
            pending_level: null,
            auto_renew: true,
          }
        : null,
      kids: kids.map((k) => {
        const order = ['grant', 'pro', 'trial'];
        const current = this.current(k.id).sort(
          (a, b) => order.indexOf(a.kind) - order.indexOf(b.kind),
        );
        const ends = current.map((e) => e.endsAt);
        return {
          id: k.id,
          first_name: k.display_name,
          created_at: this.now().toISOString(),
          free_until:
            this.entitlements.find((e) => e.kidId === k.id && e.kind === 'trial')?.endsAt ?? null,
          access: current[0]?.kind ?? 'none',
          access_ends_at:
            ends.length === 0 || ends.includes(null) ? null : (ends.sort().at(-1) ?? null),
        };
      }),
    });
  }

  grantFreeWeek(parentId: string, kidId: string, memory: string[]): Promise<string | null> {
    if (this.world.profiles.get(kidId)?.parent_id !== parentId) {
      return Promise.reject(new Error('not a kid of this parent'));
    }
    const now = this.now();
    if (!this.trialsUsed.has(parentId)) {
      const remembered = memory
        .map((h) => this.memory.get(h))
        .filter((m) => m && m.expiresAt > now.toISOString())
        .map((m) => m?.used ?? 0);
      this.trialsUsed.set(parentId, Math.max(0, ...remembered));
    }
    const used = this.trialsUsed.get(parentId) ?? 0;
    const hasTrial = this.entitlements.some((e) => e.kidId === kidId && e.kind === 'trial');
    let until: string | null = null;
    if (used < FREE_WEEKS_PER_FAMILY && !hasTrial) {
      this.trialsUsed.set(parentId, used + 1);
      until = new Date(now.getTime() + FREE_WEEK_DAYS * DAY_MS).toISOString();
      this.entitlements.push({ kidId, kind: 'trial', startsAt: now.toISOString(), endsAt: until });
    }
    return this.recomputeFamily(parentId).then(() => until);
  }

  revokeFreeWeek(parentId: string, kidId: string): Promise<boolean> {
    if (this.world.profiles.get(kidId)?.parent_id !== parentId) {
      return Promise.reject(new Error('not a kid of this parent'));
    }
    const before = this.entitlements.length;
    this.entitlements = this.entitlements.filter((e) => e.kidId !== kidId || e.kind !== 'trial');
    if (this.entitlements.length === before) return Promise.resolve(false);
    this.trialsUsed.set(parentId, Math.max(0, (this.trialsUsed.get(parentId) ?? 0) - 1));
    return Promise.resolve(true);
  }

  /** The family's first `level` kids (creation order) get a `pro` row to the period end. */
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
    const covered = kids.slice(0, sub.level);
    for (const k of covered) {
      this.entitlements.push({ kidId: k.id, kind: 'pro', startsAt: now, endsAt: sub.periodEnd });
    }
    return Promise.resolve(covered.length);
  }

  rememberTrials(parentId: string, memory: string[]): Promise<number> {
    const used = this.trialsUsed.get(parentId) ?? 0;
    if (used === 0) return Promise.resolve(0);
    const expiresAt = new Date(this.now().getTime() + MEMORY_MS).toISOString();
    for (const h of new Set(memory)) {
      this.memory.set(h, { used: Math.max(used, this.memory.get(h)?.used ?? 0), expiresAt });
    }
    return Promise.resolve(new Set(memory).size);
  }
}
