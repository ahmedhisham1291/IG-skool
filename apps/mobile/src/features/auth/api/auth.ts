// First step: passwords, email codes, Apple and Google, sign-out.
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import {
  AppError,
  KID_AUTH_DOMAIN,
  emailCodeRequest,
  emailCodeSession,
  emailCodeStarted,
  type EmailCodePurpose,
  type EmailCodeRequest,
} from '@ig-skool/shared';
import type { SessionInfo } from '../model/types';
import { callFunction } from '@/lib/functions';
import { runBeforeSignOut } from '@/lib/signOutTasks';
import { keptSessionUserId, oneTimeClient, type AppSupabaseClient } from '@/lib/supabase';
import { toAuthError, toEmailCodeError } from './authErrors';
import { check, client, unwrap } from './client';
import { expectNewSession } from './mfa';
import { forgetSpentCode, startSession, startSessionOnce } from './spentCode';

function toInfo(session: Session | null): SessionInfo | null {
  if (!session) return null;
  const { id, email } = session.user;
  return email ? { userId: id, kid: email.endsWith(`@${KID_AUTH_DOMAIN}`) } : { userId: id };
}

/**
 * The session at start. When an expired access token could not be renewed for a passing reason
 * (no connection, Auth refusing for load), auth-js answers with an error but keeps the session:
 * the person stays signed in and the app waits for a later renewal (docs/adr/0077). Auth refusing
 * the refresh token itself removes the session, and then nothing is kept.
 */
export async function getSession(): Promise<SessionInfo | null> {
  const result = await client().auth.getSession();
  if (result.error && ['network', 'unavailable'].includes(toAuthError(result.error).code)) {
    const kept = await keptSessionUserId();
    if (kept) return { userId: kept };
  }
  return toInfo(unwrap(result).session);
}

export type SessionEvent = AuthChangeEvent;

/** Calls back on every change of the session; returns the unsubscribe function. */
export function onSessionChange(
  listener: (event: SessionEvent, session: SessionInfo | null) => void,
): () => void {
  const { data } = client().auth.onAuthStateChange((event, session) =>
    listener(event, toInfo(session)),
  );
  return () => data.subscription.unsubscribe();
}

// `captchaToken` is the Turnstile pass while Turnstile is on (Supabase Auth CAPTCHA checks it);
// undefined while it is off.

export async function signInAdult(
  email: string,
  password: string,
  captchaToken?: string,
): Promise<void> {
  const { auth } = client();
  expectNewSession(true);
  const result = await auth.signInWithPassword({
    email,
    password,
    options: { captchaToken },
  });
  if (result.error) expectNewSession(false);
  unwrap(result);
}

const pass = (captchaToken?: string) => (captchaToken ? { turnstile_token: captchaToken } : {});

/**
 * Sends the 6-digit code of a sign-up or a reset (docs/adr/0136). The answer is the same whether or
 * not the email has an account; the account of a sign-up is made only when its code is right.
 */
export async function sendEmailCode(
  purpose: EmailCodePurpose,
  email: string,
  captchaToken?: string,
): Promise<void> {
  const body = { action: 'start', purpose, email, ...pass(captchaToken) } as const;
  await callEmailCode(body, (data) => emailCodeStarted.parse(data));
}

async function callEmailCode<T>(body: EmailCodeRequest, parse: (data: unknown) => T): Promise<T> {
  client(); // An app without a server says "not set up", not that no email was sent.
  try {
    return await callFunction('email-code', emailCodeRequest.parse(body), { parse });
  } catch (error) {
    throw toEmailCodeError(error, body.purpose);
  }
}

/** A right code whose password was then refused or not set: the code is spent by then. */
let proven: {
  purpose: EmailCodePurpose;
  email: string;
  code: string;
  client: AppSupabaseClient;
} | null = null;

async function prove(
  purpose: EmailCodePurpose,
  email: string,
  code: string,
  captchaToken?: string,
): Promise<AppSupabaseClient> {
  if (proven?.purpose === purpose && proven.email === email && proven.code === code)
    return proven.client;
  proven = null;
  const fresh = oneTimeClient();
  if (!fresh) throw new AppError('not_configured', 'supabase is not configured');
  const body = { action: 'check', purpose, email, code, ...pass(captchaToken) } as const;
  await startSessionOnce(
    () => fresh,
    `${purpose}:${email}:${code}`,
    () => callEmailCode(body, (data) => emailCodeSession.parse(data)),
  );
  proven = { purpose, email, code, client: fresh };
  return fresh;
}

/**
 * Sets the password after a right code. The one in use already is as good: the mailbox is proven,
 * and it is what a second try finds after only a later step of the first one failed.
 */
async function setPassword(own: AppSupabaseClient, password: string): Promise<void> {
  const { error } = await own.auth.updateUser({ password });
  if (error && error.code !== 'same_password') throw toAuthError(error);
}

/**
 * Signs every other session out and signs in here with the session that has just proved itself.
 * The proof is kept until that is done, so a press after a lost connection goes on from it.
 */
async function enterWith(own: AppSupabaseClient): Promise<void> {
  check(await own.auth.signOut({ scope: 'others' }));
  const { session } = unwrap(await own.auth.getSession());
  if (!session) throw new AppError('unauthenticated', 'no session after the code');
  const { access_token, refresh_token } = session;
  await startSession(client(), { access_token, refresh_token });
  proven = null;
}

/**
 * The code from the sign-up email, with the password the parent has just typed. The server ends
 * every password typed before the address was confirmed, because anybody can sign up with somebody
 * else's (docs/adr/0132): so the account gets its password here, before this phone is signed in.
 */
export async function confirmSignUp(
  email: string,
  code: string,
  password: string,
  captchaToken?: string,
): Promise<void> {
  const own = await prove('sign_up', email, code, captchaToken);
  await setPassword(own, password);
  await enterWith(own);
}

/**
 * Checks the reset code, sets the new password, signs out every other session and signs in here.
 * Auth may refuse the password (leaked): the person then types another one
 * with the same code.
 */
export async function resetPassword(
  email: string,
  code: string,
  password: string,
  captchaToken?: string,
): Promise<void> {
  const own = await prove('reset', email, code, captchaToken);
  await setPassword(own, password);
  await enterWith(own);
}

/** A new password: Auth checks the current one; every other session then ends. */
export async function changePassword(current: string, password: string): Promise<void> {
  const auth = client().auth;
  unwrap(await auth.updateUser({ password, current_password: current }));
  check(await auth.signOut({ scope: 'others' }));
}

/** Sign-outs this app is doing itself; one that comes at any other time was done by the server. */
let signingOut = 0;
export function isSigningOut(): boolean {
  return signingOut > 0;
}

async function leaving(work: () => Promise<void>): Promise<void> {
  signingOut += 1;
  proven = null;
  forgetSpentCode();
  try {
    await work();
  } finally {
    signingOut -= 1;
  }
}

/** Ends every session of this person, this device's included. */
export async function signOutEverywhere(): Promise<void> {
  await leaving(async () => {
    await runBeforeSignOut();
    check(await client().auth.signOut({ scope: 'global' }));
  });
}

export async function signOut(): Promise<void> {
  await leaving(async () => {
    await runBeforeSignOut();
    check(await client().auth.signOut({ scope: 'local' }));
  });
}
