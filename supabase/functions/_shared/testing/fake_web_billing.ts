// The WebBillingStore in memory for the Deno tests, with the main rules of web_billing_apply() and
// web_billing_schedule() in SQL (the pgTAP tests prove the full set, such as a refund seen
// before its payment). The twenty Pro plans are inactive, as
// in the database, until a test puts them on sale.
import type { WebPaymentFacts } from '@ig-skool/shared';
import type {
  ApplyResult,
  IntentRow,
  NewIntent,
  PlanRow,
  SubscriptionRow,
  WebBillingStore,
} from '../web_billing_ports.ts';
import type { PaymentEnvironment, ProviderTransaction, WebProviderId } from '../web_payment.ts';
import type { FakeWorld } from './fakes.ts';

const LIVE = ['active', 'in_grace', 'billing_retry'];

interface FakePayment extends WebPaymentFacts {
  subscriptionId: string | null;
}

function planId(level: number, interval: 'month' | 'year'): string {
  return `20000000-0000-4000-8000-00000000${interval === 'month' ? '01' : '02'}${String(level).padStart(2, '0')}`;
}

function addPeriod(at: string, interval: 'month' | 'year'): string {
  const d = new Date(at);
  if (interval === 'year') d.setUTCFullYear(d.getUTCFullYear() + 1);
  else d.setUTCMonth(d.getUTCMonth() + 1);
  return d.toISOString();
}

export class FakeWebBilling implements WebBillingStore {
  plans: PlanRow[] = Array.from({ length: 10 }, (_, i) => i + 1).flatMap((level) =>
    (['month', 'year'] as const).map((interval) => ({
      id: planId(level, interval),
      code: `pro${level}.${interval === 'month' ? 'monthly' : 'yearly'}`,
      level,
      billing_interval: interval,
      price_cents: level * (interval === 'month' ? 50000 : 500000),
      currency: 'EGP',
      active: false,
      provider: 'any',
    })),
  );
  intents = new Map<string, IntentRow>();
  subs: (SubscriptionRow & { created: number; pending_kid_ids?: string[] | null })[] = [];
  payments_: FakePayment[] = [];
  events = new Set<string>();
  applied: { eventId: string; result: ApplyResult }[] = [];
  private seq = 0;

  /** Set to make the next moves too many, as set_pro_seats() counts them. */
  movesUsed = false;

  constructor(private readonly world: FakeWorld) {
    world.webSubscription = (parentId) => {
      const sub = this.subs.find((s) => s.parent_id === parentId && LIVE.includes(s.status));
      const plan = this.plans.find((p) => p.id === sub?.plan_id);
      const pending = this.plans.find((p) => p.id === sub?.pending_plan_id);
      if (!sub || !plan?.level) return null;
      return {
        level: plan.level,
        billing_interval: plan.billing_interval,
        provider: sub.provider,
        status: sub.status,
        current_period_end: sub.current_period_end,
        grace_ends_at: null,
        pending_level: pending?.level ?? null,
        pending_interval: pending?.billing_interval ?? null,
        pending_kid_ids: sub.pending_kid_ids ?? null,
        auto_renew: sub.auto_renew,
      };
    };
  }

  /** write_pro_seats(): the kids' seats, the held ones first. */
  private seat(parentId: string, kidIds: string[], keep: boolean): void {
    const own = (id: string) => this.world.profiles.get(id)?.parent_id === parentId;
    const held = this.world.proSeats.filter((id) => !own(id) || keep || kidIds.includes(id));
    const added = kidIds.filter((id) => own(id) && !held.includes(id));
    this.world.proSeats = [...held, ...added];
  }

  private id(): string {
    this.seq += 1;
    return `30000000-0000-4000-8000-${String(this.seq).padStart(12, '0')}`;
  }

  /** Puts the plans on sale, as the switch (P9) will. */
  activatePlans(): void {
    for (const p of this.plans) p.active = true;
  }

  plan(by: { code: string } | { id: string }): Promise<PlanRow | null> {
    const found = this.plans.find((p) => ('code' in by ? p.code === by.code : p.id === by.id));
    return Promise.resolve(found ? { ...found } : null);
  }

