// In-memory Store, AuthAdmin and token check for the Deno tests: two families, staff, and
// access tokens for strong and weak sessions of each person.
import { AppError, MAX_KIDS_PER_FAMILY, type Role } from '@ig-skool/shared';
import type { z } from 'zod';
import { MockCaptchaVerifier } from '../captcha.ts';
import { MockCodeSender } from '../code_sender.ts';
import { deviceKey } from '../codes.ts';
import { MockEmailSender } from '../email.ts';
import { createHandler, type Deps, type FunctionSpec } from '../handler.ts';
import { FakeSessions } from './fake_sessions.ts';
import { FakeSteps, STRONG_SESSION } from './fake_steps.ts';
import { importStepKey, sealSecret } from '../step_crypto.ts';
import { FakeLearning } from './fake_learning.ts';
import { FakeBilling } from './fake_billing.ts';
import { FakeWebBilling } from './fake_web_billing.ts';
import { MockWebPaymentProvider } from '../web_payment_mock.ts';
import type {
  AuditEntry,
  AuthAdmin,
  Consent,
  GuardOutcome,
  GuardRequest,
  KidAppMetadata,
  KidCodeMatch,
  KidSession,
  NewKidRecord,
  KidSignInRecord,
  NewAuthUser,
  Profile,
  ProfilePatch,
  SessionStrength,
  SetPasswordResult,
  Store,
  TokenClaims,
} from '../ports.ts';

/** A row of device_codes. */
export interface FakeCode {
  id: string;
  kid_id: string;
  created_by: string;
  code_hash: string;
  expires_at: string;
  used_at: string | null;
}

const CODE_TTL_MS = 10 * 60 * 1000;

export const IDS = {
  admin: '10000000-0000-4000-8000-000000000001',
  editor: '10000000-0000-4000-8000-000000000002',
  teacher: '10000000-0000-4000-8000-000000000003',
  parent1: '10000000-0000-4000-8000-000000000005',
  parent2: '10000000-0000-4000-8000-000000000006',
  kid1: '10000000-0000-4000-8000-000000000007',
  kid2: '10000000-0000-4000-8000-000000000008',
  kid3: '10000000-0000-4000-8000-000000000009',
} as const;
export type Person = keyof typeof IDS;

export const PARENT1_PHONE = '+201001234821';
/** The session id of `<person>:aal2` tokens (verified) and `<person>:aal1` tokens (first step). */
export { STRONG_SESSION };
export const WEAK_SESSION = '40000000-0000-4000-8000-000000000001';
/** SECOND_STEP_KEY of the tests: 32 bytes of plain words, not a real key. */
export const TEST_STEP_KEY_B64 = btoa('a fixed test key for unit tests!');
export const TEST_STEP_KEY = await importStepKey(TEST_STEP_KEY_B64);
/** parent1's authenticator secret: the RFC 6238 test secret. */
export const PARENT1_TOTP_SECRET = new TextEncoder().encode('12345678901234567890');
const PARENT1_TOTP_SEALED = await sealSecret(
  TEST_STEP_KEY,
  '10000000-0000-4000-8000-000000000005',
  PARENT1_TOTP_SECRET,
);
/** The mock provider's webhook key in the tests: a phrase, not a secret. */
export const MOCK_PROVIDER_SECRET = 'the mock provider signs with this phrase';
export const PANEL_ORIGIN = 'https://panel.example.test';
export const KID1_SESSION = '30000000-0000-4000-8000-000000000001';
export const KID1_DEVICE = 'device-kid1-registered-0001';
/** What kid_sessions holds for KID1_DEVICE. */
export const KID1_DEVICE_KEY = await deviceKey(KID1_DEVICE);
export const T0 = new Date('2026-12-06T12:00:00Z');

let nextId = 0;
function newId(): string {
  nextId++;
  return `90000000-0000-4000-8000-${String(nextId).padStart(12, '0')}`;
}

