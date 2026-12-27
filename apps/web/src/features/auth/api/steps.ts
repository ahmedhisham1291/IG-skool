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
} from '@ig-skool/shared';
import type { z } from 'zod';

import { callFunction } from '@/lib/supabase/functions';
import type { ServerSupabase } from '@/lib/supabase/server';
import { browserId } from './browser-id';
import { failureFromAppError, fail, type AuthResult } from '../model/failures';

async function step<S extends z.ZodType>(
  supabase: ServerSupabase,
  name: string,
  body: Record<string, unknown>,
  schema: S,
): Promise<AuthResult<z.infer<S>>> {
  try {
    return { ok: true, data: await callFunction(supabase, name, body, schema) };
  } catch (error) {
    return fail(failureFromAppError(error));
  }
}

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
  return step(supabase, 'phone-sign-in', body, phoneSignInResponse);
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
  );
}

export function whatsappStart(supabase: ServerSupabase, phone: string, captchaToken?: string) {
  return step(
    supabase,
    'two-step-whatsapp',
    { action: 'start', phone, ...pass(captchaToken) },
    twoStepWhatsappResponse,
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