  createIntent(intent: NewIntent): Promise<IntentRow> {
    const row: IntentRow = {
      id: this.id(),
      used_at: null,
      kind: 'new',
      subscription_id: null,
      ...intent,
    };
    this.intents.set(row.id, row);
    return Promise.resolve({ ...row });
  }

  openUpgrade(upgrade: NewIntent & { subscription_id: string }): Promise<{ id: string } | null> {
    const now = this.world.clock.toISOString();
    const open = [...this.intents.values()].some(
      (i) =>
        i.subscription_id === upgrade.subscription_id && i.used_at === null && i.expires_at > now,
    );
    const sub = this.subs.find((s) => s.id === upgrade.subscription_id);
    if (open || sub?.status !== 'active') return Promise.resolve(null);
    const row: IntentRow = { id: this.id(), used_at: null, kind: 'upgrade', ...upgrade };
    this.intents.set(row.id, row);
    return Promise.resolve({ id: row.id });
  }

  closeIntent(id: string): Promise<void> {
    const row = this.intents.get(id);
    if (row) row.expires_at = this.world.clock.toISOString();
    return Promise.resolve();
  }

  intent(id: string): Promise<IntentRow | null> {
    const row = this.intents.get(id);
    return Promise.resolve(row ? { ...row } : null);
  }

  coveringSubscription(parentId: string): Promise<SubscriptionRow | null> {
    const now = this.world.clock.toISOString();
    const found = this.subs
      .filter(
        (s) =>
          s.parent_id === parentId &&
          (LIVE.includes(s.status) ||
            (s.status === 'cancelled' && (s.current_period_end ?? '') > now)),
      )
      .sort((a, b) => b.created - a.created)[0];
    return Promise.resolve(found ? { ...found } : null);
  }

  payments(subscriptionId: string): Promise<WebPaymentFacts[]> {
    return Promise.resolve(
      this.payments_
        .filter((p) => p.subscriptionId === subscriptionId)
        .map(({ subscriptionId: _s, ...p }) => ({ ...p })),
    );
  }

  apply(
    provider: WebProviderId,
    eventId: string,
    environment: PaymentEnvironment,
    txn: ProviderTransaction,
  ): Promise<ApplyResult> {
    const key = `${provider}|${eventId}`;
    if (this.events.has(key)) return Promise.resolve('duplicate');
    this.events.add(key);
    const result = this.decide(provider, environment, txn);
    this.applied.push({ eventId, result });
    return Promise.resolve(result);
  }

  private decide(
    provider: WebProviderId,
    environment: PaymentEnvironment,
    txn: ProviderTransaction,
  ): ApplyResult {
    const intent = txn.merchant_ref ? this.intents.get(txn.merchant_ref) : undefined;
    const bySub = this.subs.find(
      (s) => s.provider === provider && s.provider_ref === txn.subscription_ref,
    );
    if (txn.merchant_ref ? !intent || intent.provider !== provider : !bySub) return 'unknown';
    if (txn.environment !== environment) return 'ignored';
    const paid = this.payments_.find((p) => p.ref === txn.ref);
    if (txn.status === 'refunded') {
      if (paid?.refunded_at) return 'duplicate';
      if (!paid) return 'ignored';
      paid.refunded_at = txn.occurred_at;
      const sub = this.subs.find((s) => s.id === paid.subscriptionId);
      if (sub) Object.assign(sub, { status: 'refunded', auto_renew: false, pending_plan_id: null });
      return 'applied';
    }
    if (txn.status === 'failed') {
      if (intent || !bySub || !LIVE.includes(bySub.status)) return 'ignored';
      bySub.status = 'in_grace';
      return 'applied';
    }
    if (paid) return 'duplicate';
    return intent ? this.paidIntent(intent, txn) : this.renewed(bySub, txn);
  }