export class FakeWorld implements Store, AuthAdmin {
  profiles = new Map<string, Profile>();
  emails = new Map<string, string>();
  appMetadata = new Map<string, Record<string, string>>();
  /** parent_sessions; a parent without a row is on the session the test signs in with. */
  parentSessions = new Map<string, string>();
  /** `${user}|${session}` of verified_sessions rows. */
  verified = new Set<string>();
  /** Adults whose `aal2` test session was signed out or reset; every other one is verified. */
  forgotten = new Set<string>();
  /** app_settings by key. */
  settings = new Map<string, unknown>([
    ['free_period', true],
    ['feature.whatsapp_codes', true],
    ['feature.teachers', true],
    ['feature.parent_invites', true],
    ['consent.guardian', { version: 'v1', text: 'I am the guardian and I agree.' }],
  ]);
  consents: Consent[] = [];
  kidSessions = new Map<string, KidSession>();
  codes: FakeCode[] = [];
  /** notification_events raised: kind and entity. */
  events: { kind: string; entity_id: string }[] = [];
  auditLog: AuditEntry[] = [];
  revoked: { userId: string; keep: string | null }[] = [];
  /** Sessions signed out or revoked: their tokens still verify, but the guard refuses them. */
  endedSessions = new Set<string>();
  purgedAuthAudit: string[] = [];
  invited: string[] = [];
  /** Users whose email is not confirmed yet (an invite not opened, a sign-up without its code). */
  unconfirmed = new Set<string>();
  /** Writes that fail as a broken connection would (a write that fails halfway). */
  failing = new Set<'updateUser' | 'updateProfile' | 'deleteUser'>();
  /** What createUser was given, as Auth would receive it. */
  created: NewAuthUser[] = [];
  rateCounts = new Map<string, number>();
  /** Set to make check_rate_limit refuse every call. */
  rateLimitsExhausted = false;
  clock = new Date(T0);

  constructor() {
    const add = (p: Person, role: Role, extra: Partial<Profile> = {}) => {
      this.profiles.set(IDS[p], {
        id: IDS[p],
        role,
        display_name: p,
        username: null,
        parent_id: null,
        deactivated_at: null,
        ...extra,
      });
      this.emails.set(IDS[p], `${p}@example.com`);
    };
    add('admin', 'admin');
    add('editor', 'editor');
    add('teacher', 'teacher');
    add('parent1', 'parent');
    add('parent2', 'parent');
    add('kid1', 'kid', { username: 'kid_one', display_name: 'Laila', parent_id: IDS.parent1 });
    add('kid2', 'kid', { username: 'kid_two', display_name: 'Omar', parent_id: IDS.parent1 });
    add('kid3', 'kid', { username: 'kid_three', display_name: 'Nour', parent_id: IDS.parent2 });
    this.kidSessions.set(IDS.kid1, {
      kid_id: IDS.kid1,
      device_id: KID1_DEVICE_KEY,
      session_id: KID1_SESSION,
      started_at: T0.toISOString(),
    });
  }

  // Tokens: `<person>:aal2`, `<person>:aal1` or `<person>:session:<session id>`.
  verifyToken = (token: string): Promise<TokenClaims | null> => {
    const [person, kind, session] = token.split(':');
    const id = IDS[person as Person] ?? [...this.profiles.keys()].find((k) => k === person);
    if (!id) return Promise.resolve(null);
    return Promise.resolve({
      sub: id,
      sessionId:
        kind === 'session' ? (session ?? null) : kind === 'aal2' ? STRONG_SESSION : WEAK_SESSION,
      isAnonymous: false,
    });
  };

