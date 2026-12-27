// The data the account functions need, as small interfaces. `supabase_ports.ts` implements them
// with the service role; `testing/fakes.ts` implements them in memory for the Deno tests.
import type { EmailCodePurpose, Role } from '@ig-skool/shared';

export interface Profile {
  id: string;
  role: Role;
  display_name: string | null;
  username: string | null;
  parent_id: string | null;
  deactivated_at: string | null;
  /** A kid's school year (adr 0033); null for everyone else. */
  school_year?: number | null;
}

/** What a function may change in a profile. */
export interface ProfilePatch {
  display_name?: string;
  role?: Role;
  school_year?: number;
}

export interface Consent {
  id: string;
  parent_id: string;
  kid_id: string | null;
  text_version: string;
  accepted_at: string;
  /** `admin`: recorded by an administrator for the parent (adr 0130). */
  method: 'parent' | 'admin';
  /** The admin who recorded it; null when the parent accepted it. */
  recorded_by: string | null;
}

/** What record_new_kid() stores with a new kid; `by` is the parent or an admin. */
export interface NewKidRecord {
  by: string;
  school_year: number;
  consent_text_version: string;
}

/** The app_metadata a kid account is made with; the database takes `new_kid` out again. */
export interface KidAppMetadata {
  role: 'kid';
  username: string;
  parent_id: string;
  display_name: string;
  new_kid: NewKidRecord;
}

export interface KidSession {
  kid_id: string;
  device_id: string;
  session_id: string;
  started_at: string;
}

/** An unused, unexpired kid code whose kid and parent are active (find_kid_code() in SQL). */
export interface KidCodeMatch {
  code_id: string;
  kid_id: string;
  kid_first_name: string | null;
  parent_id: string;
}

export interface KidSignInRecord {
  codeId: string;
  kidId: string;
  deviceId: string;
  sessionId: string;
}

export interface AuditEntry {
  /** Null for the publishing workflow (content-publish), which acts without a user. */
  actor_id: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  data?: Record<string, unknown>;
}

/** One guard check of a function call (guard_call() in SQL). */
export interface GuardRequest {
  userId: string;
  sessionId: string;
  roles: readonly Role[];
  allowWeak: boolean;
  /** Each window counts under `<key>:<windowS>`. */
  key: string;
  limits: readonly { max: number; windowS: number }[];
}

export type GuardOutcome =
  | {
      outcome: 'ok';
      strong: boolean;
      role: Role;
      display_name: string | null;
      username: string | null;
    }
  | { outcome: 'unauthenticated' | 'forbidden' | 'weak_session' | 'rate_limited' };

export interface Store {
  /**
   * guard_call() in SQL, one round trip: an active profile, a live session and its strength, the
   * role, a strong session unless allowed weak, then the rate-limit windows. Stops at the first
   * failed check, so a refused call is not counted.
   */
  guard(request: GuardRequest): Promise<GuardOutcome>;
  getProfile(id: string): Promise<Profile | null>;
  usernameExists(username: string): Promise<boolean>;
  listKids(parentId: string): Promise<Profile[]>;
  /** Throws AppError `conflict` when it would move a parent with kids to another role. */
  updateProfile(id: string, patch: ProfilePatch): Promise<void>;

  /** The version of the current guardian consent text (`consent.guardian`), or null if unset. */
  currentConsentVersion(): Promise<string | null>;
  /** The kid this very request made at or after `since`, with its consent; null when none. */
  findNewKid(kid: KidAppMetadata, since: Date): Promise<{ id: string } | null>;

  getKidSession(kidId: string): Promise<KidSession | null>;
  upsertKidSession(session: KidSession): Promise<void>;

  deleteKidSession(kidId: string): Promise<void>;

  /**
   * issue_kid_code(): replaces the kid's unused codes with this one, with the audit row and, for
   * an admin's code, the parent's notice, all or nothing. Returns the expiry, or null when another unused code has the same hash (make a new code and try again).
   */
  issueCode(kidId: string, by: string, codeHash: string): Promise<string | null>;
  /**
   * Deletes the kid's unused codes, as issue_device_code() does before it makes a new one. A
   * code already used (a sign-in in flight) is left to use_kid_code() and complete_kid_sign_in().
   */
  cancelKidCodes(kidId: string): Promise<void>;
  findKidCode(codeHash: string): Promise<KidCodeMatch | null>;
  /**
   * use_kid_code(): marks the code used before a session is made; of parallel calls one wins.
   * False when it is used, expired, another kid's, or the kid or parent is not active.
   */
  useKidCode(codeId: string, kidId: string): Promise<boolean>;
  /**
   * restore_kid_code(): gives the code back when Auth could not make the session, unless the
   * parent made a newer code meanwhile (the kid has one unused code at most).
   */
  restoreKidCode(codeId: string): Promise<void>;
  /**
   * complete_kid_sign_in(): registers the session made with a used code and raises the parent's
   * notification, in one transaction. False when the kid or parent is no longer active.
   */
  completeKidSignIn(record: KidSignInRecord): Promise<boolean>;