  private paidIntent(intent: IntentRow, txn: ProviderTransaction): ApplyResult {
    const plan = this.plans.find((p) => p.id === intent.plan_id);
    if (!plan || intent.used_at || intent.amount_cents !== txn.amount_cents) return 'mismatch';
    if (plan.currency !== txn.currency) return 'mismatch';
    let sub: SubscriptionRow | undefined;
    if (intent.kind === 'new') {
      if (!txn.subscription_ref || this.subs.some((s) => s.provider_ref === txn.subscription_ref)) {
        return 'mismatch';
      }
      const live = this.subs.some(
        (s) => s.parent_id === intent.parent_id && LIVE.includes(s.status),
      );
      const row = {
        id: this.id(),
        parent_id: intent.parent_id,
        plan_id: plan.id,
        pending_plan_id: null,
        provider: intent.provider,
        provider_ref: txn.subscription_ref,
        status: live ? 'duplicate' : 'active',
        auto_renew: true,
        current_period_end: addPeriod(txn.occurred_at, plan.billing_interval),
        created: this.seq,
      };
      this.subs.push(row);
      sub = row;
    } else {
      sub = this.subs.find((s) => s.id === intent.subscription_id);
      if (!sub || !LIVE.includes(sub.status)) return 'mismatch';
      Object.assign(sub, { plan_id: plan.id, pending_plan_id: null, pending_kid_ids: null });
    }
    this.seat(intent.parent_id, intent.kid_ids, intent.kind === 'upgrade');
    intent.used_at = this.world.clock.toISOString();
    this.pay(sub.id, txn, intent.kind === 'new' ? 'first' : 'upgrade', plan.billing_interval);
    return 'applied';
  }

  private renewed(sub: SubscriptionRow | undefined, txn: ProviderTransaction): ApplyResult {
    if (!sub || !LIVE.includes(sub.status)) return 'ignored';
    const plan = this.plans.find((p) => p.id === (sub.pending_plan_id ?? sub.plan_id));
    if (!plan || plan.price_cents !== txn.amount_cents || plan.currency !== txn.currency) {
      return 'mismatch';
    }
    const kids = this.subs.find((s) => s.id === sub.id)?.pending_kid_ids;
    if (sub.pending_plan_id && kids) this.seat(sub.parent_id, kids, false);
    const from = [sub.current_period_end ?? txn.occurred_at, txn.occurred_at].sort()[1];
    Object.assign(sub, {
      plan_id: plan.id,
      pending_plan_id: null,
      pending_kid_ids: null,
      status: 'active',
      current_period_end: addPeriod(from, plan.billing_interval),
    });
    this.pay(sub.id, txn, 'renewal', plan.billing_interval);
    return 'applied';
  }

  private pay(
    subscriptionId: string,
    txn: ProviderTransaction,
    kind: WebPaymentFacts['kind'],
    interval: 'month' | 'year',
  ): void {
    this.payments_.push({
      subscriptionId,
      ref: txn.ref,
      kind,
      interval,
      paid_at: txn.occurred_at,
      refunded_at: null,
      amount_cents: txn.amount_cents,
    });
  }

  schedule(
    parentId: string,
    subscriptionId: string,
    change: { action: 'pending'; planId: string; kidIds: string[] } | { action: 'cancel' },
  ): Promise<'applied' | 'conflict'> {
    const sub = this.subs.find((s) => s.id === subscriptionId && s.parent_id === parentId);
    if (!sub) return Promise.reject(new Error("not this family's web subscription"));
    if (!LIVE.includes(sub.status)) return Promise.resolve('conflict');
    if (change.action === 'cancel') {
      Object.assign(sub, { status: 'cancelled', auto_renew: false, pending_plan_id: null });
    } else {
      const clears = change.planId === sub.plan_id;
      sub.pending_plan_id = clears ? null : change.planId;
      sub.pending_kid_ids = clears ? null : change.kidIds;
    }
    return Promise.resolve('applied');
  }

  setSeats(parentId: string, kidIds: string[]): Promise<'applied' | 'conflict' | 'moves_used'> {
    if (this.movesUsed) return Promise.resolve('moves_used');
    this.seat(parentId, kidIds, false);
    return Promise.resolve('applied');
  }
}
