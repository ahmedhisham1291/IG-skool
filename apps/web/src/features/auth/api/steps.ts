// The second step on our own functions (adr 0026), called from the panel's server with the
// caller's session (ADR 0009). Each answers an AuthResult with the failure the page shows.

import 'server-only';
import {
  parentSessionResponse,
  twoStepAppResponse,
  twoStepStateResponse,
  twoStepVerifyResponse,
  phoneSignInResponse,
  twoStepWhatsappResponse,
  whatsappResetResponse,
  type SecondStepMethod,
  type TwoStepStateResponse,
  type WhatsappResetRequest,
  emailCodeSession,
  emailCodeStarted,
  type EmailCodePurpose,
} from '@ig-skool/shared';
import type { z } from 'zod';

import { callFunction } from '@/lib/supabase/functions';
import type { ServerSupabase } from '@/lib/supabase/server';
import { failedAuthCall, failedCall } from './failure-from';
import { browserId } from './browser-id';
import { type AuthResult } from '../model/failures';

async function step<S extends z.ZodType>(
  supabase: ServerSupabase,
  name: string,
  body: Record<string, unknown>,
  schema: S,
  own?: Parameters<typeof failedCall>[1],
): Promise<AuthResult<z.infer<S>>> {
  try {
    return { ok: true, data: await callFunction(supabase, name, body, schema) };
  } catch (error) {
    return failedCall(error, own);
  }
}

/**
 * For the calls that send a number. A refused body of any other call is a fault of ours: the forms
 * check what a person types, so the website and the function are of different versions.
 */
const SENDS_NUMBER = { bad_request: 'phone_invalid' } as const;

const pass = (captchaToken?: string) => (captchaToken ? { turnstile_token: captchaToken } : {});

/** Makes this the parent's one session: the older one, on a phone or a browser, ends. */
export async function claimParentSession(supabase: ServerSupabase): Promise<AuthResult> {
  const body = { device_id: await browserId(), platform: 'web' };
  const claimed = await step(supabase, 'parent-session', body, parentSessionResponse);
  return claimed.ok ? { ok: true, data: undefined } : claimed;
}

export function stepState(supabase: ServerSupabase): Promise<AuthResult<TwoStepStateResponse>> {
  return step(supabase, 'two-step-state', {}, twoStepStateResponse);
}

/** The first step by WhatsApp number (docs/adr/0131): the tokens of a first-step session. */
export function phoneSignIn(
  supabase: ServerSupabase,
  phone: string,
  password: string,
  captchaToken?: string,
) {
  const body = { phone, password, ...pass(captchaToken) };
  return step(supabase, 'phone-sign-in', body, phoneSignInResponse, SENDS_NUMBER);
}

/** What a failure of email-code means: no second step is involved, but an email is. */
const EMAIL_CODE = { not_configured: 'email_failed', not_found: 'unavailable' } as const;
const ownWords = (purpose: EmailCodePurpose) =>
  purpose === 'sign_up'
    ? { ...EMAIL_CODE, unavailable: 'sign_up_unavailable' as const }
    : EMAIL_CODE;

/**
 * Sends the 6-digit code of a sign-up or a reset (docs/adr/0136). The answer says nothing about
 * whether the address has an account, a limit or a lock included, so every failure may be shown.
 */
export async function emailCodeStart(
  supabase: ServerSupabase,
  purpose: EmailCodePurpose,
  email: string,
  captchaToken?: string,
): Promise<AuthResult> {
  const body = { action: 'start', purpose, email, ...pass(captchaToken) };
  const sent = await step(supabase, 'email-code', body, emailCodeStarted, ownWords(purpose));
  return sent.ok ? { ok: true, data: undefined } : sent;
}

/** The right code signs in here; answers whose account it is. 3 wrong ones lock the address. */
export async function emailCodeCheck(
  supabase: ServerSupabase,
  purpose: EmailCodePurpose,
  typed: { email: string; code: string; captchaToken?: string },
): Promise<AuthResult<{ userId: string }>> {
  const { email, code, captchaToken } = typed;
  const body = { action: 'check', purpose, email, code, ...pass(captchaToken) };
  const opened = await step(supabase, 'email-code', body, emailCodeSession, ownWords(purpose));
  if (!opened.ok) return opened;
  const { data, error } = await supabase.auth.setSession(opened.data);
  if (error || !data.user) return failedAuthCall(error);
  return { ok: true, data: { userId: data.user.id } };
}

export function whatsappReset(
  supabase: ServerSupabase,
  body: WhatsappResetRequest,
  captchaToken?: string,
) {
  return step(
    supabase,
    'whatsapp-reset',
    { ...body, ...pass(captchaToken) },
    whatsappResetResponse,
    'phone' in body ? SENDS_NUMBER : undefined,
  );
}

export function whatsappStart(supabase: ServerSupabase, phone: string, captchaToken?: string) {
  return step(
    supabase,
    'two-step-whatsapp',
    { action: 'start', phone, ...pass(captchaToken) },
    twoStepWhatsappResponse,
    SENDS_NUMBER,
  );
}

export function whatsappSend(supabase: ServerSupabase, captchaToken?: string) {
  return step(
    supabase,
    'two-step-whatsapp',
    { action: 'send', ...pass(captchaToken) },
    twoStepWhatsappResponse,
  );
}

export function appStart(supabase: ServerSupabase) {
  return step(supabase, 'two-step-app', { action: 'start' }, twoStepAppResponse);
}

/** The last code of a set-up: the pending number or app becomes a second step. */
export async function confirmMethod(
  supabase: ServerSupabase,
  method: SecondStepMethod,
  code: string,
): Promise<AuthResult> {
  const result =
    method === 'whatsapp'
      ? await step(
          supabase,
          'two-step-whatsapp',
          { action: 'confirm', code },
          twoStepWhatsappResponse,
        )
      : await step(supabase, 'two-step-app', { action: 'confirm', code }, twoStepAppResponse);
  return result.ok ? { ok: true, data: undefined } : result;
}

export async function removeStep(
  supabase: ServerSupabase,
  method: SecondStepMethod,
): Promise<AuthResult> {
  const name = method === 'whatsapp' ? 'two-step-whatsapp' : 'two-step-app';
  const schema = method === 'whatsapp' ? twoStepWhatsappResponse : twoStepAppResponse;
  const result = await step(supabase, name, { action: 'remove' }, schema);
  return result.ok ? { ok: true, data: undefined } : result;
}

/** The second step at sign-in: the session is recorded as strong. */
export async function verifyMethod(
  supabase: ServerSupabase,
  method: SecondStepMethod,
  code: string,
): Promise<AuthResult> {
  const result = await step(supabase, 'two-step-verify', { method, code }, twoStepVerifyResponse);
  return result.ok ? { ok: true, data: undefined } : result;
}

/**
 * panel_access(): the caller's role, whether this session is strong and has a second step. It is
 * activity: it starts or refreshes the session's idle timer on the server (adr 0049).
 */
export async function panelAccess(supabase: ServerSupabase) {
  const { data, error } = await supabase.rpc('panel_access', { p_touch: true });
  if (error) return null;
  return data?.[0] ?? null;
}
