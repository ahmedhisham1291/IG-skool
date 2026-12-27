// Creates a kid's session from the server (kid-sign-in, adr 0025): the service role makes a
// magic-link token for the kid's internal address, which is never emailed, and a second client
// with the publishable key exchanges its hash for a session at once, inside the function. The
// service role key never leaves the function, and the token is never logged.
//
// Auth limits /verify per client address (30 in 5 minutes by default), and every kid sign-in
// reaches Auth from the function's address. With a secret API key (sb_secret_, from
// AUTH_FORWARDING_KEY or the platform's SUPABASE_SECRET_KEYS) and IP forwarding on in the
// project, the exchange carries the kid's address in `sb-forwarded-for`, so the limit counts each
// kid's address (docs/SETUP.md, "Kid sign-in at scale"). Without the key all of them share the
// limit; the answer is to repair the forwarding, never to raise the limit, which is the brake on
// guessing Auth's own codes (docs/adr/0136). env.ts logs a missing key at start-up.
import { type EmailCodePurpose, isTurnstileFault } from '@ig-skool/shared';
import {
  createClient,
  type EmailOtpType,
  type GenerateLinkResponse,
  type SupabaseClient,
} from '@supabase/supabase-js';
import type { NewSession, SessionMinter, SignInCall, SignInRefusal } from './ports.ts';
import { serviceClient } from './supabase_ports.ts';
import { type FetchFn, TIME_LIMIT_MS, withTimeLimit } from './time_limit.ts';

/** The session id inside an access token, which Auth has just issued to us. */
export function sessionIdOf(accessToken: string): string {
  const payload = accessToken.split('.')[1] ?? '';
  const json = atob(
    payload
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(payload.length / 4) * 4, '='),
  );
  const claims: unknown = JSON.parse(json);
  const id = (claims as { session_id?: unknown }).session_id;
  if (typeof id !== 'string') throw new Error('kid-sign-in: no session id in the token');
  return id;
}

/** Both clients call Auth with a time limit, so a slow Auth cannot hold a kid's sign-in. */
export class SupabaseSessionMinter implements SessionMinter {
  private readonly admin: SupabaseClient;
  private readonly fetchFn: FetchFn;

  constructor(
    private readonly url: string,
    private readonly serviceRoleKey: string,
    private readonly anonKey: string,
    /** A secret API key (sb_secret_...); null: the exchange uses the publishable key. */
    private readonly forwardingKey: string | null = null,
    timeLimitMs: number = TIME_LIMIT_MS.auth,
    fetchFn: FetchFn = fetch,
  ) {
    this.fetchFn = withTimeLimit(fetchFn, timeLimitMs);
    this.admin = serviceClient(url, serviceRoleKey, { fetchFn: this.fetchFn });
  }

  private exchangeClient(clientIp: string | null): SupabaseClient {
    const auth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };
    if (this.forwardingKey && clientIp)
      return createClient(this.url, this.forwardingKey, {
        auth,
        global: { fetch: this.fetchFn, headers: { 'sb-forwarded-for': clientIp } },
      });
    return createClient(this.url, this.anonKey, { auth, global: { fetch: this.fetchFn } });
  }

  async create(email: string, clientIp: string | null): Promise<NewSession> {
    const link = await this.admin.auth.admin.generateLink({ type: 'magiclink', email });
    return this.exchange(link, clientIp);
  }

  async fromEmail(
    email: string,
    purpose: EmailCodePurpose,
    clientIp: string | null,
  ): Promise<NewSession | null> {
    if (purpose === 'reset') {
      const link = await this.admin.auth.admin.generateLink({ type: 'recovery', email });
      return this.exchange(link, clientIp);
    }
    // Auth wants a password for a new account. This one is known to nobody and ends with the
    // confirmation a moment later, as every password set before it does (docs/adr/0132).
    const password = `Aa!${crypto.randomUUID()}`;
    const link = await this.admin.auth.admin.generateLink({ type: 'signup', email, password });
    if (link.error?.code === 'email_exists' || link.error?.code === 'user_already_exists')
      return null;
    return this.exchange(link, clientIp);
  }

  /** The hash of a link that is never sent becomes a session at once, inside the function. */
  private async exchange(link: GenerateLinkResponse, clientIp: string | null): Promise<NewSession> {
    if (link.error || !link.data.properties?.hashed_token) {
      throw new Error(`auth.generateLink: ${link.error?.code ?? 'no token'}`);
    }
    const verified = await this.exchangeClient(clientIp).auth.verifyOtp({
      token_hash: link.data.properties.hashed_token,
      type: link.data.properties.verification_type as EmailOtpType,
    });
    const session = verified.data.session;
    if (verified.error || !session) {
      throw new Error(`auth.verifyOtp: ${verified.error?.code ?? 'no session'}`);
    }
    return {
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
      sessionId: sessionIdOf(session.access_token),
    };
  }

  /**
   * Auth asks a service-role call for no CAPTCHA pass, so the service role is used only when our
   * own function has checked the pass; otherwise the call goes out as any signed-out client's.
   */
  async signIn(
    email: string,
    password: string,
    { clientIp, captcha }: SignInCall,
  ): Promise<NewSession | SignInRefusal> {
    const auth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };
    const forwarded = captcha.checked && this.forwardingKey && clientIp;
    const key = captcha.checked ? (this.forwardingKey ?? this.serviceRoleKey) : this.anonKey;
    const client = createClient(this.url, key, {
      auth,
      global: {
        fetch: this.fetchFn,
        ...(forwarded ? { headers: { 'sb-forwarded-for': clientIp } } : {}),
      },
    });
    const options = captcha.checked ? {} : { captchaToken: captcha.token };
    const { data, error } = await client.auth.signInWithPassword({ email, password, options });
    if (error) {
      if (error.code === 'captcha_failed') {
        return isTurnstileFault(error.message) ? 'captcha_unavailable' : 'captcha_failed';
      }
      // Below 500 Auth has judged the account or the password; anything else is an outage.
      if (error.status !== undefined && error.status >= 400 && error.status < 500) return 'refused';
      throw new Error(`auth.signInWithPassword: ${error.code ?? 'failed'}`);
    }
    if (!data.session) return 'refused';
    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      sessionId: sessionIdOf(data.session.access_token),
    };
  }

  async end(accessToken: string): Promise<void> {
    const { error } = await this.admin.auth.admin.signOut(accessToken, 'local');
    if (error) throw new Error(`auth.signOut: ${error.code ?? 'failed'}`);
  }
}