  // Store
  /** guard_call(): the same checks in the same order, on the fakes below. */
  async guard(r: GuardRequest): Promise<GuardOutcome> {
    const p = this.profiles.get(r.userId);
    if (!p || p.deactivated_at) return { outcome: 'unauthenticated' };
    const strength = await this.sessionStrength(r.userId, r.sessionId);
    if (strength === null) return { outcome: 'unauthenticated' };
    if (!r.roles.includes(p.role)) return { outcome: 'forbidden' };
    if (strength !== 'strong' && !r.allowWeak) return { outcome: 'weak_session' };
    for (const limit of r.limits)
      if (!(await this.rateLimit(`${r.key}:${limit.windowS}`, limit.max, limit.windowS)))
        return { outcome: 'rate_limited' };
    return {
      outcome: 'ok',
      strong: strength === 'strong',
      role: p.role,
      display_name: p.display_name,
      username: p.username,
    };
  }
  getProfile(id: string) {
    const p = this.profiles.get(id);
    return Promise.resolve(p ? { ...p } : null);
  }
  usernameExists(username: string) {
    return Promise.resolve([...this.profiles.values()].some((p) => p.username === username));
  }
  listKids(parentId: string) {
    return Promise.resolve(
      [...this.profiles.values()].filter((p) => p.role === 'kid' && p.parent_id === parentId),
    );
  }
  updateProfile(id: string, patch: ProfilePatch) {
    if (this.failing.has('updateProfile')) return Promise.reject(new Error('profiles.update'));
    const p = this.profiles.get(id);
    const hasKids = [...this.profiles.values()].some((k) => k.role === 'kid' && k.parent_id === id);
    if (p && patch.role && patch.role !== p.role && hasKids)
      return Promise.reject(new AppError('conflict'));
    if (p) this.profiles.set(id, { ...p, ...patch });
    return Promise.resolve();
  }
  currentConsentVersion() {
    const value = this.settings.get('consent.guardian') as { version?: string } | undefined;
    return Promise.resolve(value?.version ?? null);
  }
  findNewKid({ new_kid, ...kid }: KidAppMetadata, since: Date) {
    const recordedBy = new_kid.by === kid.parent_id ? null : new_kid.by;
    const consent = this.consents.find((c) => {
      const p = this.profiles.get(c.kid_id ?? '');
      return (
        p?.role === 'kid' &&
        p.username === kid.username &&
        p.display_name === kid.display_name &&
        p.parent_id === kid.parent_id &&
        p.school_year === new_kid.school_year &&
        c.parent_id === kid.parent_id &&
        c.text_version === new_kid.consent_text_version &&
        c.recorded_by === recordedBy &&
        c.accepted_at >= since.toISOString()
      );
    });
    return Promise.resolve(consent?.kid_id ? { id: consent.kid_id } : null);
  }
  /** record_new_kid(), which the database calls while Auth makes the user (createUser). */
  recordNewKid(kidId: string, kid: NewKidRecord) {
    const profile = this.profiles.get(kidId)!;
    const parent_id = profile.parent_id!;
    const own = parent_id === kid.by;
    profile.school_year = kid.school_year;
    this.consents.push({
      id: newId(),
      accepted_at: this.clock.toISOString(),
      parent_id,
      kid_id: kidId,
      text_version: kid.consent_text_version,
      method: own ? 'parent' : 'admin',
      recorded_by: own ? null : kid.by,
    });
    this.auditLog.push({
      actor_id: kid.by,
      action: own ? 'kid.create' : 'kid.create_for_parent',
      entity: 'profiles',
      entity_id: kidId,
      data: {
        consent_text_version: kid.consent_text_version,
        school_year: kid.school_year,
        ...(own ? {} : { parent_id }),
      },
    });
    if (!own) this.events.push({ kind: 'kid_added', entity_id: kidId });
    return Promise.resolve();
  }
  getKidSession(kidId: string) {
    const s = this.kidSessions.get(kidId);
    return Promise.resolve(s ? { ...s } : null);
  }
  upsertKidSession(session: KidSession) {
    this.kidSessions.set(session.kid_id, { ...session });
    return Promise.resolve();
  }
  deleteKidSession(kidId: string) {
    this.kidSessions.delete(kidId);
    return Promise.resolve();
  }
  cancelKidCodes(kidId: string) {
    this.codes = this.codes.filter((c) => !(c.kid_id === kidId && !c.used_at));
    return Promise.resolve();
  }
  async issueCode(kidId: string, by: string, codeHash: string) {
    const now = this.clock.getTime();
    const clash = this.codes.some(
      (c) => c.kid_id !== kidId && !c.used_at && c.code_hash === codeHash,
    );
    if (clash) return null;
    await this.cancelKidCodes(kidId);
    this.codes = this.codes.filter((c) => Date.parse(c.expires_at) >= now - 86_400_000);
    const expires_at = new Date(now + CODE_TTL_MS).toISOString();
    this.codes.push({
      id: newId(),
      kid_id: kidId,
      created_by: by,
      code_hash: codeHash,
      expires_at,
      used_at: null,
    });
    const own = this.profiles.get(kidId)?.parent_id === by;
    this.auditLog.push({
      actor_id: by,
      action: own ? 'device_code.create' : 'device_code.create_for_parent',
      entity: 'profiles',
      entity_id: kidId,
    });
    if (!own) this.events.push({ kind: 'kid_code_made', entity_id: kidId });
    return expires_at;
  }
  /** The kid and the parent are active, as find_kid_code() and complete_kid_sign_in() check. */
  private familyActive(kidId: string): Profile | null {
    const kid = this.profiles.get(kidId);
    const parent = kid?.parent_id ? this.profiles.get(kid.parent_id) : undefined;
    if (!kid || kid.role !== 'kid' || kid.deactivated_at) return null;
    if (!parent || !['parent', 'admin'].includes(parent.role) || parent.deactivated_at) return null;
    return kid;
  }
  private live(c: FakeCode): boolean {
    return !c.used_at && Date.parse(c.expires_at) > this.clock.getTime();
  }
  findKidCode(codeHash: string): Promise<KidCodeMatch | null> {
    const row = this.codes.find((c) => c.code_hash === codeHash && this.live(c));
    const kid = row ? this.familyActive(row.kid_id) : null;
    const maker = this.profiles.get(row?.created_by ?? '');
    if (!row || !kid?.parent_id || !maker || maker.deactivated_at) return Promise.resolve(null);
    if (kid.parent_id !== maker.id && maker.role !== 'admin') return Promise.resolve(null);
    return Promise.resolve({
      code_id: row.id,
      kid_id: kid.id,
      kid_first_name: kid.display_name,
      parent_id: kid.parent_id,
    });
  }
  useKidCode(codeId: string, kidId: string) {
    const row = this.codes.find((c) => c.id === codeId && c.kid_id === kidId);
    if (!row || !this.live(row) || !this.familyActive(kidId)) return Promise.resolve(false);
    row.used_at = this.clock.toISOString();
    return Promise.resolve(true);
  }
  restoreKidCode(codeId: string) {
    const row = this.codes.find((c) => c.id === codeId);
    const newer = this.codes.some((c) => c.kid_id === row?.kid_id && !c.used_at);
    if (row && !newer && !this.events.some((e) => e.entity_id === codeId)) row.used_at = null;
    return Promise.resolve();
  }
  completeKidSignIn(r: KidSignInRecord) {
    const row = this.codes.find((c) => c.id === r.codeId && c.kid_id === r.kidId);
    if (!row?.used_at || !this.familyActive(r.kidId)) return Promise.resolve(false);
    this.kidSessions.set(r.kidId, {
      kid_id: r.kidId,
      device_id: r.deviceId,
      session_id: r.sessionId,
      started_at: this.clock.toISOString(),
    });
    this.events.push({ kind: 'kid_signed_in', entity_id: r.codeId });
    return Promise.resolve(true);
  }
  /** Set to count each window separately by the clock, as check_rate_limit() does. */
  windowedRateLimits = false;
  rateLimit(rawKey: string, max: number, windowS: number) {
    const key = this.windowedRateLimits
      ? `${rawKey}@${Math.floor(this.clock.getTime() / 1000 / windowS)}`
      : rawKey;
    const count = (this.rateCounts.get(key) ?? 0) + 1;
    this.rateCounts.set(key, count);
    return Promise.resolve(!this.rateLimitsExhausted && count <= max);
  }
  rateLimitCount(key: string) {
    return Promise.resolve(this.rateCounts.get(key) ?? 0);
  }
  releaseRateLimit(rawKey: string, windowS: number) {
    const key = this.windowedRateLimits
      ? `${rawKey}@${Math.floor(this.clock.getTime() / 1000 / windowS)}`
      : rawKey;
    this.rateCounts.set(key, Math.max(0, (this.rateCounts.get(key) ?? 0) - 1));
    return Promise.resolve();
  }
  audit(entry: AuditEntry) {
    this.auditLog.push(entry);
    return Promise.resolve();
  }
  sessionStrength(userId: string, sessionId: string): Promise<SessionStrength> {
    const p = this.profiles.get(userId);
    if (!p || p.deactivated_at || this.endedSessions.has(sessionId)) return Promise.resolve(null);
    if (p.role === 'kid') {
      const registered = this.kidSessions.get(userId)?.session_id === sessionId;
      return Promise.resolve(registered ? 'strong' : 'weak');
    }
    const verified =
      this.verified.has(`${userId}|${sessionId}`) ||
      (sessionId === STRONG_SESSION && !this.forgotten.has(userId));
    if (p.role === 'parent') {
      const mine = this.parentSessions.get(userId);
      if (mine !== undefined && mine !== sessionId) return Promise.resolve('weak');
      if (this.settings.get('feature.parent_second_step') === false && mine === sessionId)
        return Promise.resolve('strong');
    }
    return Promise.resolve(verified ? 'strong' : 'weak');
  }
  purgeAuthAudit(userIds: string[]) {
    this.purgedAuthAudit.push(...userIds);
    return Promise.resolve();
  }
  revokeSessions(userId: string, keep: string | null) {
    this.revoked.push({ userId, keep });
    return Promise.resolve();
  }

