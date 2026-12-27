// The real Store and AuthAdmin, on supabase-js with the service role.
// The service role key exists only here, inside the functions.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppError, SETTING_KEYS, guardianConsentSchema, isRole, type Role } from '@ig-skool/shared';
import type {
  AuditEntry,
  AuthAdmin,
  GuardOutcome,
  GuardRequest,
  InviteTarget,
  KidAppMetadata,
  KidCodeMatch,
  KidSession,
  KidSignInRecord,
  NewAuthUser,
  Profile,
  ProfilePatch,
  SessionStrength,
  SetPasswordResult,
  Store,
} from './ports.ts';
import { type ServiceLimits, type ServiceTier, serviceFetch } from './service_limit.ts';
import type { FetchFn } from './time_limit.ts';

const PROFILE_COLUMNS = 'id, role, display_name, username, parent_id, deactivated_at, school_year';

export interface ServiceClientOptions {
  /** `request` (the default) or `job`: which calls get the long limit (service_limit.ts). */
  tier?: ServiceTier;
  /** The fetch under the limit; the tests pass a fake one and tiny limits. */
  fetchFn?: FetchFn;
  limitsMs?: ServiceLimits;
}

/** The service role client. Every call it makes has a time limit (service_limit.ts). */
export function serviceClient(
  url: string,
  serviceRoleKey: string,
  options: ServiceClientOptions = {},
): SupabaseClient {
  const fetchFn = serviceFetch(options.tier ?? 'request', options.fetchFn, options.limitsMs);
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: fetchFn },
  });
}

export function check<T>(result: { data: T; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`${what}: ${result.error.message}`);
  return result.data;
}

export class SupabaseStore implements Store {
  constructor(private readonly db: SupabaseClient) {}

  async guard(r: GuardRequest): Promise<GuardOutcome> {
    const res = await this.db.rpc('guard_call', {
      p_user: r.userId,
      p_session: r.sessionId,
      p_roles: [...r.roles],
      p_allow_weak: r.allowWeak,
      p_key: r.key,
      p_limits: r.limits.map((l) => ({ max: l.max, window_s: l.windowS })),
    });
    const answer = check(res, 'guard_call') as Record<string, unknown> | null;
    const outcome = answer?.outcome;
    if (outcome === 'ok')
      return {
        outcome,
        strong: answer?.strong === true,
        role: answer?.role as Role,
        display_name: (answer?.display_name as string | null) ?? null,
        username: (answer?.username as string | null) ?? null,
      };
    if (
      outcome === 'unauthenticated' ||
      outcome === 'forbidden' ||
      outcome === 'weak_session' ||
      outcome === 'rate_limited'
    )
      return { outcome };
    throw new Error('guard_call: no answer');
  }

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

  async updateProfile(id: string, patch: ProfilePatch): Promise<void> {
    const res = await this.db.from('profiles').update(patch).eq('id', id);
    // profiles_parent_keeps_role: a parent with kids stays a parent.
    if (res.error?.code === 'IG003') throw new AppError('conflict');
    check(res, 'profiles.update');
  }

  async currentConsentVersion(): Promise<string | null> {
    const res = await this.db
      .from('app_settings')
      .select('value')
      .eq('key', SETTING_KEYS.guardianConsent)
      .maybeSingle();
    const parsed = guardianConsentSchema.safeParse(check(res, 'app_settings.select')?.value);
    return parsed.success ? parsed.data.version : null;
  }