  /** check_rate_limit(): counts this call and returns true while within the limit. */
  rateLimit(key: string, max: number, windowS: number): Promise<boolean>;
  /** rate_limit_count(): the count of a rateLimit key in its current window, not counting. */
  rateLimitCount(key: string, windowS: number): Promise<number>;
  /** release_rate_limit(): gives back one call of a rateLimit key in its current window. */
  releaseRateLimit(key: string, windowS: number): Promise<void>;
  audit(entry: AuditEntry): Promise<void>;
  /** session_strength(), the rule of strong_session(): null unless live and the user active. */
  sessionStrength(userId: string, sessionId: string): Promise<SessionStrength>;
  /** Removes Auth's own audit entries of deleted users (they hold emails). */
  purgeAuthAudit(userIds: string[]): Promise<void>;
  /** Signs the user out of every session but `keep`. */
  revokeSessions(userId: string, keep: string | null): Promise<void>;
}

/** null: no live session of an active user. */
export type SessionStrength = 'strong' | 'weak' | null;

/** A confirmed user without a password: kids never have one (adr 0025). */
export interface NewAuthUser {
  email: string;
  appMetadata: KidAppMetadata;
}

export type SetPasswordResult = 'ok' | 'weak' | 'leaked' | 'same';

export interface AuthAdmin {
  /**
   * Creates a confirmed kid. One transaction in the database makes the user, the profile, the
   * consent, the audit row, an admin's notice to the parent and the family's paid places, or
   * nothing (finish_new_kid(), adr 0130). Null when the email is taken.
   */
  createUser(user: NewAuthUser): Promise<{ id: string } | null>;
  /** Invites a user by email. Null when the email is taken. */
  inviteUser(
    email: string,
    displayName: string,
    /** Marks the link, so that the website can hold it back while the parent area is closed. */
    invitedAs?: 'parent',
  ): Promise<{ id: string } | null>;
  updateUser(id: string, patch: { appMetadata: Record<string, string> }): Promise<void>;
  /** Deletes the user; one that is already gone counts as deleted. */
  deleteUser(id: string): Promise<void>;
  getEmail(id: string): Promise<string | null>;
  /** Sets a new password for the user, after Auth's own checks (length, leaked passwords). */
  setPassword(id: string, password: string): Promise<SetPasswordResult>;
  /** Replaces the email by one that was proven. False when another account has it. */
  changeEmail(id: string, email: string): Promise<boolean>;
  /**
   * The account that has this email, if any: its role and whether the email is confirmed
   * (invite_target() in SQL). invite-teacher and invite-parent ask before inviting.
   */
  inviteTarget(email: string): Promise<InviteTarget | null>;
}

export interface InviteTarget {
  id: string;
  role: Role | null;
  confirmed: boolean;
  /** Made by an invitation, not by a person's own sign-up. */
  invited: boolean;
}

export interface NewSession {
  accessToken: string;
  refreshToken: string;
  sessionId: string;
}

export interface SignInCall {
  clientIp: string | null;
  /**
   * checked: our own function has verified (and so spent) the caller's Turnstile pass. Otherwise
   * the pass goes on to Auth, whose own CAPTCHA then decides: no setting skips both.
   */
  captcha: { checked: true } | { checked: false; token: string | undefined };
}

/** Why a password sign-in made no session. `captcha_unavailable`: the robot check itself failed. */
export type SignInRefusal = 'refused' | 'captcha_failed' | 'captcha_unavailable';

/** Creates and ends sessions from the server (kid-sign-in, phone-sign-in). */
export interface SessionMinter {
  /**
   * A new session of the user with this email. Throws when Auth refuses. `clientIp` is passed on
   * to Auth so that its per-address limit counts the kid's address, not the function's.
   */
  create(email: string, clientIp: string | null): Promise<NewSession>;
  /**
   * The first session after a right code by email (email-code), which confirms the address.
   * `sign_up` makes the account when there is none, without a usable password; null when the
   * address was confirmed in the meantime. `reset` may set a password without the current one.
   */
  fromEmail(
    email: string,
    purpose: EmailCodePurpose,
    clientIp: string | null,
  ): Promise<NewSession | null>;
  /**
   * The password sign-in of phone-sign-in, with the email its number stands for. `refused` is
   * every answer Auth gives about the account or the password: wrong, unknown, locked, unconfirmed.
   */
  signIn(email: string, password: string, call: SignInCall): Promise<NewSession | SignInRefusal>;
  /** Signs this one session out. */
  end(accessToken: string): Promise<void>;
}

/** Claims of a verified access token. */
export interface TokenClaims {
  sub: string;
  sessionId: string | null;
  isAnonymous: boolean;
}

/** Null: the token itself is refused. A check that could not be made rejects (token_verifier.ts). */
export type VerifyToken = (token: string) => Promise<TokenClaims | null>;
