// What the sign-in pages need to know, read on the server.

import 'server-only';
import { env } from '@/lib/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { allMethods, methodsFrom, type Method } from '../model/factors';
import type { SecurityState } from '../model/security';
import { panelAccess, stepState } from './steps';

/** two-step-state of the signed-in user (adr 0026), or null when it cannot be read. */
async function readState() {
  const result = await stepState(await createSupabaseServerClient());
  return result.ok ? result.data : null;
}

/** Whether sign-in can work at all on this server. */
export function isSignInConfigured(): boolean {
  return env.supabase !== null;
}

/** Whether parents may use the web (PARENT_WEB, docs/adr/0122). */
export function areParentsWelcome(): boolean {
  return env.parentWeb;
}

/** The Turnstile site key, or null while Turnstile is off (no key configured). */
export function getTurnstileSiteKey(): string | null {
  return env.turnstile?.siteKey ?? null;
}

export interface VerifyContext {
  methods: Method[];
}

/** The confirmed second steps of the signed-in user that can be used now. */
export async function getVerifyContext(): Promise<VerifyContext> {
  const state = await readState();
  return { methods: state ? methodsFrom(state) : [] };
}

/** Every confirmed second step of the signed-in user, for the Security page. */
export async function getSecurityContext(): Promise<SecurityState> {
  const state = await readState();
  return {
    methods: state ? allMethods(state) : [],
    whatsappOn: state?.whatsapp_available ?? false,
    totpOn: state?.totp_available ?? false,
  };
}

export interface SetupContext {
  /** WhatsApp is offered only while the server offers it (Twilio Verify and its switch). */
  whatsappOn: boolean;
  /** The authenticator app is offered only while the server has SECOND_STEP_KEY. */
  totpOn: boolean;
  /** A parent gives the WhatsApp number first while it is offered, as in the phone app. */
  phoneFirst: boolean;
}

export async function getSetupContext(): Promise<SetupContext> {
  const supabase = await createSupabaseServerClient();
  const [state, access] = await Promise.all([readState(), panelAccess(supabase)]);
  return {
    phoneFirst: access?.role === 'parent',
    whatsappOn: state?.whatsapp_available ?? false,
    totpOn: state?.totp_available ?? true,
  };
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
