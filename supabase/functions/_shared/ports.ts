// The data the account functions need, as small interfaces. `supabase_ports.ts` implements them
// with the service role; `testing/fakes.ts` implements them in memory for the Deno tests.
import type { Role } from '@ig-skool/shared';

export interface Profile {
  id: string;
  role: Role;
  display_name: string | null;
  username: string | null;
  parent_id: string | null;
  deactivated_at: string | null;
}

export interface Consent {
  id: string;
  parent_id: string;
  kid_id: string | null;
  text_version: string;
  accepted_at: string;
}

export interface KidSession {
  kid_id: string;
  device_id: string;
  session_id: string;
  started_at: string;
}

export type CodeChannel = 'app' | 'whatsapp';

export interface DeviceCode {
  id: string;
  kid_id: string;
  created_by: string;
  code_hash: string | null;
  channel: CodeChannel;
  expires_at: string;
  attempts: number;
  used_at: string | null;
  created_at: string;
}

export interface AuditEntry {
  actor_id: string;
  action: string;
  entity: string;
  entity_id: string | null;
  data?: Record<string, unknown>;
}

export interface Store {
  getProfile(id: string): Promise<Profile | null>;
  usernameExists(username: string): Promise<boolean>;
  listKids(parentId: string): Promise<Profile[]>;
  updateProfile(id: string, patch: { display_name?: string; role?: Role }): Promise<void>;

  insertConsent(consent: Omit<Consent, 'id' | 'accepted_at'>): Promise<void>;

  getKidSession(kidId: string): Promise<KidSession | null>;
  upsertKidSession(session: KidSession): Promise<void>;

  latestCode(kidId: string): Promise<DeviceCode | null>;
  /** Ends every unused, unexpired code of the kid, so only the newest one works. */
  expireCodes(kidId: string, now: Date): Promise<void>;
  insertCode(
    code: Omit<DeviceCode, 'id' | 'attempts' | 'used_at' | 'created_at'>,
  ): Promise<DeviceCode>;
  /**
   * Takes one try of the code before it is checked, atomically, so parallel guesses each use one.
   * Returns the tries used so far, or null when the code is used, expired or out of tries.
   */
  claimCodeTry(id: string, max: number): Promise<number | null>;
  /** Marks the code used. False when it was used meanwhile. */
  useCode(id: string, now: Date): Promise<boolean>;

  /** check_rate_limit(): counts this call and returns true while within the limit. */
  rateLimit(key: string, max: number, windowS: number): Promise<boolean>;
  audit(entry: AuditEntry): Promise<void>;
  /** True while the session is live in auth.sessions (not signed out, revoked or timed out). */
  sessionActive(userId: string, sessionId: string): Promise<boolean>;
  /** Removes Auth's own audit entries of deleted users (they hold emails). */
  purgeAuthAudit(userIds: string[]): Promise<void>;
  /** Signs the user out of every session but `keep`. */
  revokeSessions(userId: string, keep: string | null): Promise<void>;
}

export interface Factor {
  id: string;
  type: string;
  status: string;
  phone: string | null;
}

export interface NewAuthUser {
  email: string;
  password: string;
  appMetadata: Record<string, string>;
}

export interface AuthAdmin {
  /** Creates a confirmed user. Null when the email is taken. */
  createUser(user: NewAuthUser): Promise<{ id: string } | null>;
  /** Invites a user by email. Null when the email is taken. */
  inviteUser(email: string, displayName: string): Promise<{ id: string } | null>;
  updateUser(
    id: string,
    patch: { password?: string; appMetadata?: Record<string, string> },
  ): Promise<void>;
  deleteUser(id: string): Promise<void>;
  getEmail(id: string): Promise<string | null>;
  listFactors(userId: string): Promise<Factor[]>;
  deleteFactor(userId: string, factorId: string): Promise<void>;
}

/** Claims of a verified access token. */
export interface TokenClaims {
  sub: string;
  aal: string | null;
  sessionId: string | null;
  isAnonymous: boolean;
}

export type VerifyToken = (token: string) => Promise<TokenClaims | null>;