  // AuthAdmin
  /** recompute_family_access(), the last step of a new kid in a parent's family. */
  settleFamily: (parentId: string) => Promise<unknown> = () => Promise.resolve();
  /** One transaction, as in the database: the kid with its consent and all, or nothing. */
  async createUser(user: NewAuthUser): Promise<{ id: string } | null> {
    if ([...this.emails.values()].includes(user.email)) return null;
    const { new_kid, ...m } = user.appMetadata;
    // The family kid limit of check_family_kid_limit(): Auth answers a database error.
    const siblings = [...this.profiles.values()].filter(
      (p) => p.role === 'kid' && p.parent_id === m.parent_id,
    );
    const limited = this.profiles.get(m.parent_id)?.role !== 'admin';
    const max = this.settings.get('family.max_kids');
    if (limited && siblings.length >= (typeof max === 'number' ? max : MAX_KIDS_PER_FAMILY)) {
      throw new Error('Database error creating new user');
    }
    this.created.push({ ...user });
    const id = newId();
    this.emails.set(id, user.email);
    this.appMetadata.set(id, { ...m });
    this.profiles.set(id, {
      id,
      role: m.role,
      display_name: m.display_name,
      username: m.username,
      parent_id: m.parent_id,
      deactivated_at: null,
    });
    try {
      await this.recordNewKid(id, new_kid);
      if (limited) await this.settleFamily(m.parent_id);
    } catch (error) {
      for (const rows of [this.emails, this.appMetadata, this.profiles]) rows.delete(id);
      this.consents = this.consents.filter((c) => c.kid_id !== id);
      this.auditLog = this.auditLog.filter((e) => e.entity_id !== id);
      this.events = this.events.filter((e) => e.entity_id !== id);
      throw error;
    }
    return { id };
  }
  /** As Auth does: a confirmed address is refused; an unconfirmed one is invited again. */
  inviteUser(email: string, displayName: string) {
    const known = [...this.emails].find(([, e]) => e === email)?.[0];
    if (known && !this.unconfirmed.has(known)) return Promise.resolve(null);
    this.invited.push(email);
    if (known) return Promise.resolve({ id: known });
    const id = newId();
    this.emails.set(id, email);
    this.unconfirmed.add(id);
    this.profiles.set(id, {
      id,
      role: 'parent',
      display_name: displayName,
      username: null,
      parent_id: null,
      deactivated_at: null,
    });
    return Promise.resolve({ id });
  }
  updateUser(id: string, patch: { appMetadata: Record<string, string> }) {
    if (this.failing.has('updateUser')) return Promise.reject(new Error('auth.updateUser'));
    this.appMetadata.set(id, { ...this.appMetadata.get(id), ...patch.appMetadata });
    return Promise.resolve();
  }
  deleteUser(id: string) {
    if (this.failing.has('deleteUser')) return Promise.reject(new Error('auth.deleteUser'));
    // The database cascades from the user to the profile, kids' profiles and their rows.
    this.profiles.delete(id);
    this.emails.delete(id);
    for (const [kid, p] of this.profiles) if (p.parent_id === id) this.profiles.delete(kid);
    this.kidSessions.delete(id);
    return Promise.resolve();
  }
  getEmail(id: string) {
    return Promise.resolve(this.emails.get(id) ?? null);
  }
  /** Passwords set by a function, by user. */
  passwords = new Map<string, string>();
  /** What Auth answers for a password it refuses. */
  refusedPasswords = new Map<string, SetPasswordResult>();
  setPassword(id: string, password: string): Promise<SetPasswordResult> {
    const refused = this.refusedPasswords.get(password);
    if (!refused) this.passwords.set(id, password);
    return Promise.resolve(refused ?? 'ok');
  }
  changeEmail(id: string, email: string) {
    if ([...this.emails].some(([other, e]) => other !== id && e === email))
      return Promise.resolve(false);
    this.emails.set(id, email);
    return Promise.resolve(true);
  }
  inviteTarget(email: string) {
    const id = [...this.emails].find(([, e]) => e.toLowerCase() === email.toLowerCase())?.[0];
    if (!id) return Promise.resolve(null);
    const role = this.profiles.get(id)?.role ?? null;
    return Promise.resolve({
      id,
      role,
      confirmed: !this.unconfirmed.has(id),
      invited: this.invited.includes(email.toLowerCase()),
    });
  }
  /** A user who signed up or was made elsewhere and has not confirmed the email yet. */
  addUnconfirmed(email: string, role: Role): string {
    const id = newId();
    this.emails.set(id, email);
    this.unconfirmed.add(id);
    this.appMetadata.set(id, { role });
    this.profiles.set(id, {
      id,
      role,
      display_name: 'Pending',
      username: null,
      parent_id: null,
      deactivated_at: null,
    });
    return id;
  }
}

