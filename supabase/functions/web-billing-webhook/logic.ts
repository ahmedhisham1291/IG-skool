// web-billing-webhook (adr 0085, design 6.2): called by the web payment provider, not by a user,
// so there is no session guard. In order, before anything is written:
//   1. the body size and a per-address rate limit;
//   2. the signature over the raw body (the provider adapter), nothing read before it checks out;
//   3. the signed time: at most 24 hours old and not ahead of our clock;
//   4. the truth: the transaction is fetched from the provider's API; the webhook's own claims
//      are never used;
//   5. web_billing_apply() matches it to our intent or subscription (family, plan, amount,
//      currency, environment) and applies it once per event id and per transaction.
// Answers `{ data: { handled, result } }`; a failure other than a refused request answers 5xx so
// the provider retries.
import { AppError } from '@ig-skool/shared';
import { clientAddress } from '../_shared/client_address.ts';
import { errorResponse, json, type Logger } from '../_shared/handler.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import type { Store } from '../_shared/ports.ts';
import { enforceRateLimit } from '../_shared/rate_limit.ts';
import type { WebBillingStore } from '../_shared/web_billing_ports.ts';
import { providerTransaction, type WebPayments } from '../_shared/web_payment.ts';
import { MAX_CLOCK_SKEW_MS, MAX_EVENT_AGE_MS, MAX_WEBHOOK_BYTES, WEBHOOK_LIMIT } from './schema.ts';

export interface WebhookDeps {
  webPayments: WebPayments | null;
  webBilling: WebBillingStore;
  /** For the rate limit. */
  store: Store;
  now: () => Date;
  log: Logger;
}

async function readBody(req: Request): Promise<string> {
  const declared = Number(req.headers.get('content-length') ?? '0');
  if (declared > MAX_WEBHOOK_BYTES) throw new AppError('bad_request', 'The body is too large.');
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.byteLength > MAX_WEBHOOK_BYTES) {
    throw new AppError('bad_request', 'The body is too large.');
  }
  return new TextDecoder().decode(bytes);
}

async function handle(deps: WebhookDeps, req: Request) {
  const route = deps.webPayments;
  if (!route) throw new AppError('not_configured', 'Web payments are not set up.');
  await enforceRateLimit(deps.store, `fn:web-billing-webhook:${clientAddress(req)}`, [
    WEBHOOK_LIMIT,
  ]);
  const raw = await readBody(req);
  const event = await route.provider.verifyWebhook(raw, req.headers);
  if (!event) throw new AppError('unauthenticated', 'The signature is missing or wrong.');
  const age = deps.now().getTime() - event.signedAt.getTime();
  if (!(age <= MAX_EVENT_AGE_MS && age >= -MAX_CLOCK_SKEW_MS)) {
    throw new AppError('unauthenticated', 'The event is too old or from the future.');
  }
  const fetched = await route.provider.fetchTransaction(event.transactionRef);
  if (!fetched) return { handled: false, result: 'unknown' };
  const txn = providerTransaction.safeParse(fetched);
  if (!txn.success || txn.data.ref !== event.transactionRef) {
    throw new AppError('internal', 'The provider answered an unexpected transaction.');
  }
  const result = await deps.webBilling.apply(
    route.provider.id,
    event.eventId,
    route.environment,
    txn.data,
  );
  return { handled: result === 'applied', result };
}

export function createWebhookHandler(
  getDeps: () => WebhookDeps,
): (req: Request) => Promise<Response> {
  return async (req) => {
    let deps: WebhookDeps | null = null;
    try {
      if (req.method !== 'POST') throw new AppError('bad_request', 'Use POST.');
      deps = getDeps();
      return json(200, { data: await handle(deps, req) });
    } catch (error) {
      if (!(error instanceof AppError) || error.code === 'internal') {
        (deps?.log ?? console).error('web-billing-webhook.failed', { ...safeFailure(error) });
      }
      return errorResponse(error);
    }
  };
}
