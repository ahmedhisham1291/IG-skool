// The limits of web-billing-webhook. Its body is the provider's own format, read only by the
// provider adapter after the signature checks out (_shared/web_payment.ts).

/** Largest webhook body accepted, in bytes (design 8.5). */
export const MAX_WEBHOOK_BYTES = 64 * 1024;
/** A webhook signed longer ago than this is refused; the reconcile job catches late ones. */
export const MAX_EVENT_AGE_MS = 24 * 60 * 60 * 1000;
/** Clock skew allowed for a signed time ahead of ours. */
export const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;
/** Calls per client address (design 8.5). */
export const WEBHOOK_LIMIT = { max: 600, windowS: 60 };
