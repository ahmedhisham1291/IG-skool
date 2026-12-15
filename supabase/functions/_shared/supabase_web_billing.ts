// The real WebBillingStore (adr 0085): plans, intents, subscriptions and payments with the service
// role; every change of a subscription goes through the SQL functions, in one transaction each.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { WebPaymentFacts } from '@ig-skool/shared';
import { check } from './supabase_ports.ts';
import type {
  ApplyResult,
  IntentRow,
  NewIntent,
  PlanRow,
  SubscriptionRow,
  WebBillingStore,
} from './web_billing_ports.ts';
import type { PaymentEnvironment, ProviderTransaction, WebProviderId } from './web_payment.ts';

const PLAN = 'id, code, level, billing_interval, price_cents, currency, active, provider';
const INTENT =
  'id, parent_id, plan_id, provider, kind, amount_cents, subscription_id, expires_at, used_at';
const SUBSCRIPTION =
  'id, parent_id, plan_id, pending_plan_id, provider, provider_ref, status, auto_renew, current_period_end';
const RESULTS: readonly ApplyResult[] = ['applied', 'duplicate', 'mismatch', 'unknown', 'ignored'];

interface PaymentRow {
  provider_txn_ref: string;
  kind: WebPaymentFacts['kind'];
  paid_at: string;
  refunded_at: string | null;
  amount_cents: number;
  plans: { billing_interval: WebPaymentFacts['interval'] } | null;
}

export class SupabaseWebBillingStore implements WebBillingStore {
  constructor(private readonly db: SupabaseClient) {}

  async plan(by: { code: string } | { id: string }): Promise<PlanRow | null> {
    const q = this.db.from('plans').select(PLAN);
    const res = await ('code' in by ? q.eq('code', by.code) : q.eq('id', by.id)).maybeSingle();
    return check(res, 'plans') as PlanRow | null;
  }

  async createIntent(intent: NewIntent): Promise<IntentRow> {
    const res = await this.db.from('billing_intents').insert(intent).select(INTENT).single();
    return check(res, 'billing_intents.insert') as IntentRow;
  }

  async intent(id: string): Promise<IntentRow | null> {
    const res = await this.db.from('billing_intents').select(INTENT).eq('id', id).maybeSingle();
    return check(res, 'billing_intents') as IntentRow | null;
  }

  async coveringSubscription(parentId: string): Promise<SubscriptionRow | null> {
    const res = await this.db
      .from('subscriptions')
      .select(SUBSCRIPTION)
      .eq('parent_id', parentId)
      .or(
        `status.in.(active,in_grace,billing_retry),and(status.eq.cancelled,current_period_end.gt."${new Date().toISOString()}")`,
      )
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    return check(res, 'subscriptions') as SubscriptionRow | null;
  }

  async payments(subscriptionId: string): Promise<WebPaymentFacts[]> {
    const res = await this.db
      .from('billing_payments')
      .select('provider_txn_ref, kind, paid_at, refunded_at, amount_cents, plans(billing_interval)')
      .eq('subscription_id', subscriptionId)
      .order('paid_at', { ascending: true })
      .limit(200);
    const rows = (check(res, 'billing_payments') ?? []) as unknown as PaymentRow[];
    return rows.map((r) => ({
      ref: r.provider_txn_ref,
      kind: r.kind,
      interval: r.plans?.billing_interval ?? 'month',
      paid_at: r.paid_at,
      refunded_at: r.refunded_at,
      amount_cents: r.amount_cents,
    }));
  }

  async apply(
    provider: WebProviderId,
    eventId: string,
    environment: PaymentEnvironment,
    txn: ProviderTransaction,
  ): Promise<ApplyResult> {
    const res = await this.db.rpc('web_billing_apply', {
      p_provider: provider,
      p_event_id: eventId,
      p_environment: environment,
      p_txn: txn,
    });
    const result: unknown = check(res, 'web_billing_apply');
    if (!RESULTS.includes(result as ApplyResult)) throw new Error('web_billing_apply: bad result');
    return result as ApplyResult;
  }

  async schedule(
    parentId: string,
    subscriptionId: string,
    change: { action: 'pending'; planId: string } | { action: 'cancel' },
  ): Promise<'applied' | 'conflict'> {
    const res = await this.db.rpc('web_billing_schedule', {
      p_parent: parentId,
      p_subscription: subscriptionId,
      p_action: change.action,
      p_plan: change.action === 'pending' ? change.planId : null,
    });
    return check(res, 'web_billing_schedule') === 'applied' ? 'applied' : 'conflict';
  }
}
