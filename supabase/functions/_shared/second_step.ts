// The rules every second-step function shares (adr 0026): which methods are offered, who may set
// one up, the store-review switch, the send limits of WhatsApp codes and the lock on wrong codes.
import { addressNetwork } from './client_address.ts';
import { AppError, type Role } from '@ig-skool/shared';
import { audit } from './audit.ts';
import { passHolds } from './captcha.ts';
import { timingSafeEqual } from './codes.ts';
import type { Ctx, Deps } from './handler.ts';
import { enforceRateLimit, type Limit } from './rate_limit.ts';
import type { StepMethod, WhatsappStep } from './step_ports.ts';

export const ADULT_ROLES = ['parent', 'teacher', 'editor', 'admin'] as const;
/** A number or an authenticator secret being set up waits this long for its code. */
export const PENDING_MS = 10 * 60 * 1000;

/** WhatsApp sends per number (CLAUDE.md), per user, per client address and per network. */
export const SEND_LIMITS: Record<'number' | 'user' | 'address' | 'network', readonly Limit[]> = {
  number: [
    { max: 1, windowS: 60 },
    { max: 3, windowS: 15 * 60 },
    { max: 10, windowS: 24 * 60 * 60 },
  ],
  user: [
    { max: 5, windowS: 15 * 60 },
    { max: 15, windowS: 24 * 60 * 60 },
  ],
  address: [
    { max: 10, windowS: 15 * 60 },
    { max: 40, windowS: 24 * 60 * 60 },
  ],
  network: [
    { max: 30, windowS: 15 * 60 },
    { max: 120, windowS: 24 * 60 * 60 },
  ],
};

/**
 * Reset codes per number (whatsapp-reset), counted apart from SEND_LIMITS and fewer: they need no
 * account, only the number.
 */
export const RESET_SEND_LIMITS: readonly Limit[] = [
  { max: 1, windowS: 60 },
  { max: 3, windowS: 15 * 60 },
  { max: 5, windowS: 24 * 60 * 60 },
];

/** Roles that only an admin can give (an invite or set-role); nobody signs up into them. */
const INVITED_ROLES: readonly Role[] = ['teacher', 'editor', 'admin'];

/**
 * Whether a caller's sends count per client address and per network (adr 0051). Those two limits
 * cap what a flood of self-registered accounts can cost (F-13); staff cannot register themselves,
 * and the panel calls the functions from its own server, so every staff member would share its
 * address (C-1). Staff keep the per-number and per-user limits. `role` comes from the session.
 */
export function addressLimitsApply(role: Role): boolean {
  return !INVITED_ROLES.includes(role);
}

export interface Availability {
  whatsapp: boolean;
  totp: boolean;
}

/**
 * The store-review switch: only when both secrets are set, only for the account with that email,
 * and only while it is a parent. Every other account is never affected.
 */
export async function isReviewAccount(ctx: Ctx): Promise<boolean> {
  const review = ctx.secondStep.review;
  if (!review || ctx.caller.role !== 'parent') return false;
  const email = (await ctx.auth.getEmail(ctx.caller.id))?.trim().toLowerCase();
  return email === review.email;
}

/**
 * The number kept for the store-review account. Its fixed code proves nothing, so the number a
 * reviewer types must not count as verified and take it from its owner (one number per account,
 * docs/adr/0123): a stand-in under +999, a country code that is not assigned, is kept instead.
 */
export function reviewNumber(userId: string): string {
  const digits = BigInt(`0x${userId.replaceAll('-', '').slice(0, 16)}`) % 100_000_000_000n;
  return `+999${digits.toString().padStart(11, '0')}`;
}

/** WhatsApp codes for everyone: a code sender (Twilio or the local mock) and its switch on. */
export async function whatsappChannelOn(ctx: Pick<Deps, 'codeSender' | 'steps'>): Promise<boolean> {
  return ctx.codeSender !== null && (await ctx.steps.featureOn('whatsapp_codes'));
}

/**
 * Whether parents have a second step (docs/adr/0132): off for the launch, when email and password
 * are enough for them. Staff always have one.
 */
