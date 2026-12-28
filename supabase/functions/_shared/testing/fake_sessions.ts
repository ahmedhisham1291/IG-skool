// Kid sign-in in the Deno tests: a fake of the session minter, and calls through the public
// handler that kid-sign-in uses.
import type { EmailCodePurpose } from '@ig-skool/shared';
import type { z } from 'zod';
import type { NewSession, SessionMinter, SignInCall, SignInRefusal } from '../ports.ts';
import { createPublicHandler, type PublicSpec } from '../public_handler.ts';
import type { Answer, TestEnv } from './fakes.ts';

/** Sessions made by kid-sign-in: tokens are invented phrases, never real-looking keys. */
export class FakeSessions implements SessionMinter {
  created: { email: string; session: NewSession; clientIp: string | null }[] = [];
  ended: string[] = [];
  /** Set to make Auth refuse the next sessions. */
  failing = false;

  create(email: string, clientIp: string | null): Promise<NewSession> {
    if (this.failing) return Promise.reject(new Error('auth.verifyOtp: otp_expired'));
    const n = this.created.length + 1;
    const session = {
      accessToken: `access token number ${n}`,
      refreshToken: `refresh token number ${n}`,
      sessionId: `60000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
    };
    this.created.push({ email, session, clientIp });
    return Promise.resolve(session);
  }

  /** Addresses confirmed by a code, with what it was for. */
  proven: { email: string; purpose: EmailCodePurpose }[] = [];

  fromEmail(
    email: string,
    purpose: EmailCodePurpose,
    clientIp: string | null,
  ): Promise<NewSession | null> {
    this.proven.push({ email, purpose });
    return this.create(email, clientIp);
  }

  /** Email and password pairs Auth accepts; every try is kept. */
  accounts = new Map<string, string>();
  tries: ({ email: string } & SignInCall)[] = [];
  /** Auth's own CAPTCHA is on: a call that names no checked pass needs this token. */
  authCaptcha: string | null = null;

  signIn(email: string, password: string, call: SignInCall): Promise<NewSession | SignInRefusal> {
    if (this.failing) return Promise.reject(new Error('auth.signInWithPassword: failed'));
    this.tries.push({ email, ...call });
    if (this.authCaptcha && !call.captcha.checked && call.captcha.token !== this.authCaptcha)
      return Promise.resolve('captcha_failed');
    if (this.accounts.get(email) !== password) return Promise.resolve('refused');
    return this.create(email, call.clientIp);
  }

  end(accessToken: string): Promise<void> {
    this.ended.push(accessToken);
    return Promise.resolve();
  }
}

/** Calls a function without a session (kid-sign-in) through its real handler. */
export async function callPublic<S extends z.ZodType, O>(
  spec: PublicSpec<S, O>,
  env: TestEnv,
  body: unknown,
  init: { headers?: Record<string, string>; rawBody?: string; method?: string } = {},
): Promise<Answer> {
  const handler = createPublicHandler(spec, () => env.deps);
  const method = init.method ?? 'POST';
  const res = await handler(
    new Request('http://localhost/fn', {
      method,
      headers: { 'content-type': 'application/json', ...init.headers },
      body: method === 'GET' ? undefined : (init.rawBody ?? JSON.stringify(body)),
    }),
  );
  return { status: res.status, body: await res.json() };
}
