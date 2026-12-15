// The web route's data (docs/adr/0085, stage P3). `supabase_web_billing.ts` implements it with
// the service role on the SQL functions web_billing_apply() and web_billing_schedule();
// `testing/fake_web_billing.ts` in memory.
import type { BillingInterval, WebPaymentFacts } from '@ig-skool/shared';
import type { PaymentEnvironment, ProviderTransaction, WebProviderId } from './web_payment.ts';

export interface PlanRow {
  id: string;
  code: string;
  level: number | null;
  billing_interval: BillingInterval;
  price_cents: number;
  currency: string;
  active: boolean;
  /** any, apple, paymob or google: who may sell it. */
  provider: string;
}

export interface IntentRow {
  id: string;
  parent_id: string;
  plan_id: string;
  provider: string;
  kind: 'new' | 'upgrade';
  amount_cents: number | null;
  subscription_id: string | null;
  expires_at: string;
  used_at: string | null;
}

export interface SubscriptionRow {
  id: string;
  parent_id: string;
  plan_id: string;
  pending_plan_id: string | null;
  provider: string | null;
  provider_ref: string | null;
  status: string;
  auto_renew: boolean;
  current_period_end: string | null;
}

export interface NewIntent {
  parent_id: string;
  plan_id: string;
  provider: WebProviderId;
  kind: 'new' | 'upgrade';
  amount_cents: number;
  subscription_id: string | null;
  expires_at: string;
}

/** What web_billing_apply() did with one transaction. */
export type ApplyResult = 'applied' | 'duplicate' | 'mismatch' | 'unknown' | 'ignored';

export interface WebBillingStore {
  plan(by: { code: string } | { id: string }): Promise<PlanRow | null>;
  createIntent(intent: NewIntent): Promise<IntentRow>;
  intent(id: string): Promise<IntentRow | null>;
  /** The family's newest subscription that still covers: live, or cancelled inside its period. */
  coveringSubscription(parentId: string): Promise<SubscriptionRow | null>;
  /** The subscription's payments, each with the period of its plan. */
  payments(subscriptionId: string): Promise<WebPaymentFacts[]>;
  /** web_billing_apply(): one provider transaction, once per event id and per transaction. */
  apply(
    provider: WebProviderId,
    eventId: string,
    environment: PaymentEnvironment,
    txn: ProviderTransaction,
  ): Promise<ApplyResult>;
  /** web_billing_schedule(): the plan at renewal (the current plan takes a waiting change back), or a cancel. */
  schedule(
    parentId: string,
    subscriptionId: string,
    change: { action: 'pending'; planId: string } | { action: 'cancel' },
  ): Promise<'applied' | 'conflict'>;
}
