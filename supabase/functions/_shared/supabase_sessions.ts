// Creates a kid's session from the server (kid-sign-in, adr 0025): the service role makes a
// magic-link token for the kid's internal address, which is never emailed, and a second client
// with the publishable key exchanges its hash for a session at once, inside the function. The
// service role key never leaves the function, and the token is never logged.
import { createClient, type EmailOtpType, type SupabaseClient } from '@supabase/supabase-js';
import type { NewSession, SessionMinter } from './ports.ts';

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

export class SupabaseSessionMinter implements SessionMinter {
  constructor(
    private readonly admin: SupabaseClient,
    private readonly url: string,
    private readonly anonKey: string,
  ) {}

  private publicClient(): SupabaseClient {
    return createClient(this.url, this.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }

  async create(email: string): Promise<NewSession> {
    const link = await this.admin.auth.admin.generateLink({ type: 'magiclink', email });
    if (link.error || !link.data.properties?.hashed_token) {
      throw new Error(`auth.generateLink: ${link.error?.code ?? 'no token'}`);
    }
    const verified = await this.publicClient().auth.verifyOtp({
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

  async end(accessToken: string): Promise<void> {
    const { error } = await this.admin.auth.admin.signOut(accessToken, 'local');
    if (error) throw new Error(`auth.signOut: ${error.code ?? 'failed'}`);
  }
}
