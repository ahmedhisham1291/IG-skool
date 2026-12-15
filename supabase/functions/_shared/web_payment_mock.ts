// The mock web payment provider (docs/adr/0085): a provider in memory, for the Deno tests and the
// local stack only (env.ts refuses it on a hosted project). It keeps a ledger as a provider's API
// would, and signs its webhooks as a real provider does: an HMAC-SHA-512 of the raw body in the
// `x-mock-signature` header, with the signed time inside the body.
import { z } from 'zod';
import { timingSafeEqual } from './codes.ts';
import type {
  CheckoutInput,
  ProviderTransaction,
  UpgradeChargeInput,
  VerifiedWebhook,
  WebPaymentProvider,
} from './web_payment.ts';

export const MOCK_SIGNATURE_HEADER = 'x-mock-signature';

const mockEvent = z.strictObject({
  event_id: z.string().min(1).max(200),
  transaction_ref: z.string().min(1).max(200),
  created_at: z.iso.datetime({ offset: true }),
});
export type MockEvent = z.infer<typeof mockEvent>;

const enc = new TextEncoder();

export async function hmacSha512Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('');
}

export class MockWebPaymentProvider implements WebPaymentProvider {
  readonly id = 'mock' as const;
  readonly ledger = new Map<string, ProviderTransaction>();
  readonly checkouts = new Map<string, CheckoutInput>();
  /** The plan code each subscription renews at. */
  readonly renewsAt = new Map<string, string>();
  readonly cancelled = new Set<string>();
  /** Set to decline the next upgrade charge, as a card would. */
  declineNext = false;
  private seq = 0;

  constructor(
    private readonly secret: string,
    private readonly now: () => Date,
  ) {}

  private next(kind: string): string {
    this.seq += 1;
    return `mock-${kind}-${this.seq}`;
  }

  private record(txn: Omit<ProviderTransaction, 'ref' | 'occurred_at' | 'environment'>) {
    const full: ProviderTransaction = {
      ...txn,
      ref: this.next('txn'),
      occurred_at: this.now().toISOString(),
      environment: 'sandbox',
    };
    this.ledger.set(full.ref, full);
    return full;
  }

  createCheckout(input: CheckoutInput): Promise<{ url: string }> {
    this.checkouts.set(input.reference, input);
    const url = new URL(input.returnUrl);
    url.searchParams.set('mock_checkout', input.reference);
    return Promise.resolve({ url: url.toString() });
  }

  /** What a parent paying on the mock checkout does: the first payment of a new subscription. */
  pay(reference: string, over: Partial<ProviderTransaction> = {}): ProviderTransaction {
    const checkout = this.checkouts.get(reference);
    if (!checkout) throw new Error('mock: no such checkout');
    const sub = this.next('sub');
    this.renewsAt.set(sub, checkout.planCode);
    return this.record({
      status: 'succeeded',
      merchant_ref: reference,
      subscription_ref: sub,
      amount_cents: checkout.amountCents,
      currency: checkout.currency,
      ...over,
    });
  }

  /** A renewal charge of a subscription, paid or declined. */
  renew(subscriptionRef: string, amountCents: number, paid = true): ProviderTransaction {
    return this.record({
      status: paid ? 'succeeded' : 'failed',
      merchant_ref: null,
      subscription_ref: subscriptionRef,
      amount_cents: amountCents,
      currency: 'EGP',
    });
  }

  chargeUpgrade(input: UpgradeChargeInput): Promise<ProviderTransaction> {
    const paid = !this.declineNext;
    this.declineNext = false;
    if (paid) this.renewsAt.set(input.subscriptionRef, input.planCode);
    return Promise.resolve(
      this.record({
        status: paid ? 'succeeded' : 'failed',
        merchant_ref: input.reference,
        subscription_ref: input.subscriptionRef,
        amount_cents: input.amountCents,
        currency: input.currency,
      }),
    );
  }

  scheduleChange(input: { subscriptionRef: string; planCode: string }): Promise<void> {
    this.renewsAt.set(input.subscriptionRef, input.planCode);
    return Promise.resolve();
  }

  cancel(subscriptionRef: string): Promise<void> {
    this.cancelled.add(subscriptionRef);
    return Promise.resolve();
  }

  refund(transactionRef: string, amountCents: number): Promise<ProviderTransaction> {
    const txn = this.ledger.get(transactionRef);
    if (!txn || txn.status !== 'succeeded' || txn.amount_cents !== amountCents) {
      return Promise.reject(new Error('mock: not refundable'));
    }
    const refunded: ProviderTransaction = {
      ...txn,
      status: 'refunded',
      occurred_at: this.now().toISOString(),
    };
    this.ledger.set(transactionRef, refunded);
    return Promise.resolve(refunded);
  }

  fetchTransaction(ref: string): Promise<ProviderTransaction | null> {
    return Promise.resolve(this.ledger.get(ref) ?? null);
  }

  async verifyWebhook(raw: string, headers: Headers): Promise<VerifiedWebhook | null> {
    const signature = headers.get(MOCK_SIGNATURE_HEADER);
    if (!signature || !timingSafeEqual(signature, await hmacSha512Hex(this.secret, raw))) {
      return null;
    }
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return null;
    }
    const event = mockEvent.safeParse(body);
    if (!event.success) return null;
    return {
      eventId: event.data.event_id,
      transactionRef: event.data.transaction_ref,
      signedAt: new Date(event.data.created_at),
    };
  }

  /** A webhook about a transaction, signed as the provider would send it. */
  async webhook(event: MockEvent): Promise<{ raw: string; signature: string }> {
    const raw = JSON.stringify(event);
    return { raw, signature: await hmacSha512Hex(this.secret, raw) };
  }
}
