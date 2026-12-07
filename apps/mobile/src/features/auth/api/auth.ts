// First step: passwords, email codes, Apple and Google, sign-out.
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import type { SessionInfo } from '../model/types';
import { runBeforeSignOut } from '@/lib/signOutTasks';
import { kidEmail } from '../model/schemas';
import { check, client, unwrap } from './client';

function toInfo(session: Session | null): SessionInfo | null {
  return session ? { userId: session.user.id } : null;
}

export async function getSession(): Promise<SessionInfo | null> {
  return toInfo(unwrap(await client().auth.getSession()).session);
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

export async function signInAdult(email: string, password: string): Promise<void> {
  unwrap(await client().auth.signInWithPassword({ email, password }));
}

export async function signInKid(username: string, password: string): Promise<void> {
  unwrap(await client().auth.signInWithPassword({ email: kidEmail(username), password }));
}

/** Creates the parent account; Supabase then emails a 6-digit code. */
export async function signUpParent(email: string, password: string): Promise<void> {
  unwrap(await client().auth.signUp({ email, password }));
}

export async function verifyEmailCode(email: string, code: string): Promise<void> {
  unwrap(await client().auth.verifyOtp({ email, token: code, type: 'email' }));
}

export async function resendEmailCode(email: string): Promise<void> {
  check(await client().auth.resend({ type: 'signup', email }));
}

/** Sends the reset code. The answer is the same whether or not the email has an account. */
export async function sendResetCode(email: string): Promise<void> {
  check(await client().auth.resetPasswordForEmail(email));
}

/** Checks the reset code, sets the new password and signs out every other session. */
export async function resetPassword(email: string, code: string, password: string): Promise<void> {
  const auth = client().auth;
  unwrap(await auth.verifyOtp({ email, token: code, type: 'recovery' }));
  unwrap(await auth.updateUser({ password }));
  check(await auth.signOut({ scope: 'others' }));
}

export async function signOut(): Promise<void> {
  await runBeforeSignOut();
  check(await client().auth.signOut({ scope: 'local' }));
}
