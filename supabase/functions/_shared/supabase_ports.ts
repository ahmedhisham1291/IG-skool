// The real Store, AuthAdmin and token check, on supabase-js with the service role.
// The service role key exists only here, inside the functions.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Role } from '@ig-skool/shared';
import { AppError } from '@ig-skool/shared';
import type {
  AuditEntry,
  AuthAdmin,
  Consent,
  DeviceCode,
  Factor,
  KidSession,
  NewAuthUser,
  Profile,
  Store,
  TokenClaims,
  VerifyToken,
} from './ports.ts';

const PROFILE_COLUMNS = 'id, role, display_name, username, parent_id, deactivated_at';
const CODE_COLUMNS =
  'id, kid_id, created_by, code_hash, channel, expires_at, attempts, used_at, created_at';

export function serviceClient(url: string, serviceRoleKey: string): SupabaseClient {
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

function check<T>(result: { data: T; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`${what}: ${result.error.message}`);
  return result.data;
}

export class SupabaseStore implements Store {
  constructor(private readonly db: SupabaseClient) {}

  async getProfile(id: string): Promise<Profile | null> {
    const res = await this.db.from('profiles').select(PROFILE_COLUMNS).eq('id', id).maybeSingle();
    return check(res, 'profiles.select') as Profile | null;
  }

  async usernameExists(username: string): Promise<boolean> {
    const res = await this.db.from('profiles').select('id').eq('username', username).limit(1);
    return (check(res, 'profiles.username') ?? []).length > 0;
  }

  async listKids(parentId: string): Promise<Profile[]> {
    const res = await this.db
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('parent_id', parentId)
      .eq('role', 'kid');
    return (check(res, 'profiles.kids') ?? []) as Profile[];
  }

  async updateProfile(id: string, patch: { display_name?: string; role?: Role }): Promise<void> {
    check(await this.db.from('profiles').update(patch).eq('id', id), 'profiles.update');
  }

  async insertConsent(consent: Omit<Consent, 'id' | 'accepted_at'>): Promise<void> {
    check(await this.db.from('consents').insert(consent), 'consents.insert');
  }

  async getKidSession(kidId: string): Promise<KidSession | null> {
    const res = await this.db
      .from('kid_sessions')
      .select('kid_id, device_id, session_id, started_at')
      .eq('kid_id', kidId)
      .maybeSingle();
    return check(res, 'kid_sessions.select') as KidSession | null;
  }

  async upsertKidSession(session: KidSession): Promise<void> {
    check(
      await this.db.from('kid_sessions').upsert(session, { onConflict: 'kid_id' }),
      'kid_sessions.upsert',
    );
  }

  async latestCode(kidId: string): Promise<DeviceCode | null> {
    const res = await this.db
      .from('device_codes')
      .select(CODE_COLUMNS)
      .eq('kid_id', kidId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    return check(res, 'device_codes.latest') as DeviceCode | null;
  }

  async expireCodes(kidId: string, now: Date): Promise<void> {
    const iso = now.toISOString();
    check(
      await this.db
        .from('device_codes')
        .update({ expires_at: iso })
        .eq('kid_id', kidId)
        .is('used_at', null)
        .gt('expires_at', iso),
      'device_codes.expire',
    );
  }

  async insertCode(
    code: Omit<DeviceCode, 'id' | 'attempts' | 'used_at' | 'created_at'>,
  ): Promise<DeviceCode> {
    const res = await this.db.from('device_codes').insert(code).select(CODE_COLUMNS).single();
    return check(res, 'device_codes.insert') as DeviceCode;
  }

  async addCodeTry(id: string): Promise<number> {
    // Compare-and-set, so two wrong tries at once are both counted.
    for (let i = 0; i < 5; i++) {
      const cur = check(
        await this.db.from('device_codes').select('attempts').eq('id', id).single(),
        'device_codes.try',
      );
      const next = (cur as { attempts: number }).attempts + 1;
      const res = await this.db
        .from('device_codes')
        .update({ attempts: next })
        .eq('id', id)
        .eq('attempts', next - 1)
        .select('id');
      if ((check(res, 'device_codes.try') ?? []).length === 1) return next;
    }
    throw new Error('device_codes.try: too much contention');
  }

  async useCode(id: string, now: Date): Promise<boolean> {
    const res = await this.db
      .from('device_codes')
      .update({ used_at: now.toISOString() })
      .eq('id', id)
      .is('used_at', null)
      .select('id');
    return (check(res, 'device_codes.use') ?? []).length === 1;
  }

  async rateLimit(key: string, max: number, windowS: number): Promise<boolean> {
    const res = await this.db.rpc('check_rate_limit', { key, max, window_s: windowS });
    return check(res, 'check_rate_limit') === true;
  }

  async audit(entry: AuditEntry): Promise<void> {
    check(
      await this.db.from('audit_log').insert({ ...entry, data: entry.data ?? {} }),
      'audit_log.insert',
    );
  }

  async revokeSessions(userId: string, keep: string | null): Promise<void> {
    check(
      await this.db.rpc('revoke_sessions', { p_user: userId, p_keep: keep }),
      'revoke_sessions',
    );
  }
}

type AuthErr = { code?: string; message: string } | null;

function failOnAuthError(error: AuthErr, what: string): void {
  if (!error) return;
  if (error.code === 'weak_password')
    throw new AppError(
      'password_weak',
      'The password is on a list of leaked passwords or too weak.',
    );
  throw new Error(`${what}: ${error.code ?? error.message}`);
}

const TAKEN = new Set(['email_exists', 'user_already_exists', 'phone_exists']);

export class SupabaseAuthAdmin implements AuthAdmin {
  constructor(private readonly db: SupabaseClient) {}

  async createUser(user: NewAuthUser): Promise<{ id: string } | null> {
    const { data, error } = await this.db.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
      app_metadata: user.appMetadata,
    });
    if (error?.code && TAKEN.has(error.code)) return null;
    failOnAuthError(error, 'auth.createUser');
    return { id: data.user!.id };
  }

  async inviteUser(email: string, displayName: string): Promise<{ id: string } | null> {
    const { data, error } = await this.db.auth.admin.inviteUserByEmail(email, {
      data: { display_name: displayName },
    });
    if (error?.code && TAKEN.has(error.code)) return null;
    failOnAuthError(error, 'auth.invite');
    return { id: data.user!.id };
  }

  async updateUser(
    id: string,
    patch: { password?: string; appMetadata?: Record<string, string> },
  ): Promise<void> {
    const { error } = await this.db.auth.admin.updateUserById(id, {
      ...(patch.password === undefined ? {} : { password: patch.password }),
      ...(patch.appMetadata === undefined ? {} : { app_metadata: patch.appMetadata }),
    });
    failOnAuthError(error, 'auth.updateUser');
  }

  async deleteUser(id: string): Promise<void> {
    const { error } = await this.db.auth.admin.deleteUser(id);
    failOnAuthError(error, 'auth.deleteUser');
  }

  async getEmail(id: string): Promise<string | null> {
    const { data, error } = await this.db.auth.admin.getUserById(id);
    failOnAuthError(error, 'auth.getUser');
    return data.user?.email ?? null;
  }

  async listFactors(userId: string): Promise<Factor[]> {
    const { data, error } = await this.db.auth.admin.mfa.listFactors({ userId });
    failOnAuthError(error, 'auth.listFactors');
    // Phone factors carry `phone` in the response, which the Factor type does not declare.
    return (data?.factors ?? []).map((f) => ({
      id: f.id,
      type: f.factor_type,
      status: f.status,
      phone: (f as { phone?: string }).phone || null,
    }));
  }

  async deleteFactor(userId: string, factorId: string): Promise<void> {
    const { error } = await this.db.auth.admin.mfa.deleteFactor({ id: factorId, userId });
    failOnAuthError(error, 'auth.deleteFactor');
  }
}

/** Verifies an access token with Supabase Auth and returns its claims. */
export function tokenVerifier(db: SupabaseClient): VerifyToken {
  return async (token: string): Promise<TokenClaims | null> => {
    const { data, error } = await db.auth.getClaims(token);
    if (error || !data?.claims?.sub) return null;
    const c = data.claims as Record<string, unknown>;
    return {
      sub: String(c.sub),
      aal: typeof c.aal === 'string' ? c.aal : null,
      sessionId: typeof c.session_id === 'string' ? c.session_id : null,
      isAnonymous: c.is_anonymous === true,
    };
  };
}