export function parentSecondStepOn(ctx: Pick<Deps, 'steps'>): Promise<boolean> {
  return ctx.steps.featureOn('parent_second_step');
}

export async function secondStepRequired(ctx: Ctx): Promise<boolean> {
  return ctx.caller.role !== 'parent' || (await parentSecondStepOn(ctx));
}

/** The parents' ways by WhatsApp: sign-in, reset, a new email. They rest on the second step. */
export async function parentWhatsappOn(ctx: Pick<Deps, 'codeSender' | 'steps'>): Promise<boolean> {
  return (await whatsappChannelOn(ctx)) && (await parentSecondStepOn(ctx));
}

export async function availability(ctx: Ctx): Promise<Availability> {
  // A parent without a second step is offered none, so nothing asks for one.
  if (!(await secondStepRequired(ctx))) return { whatsapp: false, totp: false };
  const whatsapp = (await whatsappChannelOn(ctx)) || (await isReviewAccount(ctx));
  return { whatsapp, totp: ctx.secondStep.key !== null };
}

export async function requireAvailable(ctx: Ctx, method: StepMethod): Promise<void> {
  if (!(await availability(ctx))[method]) throw new AppError('not_configured');
}

export function verifiedNumber(row: WhatsappStep | null): string | null {
  return row?.verified_at ? row.phone_e164 : null;
}

export async function confirmedMethods(
  ctx: Ctx,
): Promise<{ whatsapp: string | null; totp: boolean }> {
  const [wa, totp] = await Promise.all([
    ctx.steps.getWhatsapp(ctx.caller.id),
    ctx.steps.getTotp(ctx.caller.id),
  ]);
  return { whatsapp: verifiedNumber(wa), totp: totp?.confirmed_at != null };
}

/**
 * A parent who lost the phone (docs/adr/0131): this first-step session began with a code sent to
 * the account's email, and the WhatsApp number is the only second step. Such a session may prove a
 * new number, which replaces the lost one. An account with an authenticator app uses that.
 */
export async function mayReplaceNumber(
  ctx: Ctx,
  methods: { whatsapp: string | null; totp: boolean },
): Promise<boolean> {
  if (ctx.caller.strong || ctx.caller.role !== 'parent') return false;
  if (!methods.whatsapp || methods.totp || !(await parentWhatsappOn(ctx))) return false;
  return ctx.steps.provedEmail(ctx.caller.id, ctx.caller.sessionId);
}

/** first: the first method; replace: a lost number (mayReplaceNumber); change: a strong session. */
export type SetupMode = 'first' | 'replace' | 'change';

/** How this session may set up a WhatsApp number: as setupMode(), or as a parent who lost it. */
export async function whatsappSetupMode(ctx: Ctx): Promise<SetupMode> {
  if (ctx.caller.strong) return 'change';
  const methods = await confirmedMethods(ctx);
  if (!methods.whatsapp && !methods.totp) return 'first';
  if (await mayReplaceNumber(ctx, methods)) return 'replace';
  throw new AppError('weak_session');
}

/**
 * Who may set up, change or remove a method: a strong session always; a first-step session only
 * while the user has no confirmed method at all, which it may then set up (firstOnly). This is
 * what stops a caller with only the password from adding their own second step.
 */
export async function setupMode(ctx: Ctx): Promise<{ firstOnly: boolean }> {
  if (ctx.caller.strong) return { firstOnly: false };
  const methods = await confirmedMethods(ctx);
  if (methods.whatsapp || methods.totp) throw new AppError('weak_session');
  return { firstOnly: true };
}

export async function refuseWhileLocked(ctx: Ctx, method: StepMethod): Promise<void> {
  if (await ctx.steps.locked(ctx.caller.id, method)) throw new AppError('code_locked');
}

/** At most this many codes are checked per method and user in one lock period. */
export const CHECKS_PER_LOCK = { max: 5, windowS: 600 } as const;
const checkKey = (ctx: Ctx, method: StepMethod) => `step-check:${method}:${ctx.caller.id}`;

