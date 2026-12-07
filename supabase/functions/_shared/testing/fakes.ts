// In-memory Store, AuthAdmin and token check for the Deno tests: two families, staff, and
// access tokens for strong and weak sessions of each person.
import type { Role } from '@ig-skool/shared';
import type { z } from 'zod';
import { MockCaptchaVerifier } from '../captcha.ts';
import { MockCodeSender } from '../code_sender.ts';
import { deviceKey } from '../codes.ts';
import { MockEmailSender } from '../email.ts';
import { createHandler, type Deps, type FunctionSpec } from '../handler.ts';
import { FakeSessions } from './fake_sessions.ts';
import { FakeLearning } from './fake_learning.ts';
import type {
  AuditEntry,
  AuthAdmin,
  Consent,
  Factor,
  KidCodeMatch,
  KidSession,
  KidSignInRecord,
  NewAuthUser,
  Profile,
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

export const PARENT1_PHONE = '201001234821';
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
  factors = new Map<string, Factor[]>();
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
    this.factors.set(IDS.parent1, [
      { id: 'f-phone', type: 'phone', status: 'verified', phone: PARENT1_PHONE },
      { id: 'f-totp', type: 'totp', status: 'verified', phone: null },
    ]);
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
      aal: kind === 'aal2' ? 'aal2' : 'aal1',
      sessionId: kind === 'session' ? (session ?? null) : '40000000-0000-4000-8000-000000000000',
      isAnonymous: false,
    });
  };

  // Store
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
  updateProfile(id: string, patch: { display_name?: string; role?: Role }) {
    const p = this.profiles.get(id);
    if (p) this.profiles.set(id, { ...p, ...patch });
    return Promise.resolve();
  }
  insertConsent(consent: Omit<Consent, 'id' | 'accepted_at'>) {
    this.consents.push({ id: newId(), accepted_at: this.clock.toISOString(), ...consent });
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
  issueCode(kidId: string, parentId: string, codeHash: string) {
    const now = this.clock.getTime();
    this.codes = this.codes.filter(
      (c) => !(c.kid_id === kidId && !c.used_at) && Date.parse(c.expires_at) >= now - 86_400_000,
    );
    if (this.codes.some((c) => !c.used_at && c.code_hash === codeHash)) {
      return Promise.resolve(null);
    }
    const expires_at = new Date(now + CODE_TTL_MS).toISOString();
    this.codes.push({
      id: newId(),
      kid_id: kidId,
      created_by: parentId,
      code_hash: codeHash,
      expires_at,
      used_at: null,
    });
    return Promise.resolve(expires_at);
  }
  /** The kid and the parent are active, as find_kid_code() and complete_kid_sign_in() check. */
  private familyActive(kidId: string): Profile | null {
    const kid = this.profiles.get(kidId);
    const parent = kid?.parent_id ? this.profiles.get(kid.parent_id) : undefined;
    if (!kid || kid.role !== 'kid' || kid.deactivated_at) return null;
    if (!parent || parent.role !== 'parent' || parent.deactivated_at) return null;
    return kid;
  }
  private live(c: FakeCode): boolean {
    return !c.used_at && Date.parse(c.expires_at) > this.clock.getTime();
  }
  findKidCode(codeHash: string): Promise<KidCodeMatch | null> {
    const row = this.codes.find((c) => c.code_hash === codeHash && this.live(c));
    const kid = row ? this.familyActive(row.kid_id) : null;
    if (!row || !kid || kid.parent_id !== row.created_by) return Promise.resolve(null);
    return Promise.resolve({
      code_id: row.id,
      kid_id: kid.id,
      kid_first_name: kid.display_name,
      parent_id: row.created_by,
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
    if (row && !this.events.some((e) => e.entity_id === codeId)) row.used_at = null;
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
  rateLimit(key: string, max: number) {
    const count = (this.rateCounts.get(key) ?? 0) + 1;
    this.rateCounts.set(key, count);
    return Promise.resolve(!this.rateLimitsExhausted && count <= max);
  }
  rateLimitCount(key: string) {
    return Promise.resolve(this.rateCounts.get(key) ?? 0);
  }
  releaseRateLimit(key: string) {
    this.rateCounts.set(key, Math.max(0, (this.rateCounts.get(key) ?? 0) - 1));
    return Promise.resolve();
  }
  audit(entry: AuditEntry) {
    this.auditLog.push(entry);
    return Promise.resolve();
  }
  sessionActive(_userId: string, sessionId: string) {
    return Promise.resolve(!this.endedSessions.has(sessionId));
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
  createUser(user: NewAuthUser) {
    if ([...this.emails.values()].includes(user.email)) return Promise.resolve(null);
    this.created.push({ ...user });
    const id = newId();
    const m = user.appMetadata;
    this.emails.set(id, user.email);
    this.appMetadata.set(id, { ...m });
    this.profiles.set(id, {
      id,
      role: (m.role ?? 'parent') as Role,
      display_name: m.display_name ?? null,
      username: m.username ?? null,
      parent_id: m.parent_id ?? null,
      deactivated_at: null,
    });
    return Promise.resolve({ id });
  }
  inviteUser(email: string, displayName: string) {
    if ([...this.emails.values()].includes(email)) return Promise.resolve(null);
    const id = newId();
    this.emails.set(id, email);
    this.invited.push(email);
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
    this.appMetadata.set(id, { ...this.appMetadata.get(id), ...patch.appMetadata });
    return Promise.resolve();
  }
  deleteUser(id: string) {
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
  listFactors(userId: string) {
    return Promise.resolve([...(this.factors.get(userId) ?? [])]);
  }
  deleteFactor(userId: string, factorId: string) {
    this.factors.set(
      userId,
      (this.factors.get(userId) ?? []).filter((f) => f.id !== factorId),
    );
    return Promise.resolve();
  }
}

export interface TestEnv {
  world: FakeWorld;
  learning: FakeLearning;
  deps: Deps;
  whatsapp: MockCodeSender;
  email: MockEmailSender;
  captcha: MockCaptchaVerifier;
  sessions: FakeSessions;
  errors: { event: string; data?: Record<string, unknown> }[];
}

export function setup(
  options: { whatsapp?: boolean; email?: boolean; captcha?: boolean } = {},
): TestEnv {
  const world = new FakeWorld();
  const learning = new FakeLearning(() => new Date(world.clock));
  const whatsapp = new MockCodeSender('246810');
  const email = new MockEmailSender();
  const captcha = new MockCaptchaVerifier();
  const errors: TestEnv['errors'] = [];
  const sessions = new FakeSessions();
  const deps: Deps = {
    store: world,
    learning,
    auth: world,
    verifyToken: world.verifyToken,
    sessions,
    codeSender: options.whatsapp === false ? null : whatsapp,
    captcha: options.captcha === true ? captcha : null,
    email: options.email === false ? null : email,
    codeSecret: 'test-secret',
    appName: 'IG Skool',
    now: () => new Date(world.clock),
    log: { error: (event, data) => errors.push({ event, data }) },
  };
  return { world, learning, deps, whatsapp, email, captcha, sessions, errors };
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
