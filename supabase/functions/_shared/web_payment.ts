// The web payment provider port (docs/adr/0085, design 8.6). The functions of the web route talk
// to a card provider only through it. Implementations: MockWebPaymentProvider (tests and the local
// stack); the Paymob adapter follows once the owner has a merchant account. Chosen by
// WEB_PAYMENT_PROVIDER in env.ts: while it is unset the web route answers not_configured.
import { z } from 'zod';

export type WebProviderId = 'mock' | 'paymob';
export type PaymentEnvironment = 'production' | 'sandbox';

/**
 * One transaction as the provider's API states it: the only truth the server acts on. A first
 * payment or an upgrade carries our intent id as `merchant_ref`; a renewal carries only the
 * provider's subscription id. A refund is the refunded transaction with status `refunded`.
 */
export const providerTransaction = z.strictObject({
  ref: z.string().min(1).max(200),
  status: z.enum(['succeeded', 'failed', 'refunded']),
  merchant_ref: z.uuid().nullable(),
  subscription_ref: z.string().min(1).max(200).nullable(),
  amount_cents: z.number().int().positive().max(100_000_000),
  currency: z.string().length(3),
  occurred_at: z.iso.datetime({ offset: true }),
  environment: z.enum(['production', 'sandbox']),
});
export type ProviderTransaction = z.infer<typeof providerTransaction>;

/** A webhook whose signature checked out: what it names, and the time it was signed. */
export interface VerifiedWebhook {
  eventId: string;
  transactionRef: string;
  signedAt: Date;
}

export interface CheckoutInput {
  /** Our intent id; the provider returns it as `merchant_ref`. */
  reference: string;
  planCode: string;
  interval: 'month' | 'year';
  amountCents: number;
  currency: string;
  returnUrl: string;
}

export interface UpgradeChargeInput {
  subscriptionRef: string;
  /** The upgrade's intent id. */
  reference: string;
  planCode: string;
  amountCents: number;
  currency: string;
}

export interface WebPaymentProvider {
  readonly id: WebProviderId;
  /** A hosted checkout for a new subscription; the parent pays there, never on our pages. */
  createCheckout(input: CheckoutInput): Promise<{ url: string }>;
  /** Charges the prorated difference of an upgrade on the saved card, and moves the plan. */
  chargeUpgrade(input: UpgradeChargeInput): Promise<ProviderTransaction>;
  /** The plan and amount the subscription renews at. */
  scheduleChange(input: {
    subscriptionRef: string;
    planCode: string;
    amountCents: number;
    currency: string;
  }): Promise<void>;
  /** Stops the renewals; the paid period runs to its end. */
  cancel(subscriptionRef: string): Promise<void>;
  /** A full refund of one payment. */
  refund(transactionRef: string, amountCents: number): Promise<ProviderTransaction>;
  /** The transaction as the provider's API states it now; null when it does not know it. */
  fetchTransaction(ref: string): Promise<ProviderTransaction | null>;
  /** Checks the signature over the raw body before anything in it is read; null when it fails. */
  verifyWebhook(raw: string, headers: Headers): Promise<VerifiedWebhook | null>;
}

/** The web route as the functions see it; null in Deps while it is not configured. */
export interface WebPayments {
  provider: WebPaymentProvider;
  /** Transactions of the other environment are refused (a sandbox payment in production). */
  environment: PaymentEnvironment;
  /** The only origin a checkout may return to: the web panel. */
  returnOrigin: string;
}