/**
 * Takes one check slot before a code is checked (W29, F-15): the lock counts wrong codes after
 * their check, so codes sent at once were all checked before the lock fell. A right code gives
 * its slot back in countTry.
 */
export async function claimCheck(ctx: Ctx, method: StepMethod): Promise<void> {
  await refuseWhileLocked(ctx, method);
  const { max, windowS } = CHECKS_PER_LOCK;
  if (!(await ctx.store.rateLimit(checkKey(ctx, method), max, windowS))) {
    throw new AppError('code_locked');
  }
}

/**
 * Counts a checked code. A wrong code answers code_invalid (or `failure`); the 5th wrong one
 * locks the method for 10 minutes and signs this session out.
 */
export async function countTry(
  ctx: Ctx,
  method: StepMethod,
  valid: boolean,
  failure: 'code_invalid' | 'code_expired' = 'code_invalid',
): Promise<void> {
  const result = await ctx.steps.tryCode(ctx.caller.id, method, valid);
  if (result === 'ok') {
    await ctx.store.releaseRateLimit(checkKey(ctx, method), CHECKS_PER_LOCK.windowS);
    return;
  }
  if (result === 'locked') {
    await ctx.steps.endSession(ctx.caller.id, ctx.caller.sessionId);
    throw new AppError('code_locked');
  }
  throw new AppError(failure);
}

/** Checks a WhatsApp code for `phone` (the stored one, never one from the request). */
export async function checkWhatsappCode(ctx: Ctx, phone: string, code: string): Promise<void> {
  await claimCheck(ctx, 'whatsapp');
  if (await isReviewAccount(ctx)) {
    const valid = timingSafeEqual(code, ctx.secondStep.review?.code ?? '');
    await audit(ctx.store, ctx.caller, 'two_step.review_code', 'profiles', ctx.caller.id, {
      valid,
    });
    return countTry(ctx, 'whatsapp', valid);
  }
  if (!ctx.codeSender) throw new AppError('not_configured');
  const result = await ctx.codeSender.check(phone, code);
  await countTry(
    ctx,
    'whatsapp',
    result === 'approved',
    result === 'expired' ? 'code_expired' : 'code_invalid',
  );
}

export async function numberKey(phone: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(`wa-number:v1:${phone}`),
  );
  return Array.from(new Uint8Array(mac).slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join(
    '',
  );
}

/** Turnstile (when set up), the send limits, then the send. The review account sends nothing. */
export async function sendWhatsappCode(
  ctx: Ctx,
  phone: string,
  turnstileToken: string | undefined,
): Promise<void> {
  if (ctx.captcha) {
    if (!turnstileToken || !(await passHolds(ctx.captcha, turnstileToken))) {
      throw new AppError('captcha_failed');
    }
  }
  // Rate-limit keys name a keyed hash of the number, never the number itself.
  const number = await numberKey(phone, ctx.codeSecret);
  await enforceRateLimit(ctx.store, `wa-send:number:${number}`, SEND_LIMITS.number);
  await enforceRateLimit(ctx.store, `wa-send:user:${ctx.caller.id}`, SEND_LIMITS.user);
  if (addressLimitsApply(ctx.caller.role)) {
    const address = ctx.clientAddress;
    await enforceRateLimit(ctx.store, `wa-send:address:${address}`, SEND_LIMITS.address);
    await enforceRateLimit(
      ctx.store,
      `wa-send:net:${addressNetwork(address)}`,
      SEND_LIMITS.network,
    );
  }
  if (await isReviewAccount(ctx)) return;
  if (!ctx.codeSender) throw new AppError('not_configured');
  try {
    await ctx.codeSender.start(phone);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('rate_limited:')) {
      throw new AppError('rate_limited');
    }
    throw error;
  }
}

/** The allow-list of country calling codes (WHATSAPP_COUNTRY_CODES); unset accepts all. */
export function countryAllowed(phone: string, codes: readonly string[] | null): boolean {
  if (codes === null) return true;
  const digits = phone.slice(1);
  return codes.some((code) => digits.startsWith(code));
}