export interface TestEnv {
  world: FakeWorld;
  steps: FakeSteps;
  learning: FakeLearning;
  billing: FakeBilling;
  webBilling: FakeWebBilling;
  /** The mock provider; set as deps.webPayments only with `webPayments: true`. */
  provider: MockWebPaymentProvider;
  deps: Deps;
  whatsapp: MockCodeSender;
  /** The Verify service of reset codes. */
  resetCodes: MockCodeSender;
  email: MockEmailSender;
  captcha: MockCaptchaVerifier;
  sessions: FakeSessions;
  errors: { event: string; data?: Record<string, unknown> }[];
}

export function setup(
  options: {
    whatsapp?: boolean;
    email?: boolean;
    captcha?: boolean;
    totp?: boolean;
    countryCodes?: string[];
    review?: { email: string; code: string };
    /** Sets up the web payment route with the mock provider. */
    webPayments?: boolean;
  } = {},
): TestEnv {
  const world = new FakeWorld();
  const steps = new FakeSteps(world);
  // parent1 has both methods; the other adults have none yet.
  steps.whatsapp.set(IDS.parent1, {
    phone_e164: PARENT1_PHONE,
    verified_at: T0.toISOString(),
    pending_phone_e164: null,
    pending_expires_at: null,
  });
  steps.totp.set(IDS.parent1, {
    secret_enc: PARENT1_TOTP_SEALED,
    confirmed_at: T0.toISOString(),
    last_step: null,
    pending_secret_enc: null,
    pending_expires_at: null,
  });
  const learning = new FakeLearning(() => new Date(world.clock));
  const billing = new FakeBilling(world);
  world.settleFamily = (parentId) => billing.recomputeFamily(parentId);
  const webBilling = new FakeWebBilling(world);
  const provider = new MockWebPaymentProvider(MOCK_PROVIDER_SECRET, () => new Date(world.clock));
  const whatsapp = new MockCodeSender('246810');
  const resetCodes = new MockCodeSender('135790');
  const email = new MockEmailSender();
  const captcha = new MockCaptchaVerifier();
  const errors: TestEnv['errors'] = [];
  const sessions = new FakeSessions();
  const deps: Deps = {
    store: world,
    steps,
    secondStep: {
      key: options.totp === false ? null : Promise.resolve(TEST_STEP_KEY),
      countryCodes: options.countryCodes ?? null,
      review: options.review ?? null,
    },
    learning,
    billing,
    webBilling,
    webPayments: options.webPayments
      ? { provider, environment: 'sandbox', returnOrigin: PANEL_ORIGIN }
      : null,
    auth: world,
    verifyToken: world.verifyToken,
    sessions,
    codeSender: options.whatsapp === false ? null : whatsapp,
    resetCodeSender: options.whatsapp === false ? null : resetCodes,
    captcha: options.captcha === true ? captcha : null,
    email: options.email === false ? null : email,
    codeSecret: 'test-secret',
    appName: 'IG-Skool',
    now: () => new Date(world.clock),
    log: { error: (event, data) => errors.push({ event, data }) },
  };
  return {
    world,
    steps,
    learning,
    billing,
    webBilling,
    provider,
    deps,
    whatsapp,
    resetCodes,
    email,
    captcha,
    sessions,
    errors,
  };
}

export interface Answer {
  status: number;
  body: { data?: Record<string, unknown>; error?: { code: string; message: string } };
}

/** Calls a function through its real handler, as a client would. */
export async function call<S extends z.ZodType, O>(
  spec: FunctionSpec<S, O>,
  env: TestEnv,
  token: string | null,
  body: unknown,
  init: { method?: string; rawBody?: string } = {},
): Promise<Answer> {
  const handler = createHandler(spec, () => env.deps);
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const method = init.method ?? 'POST';
  const res = await handler(
    new Request('http://localhost/fn', {
      method,
      headers,
      body: method === 'GET' ? undefined : (init.rawBody ?? JSON.stringify(body)),
    }),
  );
  return { status: res.status, body: await res.json() };
}

export function advance(env: TestEnv, ms: number): void {
  env.world.clock = new Date(env.world.clock.getTime() + ms);
}