  async findNewKid(kid: KidAppMetadata, since: Date): Promise<{ id: string } | null> {
    const { by, school_year, consent_text_version } = kid.new_kid;
    const query = this.db
      .from('consents')
      .select('kid:profiles!consents_kid_id_fkey!inner(id)')
      .eq('parent_id', kid.parent_id)
      .eq('text_version', consent_text_version)
      .gte('accepted_at', since.toISOString())
      .eq('kid.role', kid.role)
      .eq('kid.parent_id', kid.parent_id)
      .eq('kid.username', kid.username)
      .eq('kid.display_name', kid.display_name)
      .eq('kid.school_year', school_year);
    const res = await (
      by === kid.parent_id ? query.is('recorded_by', null) : query.eq('recorded_by', by)
    ).limit(1);
    const rows = (check(res, 'consents.new_kid') ?? []) as unknown as { kid: { id: string } }[];
    return rows[0]?.kid ?? null;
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

  async deleteKidSession(kidId: string): Promise<void> {
    check(await this.db.from('kid_sessions').delete().eq('kid_id', kidId), 'kid_sessions.delete');
  }

  async issueCode(kidId: string, by: string, codeHash: string): Promise<string | null> {
    const res = await this.db.rpc('issue_kid_code', {
      p_kid: kidId,
      p_by: by,
      p_hash: codeHash,
    });
    const expires = check(res, 'issue_kid_code') as string | null;
    return expires ? new Date(expires).toISOString() : null;
  }

  async cancelKidCodes(kidId: string): Promise<void> {
    check(
      await this.db.from('device_codes').delete().eq('kid_id', kidId).is('used_at', null),
      'device_codes.cancel',
    );
  }

  async findKidCode(codeHash: string): Promise<KidCodeMatch | null> {
    const res = await this.db.rpc('find_kid_code', { p_hash: codeHash });
    const rows = (check(res, 'find_kid_code') ?? []) as KidCodeMatch[];
    return rows[0] ?? null;
  }

  async useKidCode(codeId: string, kidId: string): Promise<boolean> {
    const res = await this.db.rpc('use_kid_code', { p_code: codeId, p_kid: kidId });
    return check(res, 'use_kid_code') === true;
  }

  async restoreKidCode(codeId: string): Promise<void> {
    check(await this.db.rpc('restore_kid_code', { p_code: codeId }), 'restore_kid_code');
  }

  async completeKidSignIn(r: KidSignInRecord): Promise<boolean> {
    const res = await this.db.rpc('complete_kid_sign_in', {
      p_code: r.codeId,
      p_kid: r.kidId,
      p_device: r.deviceId,
      p_session: r.sessionId,
    });
    return check(res, 'complete_kid_sign_in') === true;
  }

  async rateLimit(key: string, max: number, windowS: number): Promise<boolean> {
    const res = await this.db.rpc('check_rate_limit', { key, max, window_s: windowS });
    return check(res, 'check_rate_limit') === true;
  }

  async rateLimitCount(key: string, windowS: number): Promise<number> {
    const res = await this.db.rpc('rate_limit_count', { p_key: key, p_window_s: windowS });
    return Number(check(res, 'rate_limit_count') ?? 0);
  }

  async releaseRateLimit(key: string, windowS: number): Promise<void> {
    check(
      await this.db.rpc('release_rate_limit', { p_key: key, p_window_s: windowS }),
      'release_rate_limit',
    );
  }

  async audit(entry: AuditEntry): Promise<void> {
    check(
      await this.db.from('audit_log').insert({ ...entry, data: entry.data ?? {} }),
      'audit_log.insert',
    );
  }

  async sessionStrength(userId: string, sessionId: string): Promise<SessionStrength> {
    const res = await this.db.rpc('session_strength', {
      p_user: userId,
      p_session: sessionId,
    });
    const value = check(res, 'session_strength');
    return value === 'strong' || value === 'weak' ? value : null;
  }

  async purgeAuthAudit(userIds: string[]): Promise<void> {
    check(await this.db.rpc('purge_auth_audit', { p_users: userIds }), 'purge_auth_audit');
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
  throw new Error(`${what}: ${error.code ?? error.message}`);
}

/** Auth's answer (404) for an id it has no user for. */
const USER_GONE = 'user_not_found';
const TAKEN = new Set(['email_exists', 'user_already_exists', 'phone_exists']);

export class SupabaseAuthAdmin implements AuthAdmin {
  constructor(private readonly db: SupabaseClient) {}

  async createUser(user: NewAuthUser): Promise<{ id: string } | null> {
    const { data, error } = await this.db.auth.admin.createUser({
      email: user.email,
      email_confirm: true,
      app_metadata: user.appMetadata,
    });
    if (error?.code && TAKEN.has(error.code)) return null;
    failOnAuthError(error, 'auth.createUser');
    return { id: data.user!.id };
  }

  async inviteUser(
    email: string,
    displayName: string,
    invitedAs?: 'parent',
  ): Promise<{ id: string } | null> {
    const { data, error } = await this.db.auth.admin.inviteUserByEmail(email, {
      // `invited_as` marks the link in supabase/templates/invite.html; it gives no right.
      data: { display_name: displayName, ...(invitedAs ? { invited_as: invitedAs } : {}) },
    });
    if (error?.code && TAKEN.has(error.code)) return null;
    failOnAuthError(error, 'auth.invite');
    return { id: data.user!.id };
  }

  async updateUser(id: string, patch: { appMetadata: Record<string, string> }): Promise<void> {
    const { error } = await this.db.auth.admin.updateUserById(id, {
      app_metadata: patch.appMetadata,
    });
    failOnAuthError(error, 'auth.updateUser');
  }

  async deleteUser(id: string): Promise<void> {
    const { error } = await this.db.auth.admin.deleteUser(id);
    // Every caller wants the user gone, so a user an earlier or parallel call deleted is a success.
    if (error?.code === USER_GONE) return;
    failOnAuthError(error, 'auth.deleteUser');
  }

  async getEmail(id: string): Promise<string | null> {
    const { data, error } = await this.db.auth.admin.getUserById(id);
    failOnAuthError(error, 'auth.getUser');
    return data.user?.email ?? null;
  }

  async setPassword(id: string, password: string): Promise<SetPasswordResult> {
    const { error } = await this.db.auth.admin.updateUserById(id, { password });
    if (error?.code === 'weak_password') {
      const reasons = (error as { reasons?: readonly string[] }).reasons;
      return reasons?.includes('pwned') ? 'leaked' : 'weak';
    }
    if (error?.code === 'same_password') return 'same';
    failOnAuthError(error, 'auth.setPassword');
    return 'ok';
  }

  async changeEmail(id: string, email: string): Promise<boolean> {
    const { error } = await this.db.auth.admin.updateUserById(id, { email, email_confirm: true });
    if (error?.code && TAKEN.has(error.code)) return false;
    failOnAuthError(error, 'auth.changeEmail');
    return true;
  }

  async inviteTarget(email: string): Promise<InviteTarget | null> {
    const res = await this.db.rpc('invite_target', { p_email: email });
    const row = (check(res, 'invite_target') as InviteTargetRow[] | null)?.[0];
    if (!row) return null;
    return {
      id: row.user_id,
      role: isRole(row.role) ? row.role : null,
      confirmed: row.confirmed,
      invited: row.invited,
    };
  }
}

interface InviteTargetRow {
  user_id: string;
  role: string | null;
  confirmed: boolean;
  invited: boolean;
}
