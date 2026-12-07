// What the sign-in pages need to know, read on the server.

import 'server-only';
import { isFeatureOn } from '@ig-skool/shared';

import { env } from '@/lib/env';
import { getFeatureSwitches } from '@/lib/feature-switches';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { methodsFrom, type Method } from '../model/factors';
import type { SecurityState } from '../model/security';

async function whatsappOn(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>) {
  return isFeatureOn(await getFeatureSwitches(supabase), 'whatsapp_codes');
}

/** Whether sign-in can work at all on this server. */
export function isSignInConfigured(): boolean {
  return env.supabase !== null;
}

/** The Turnstile site key, or null while Turnstile is off (no key configured). */
export function getTurnstileSiteKey(): string | null {
  return env.turnstile?.siteKey ?? null;
}

export interface VerifyContext {
  methods: Method[];
}

/** The verified second steps of the signed-in user. */
export async function getVerifyContext(): Promise<VerifyContext> {
  const supabase = await createSupabaseServerClient();
  const [{ data }, whatsapp] = await Promise.all([
    supabase.auth.mfa.listFactors(),
    whatsappOn(supabase),
  ]);
  return { methods: methodsFrom(data?.all ?? [], whatsapp) };
}

/** Every verified second step of the signed-in user, for the Security page. */
export async function getSecurityContext(): Promise<SecurityState> {
  const supabase = await createSupabaseServerClient();
  const [{ data }, whatsapp] = await Promise.all([
    supabase.auth.mfa.listFactors(),
    whatsappOn(supabase),
  ]);
  return { methods: methodsFrom(data?.all ?? [], true), whatsappOn: whatsapp };
}

export interface SetupContext {
  /** WhatsApp is offered only when its switch is on (Twilio Verify is set up). */
  whatsappOn: boolean;
}

export async function getSetupContext(): Promise<SetupContext> {
  const supabase = await createSupabaseServerClient();
  return { whatsappOn: await whatsappOn(supabase) };
}

export interface PasswordPageContext {
  email: string;
  firstName: string;
  username: string;
}

/** What the password must not contain, for the strength meter and the policy check. */
export async function getPasswordContext(): Promise<PasswordPageContext> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return { email: '', firstName: '', username: '' };
  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, username')
    .eq('id', user.id)
    .maybeSingle();
  return {
    email: user.email ?? '',
    firstName: profile?.display_name ?? '',
    username: profile?.username ?? '',
  };
}
