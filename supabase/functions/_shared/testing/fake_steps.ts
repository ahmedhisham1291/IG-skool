// In-memory StepStore for the Deno tests, with the rules of the SQL functions of migration
// 20261210090000: the first-only rule, never the last method, a TOTP step used once, and the
// lock after 5 wrong codes for 10 minutes.
import {
  type AccountNoticeKind,
  AppError,
  featureKey,
  type FeatureName,
  isFeatureOn,
  readFeatureSwitches,
  type Role,
} from '@ig-skool/shared';
import type { AuditEntry } from '../ports.ts';
import type {
  EmailChange,
  EmailCodeTry,
  ParentClaim,
  StepMethod,
  StepStore,
  TotpStep,
  TryResult,
  WhatsappStep,
} from '../step_ports.ts';

/** The session id of `<person>:aal2` test tokens, verified unless signed out or reset. */
export const STRONG_SESSION = '40000000-0000-4000-8000-000000000002';
const LOCK_MS = 10 * 60 * 1000;
const MAX_WRONG = 5;

export interface StepWorld {
  clock: Date;
  /** `${user}|${session}` of verified sessions. */
  verified: Set<string>;
  forgotten: Set<string>;
  endedSessions: Set<string>;
  settings: Map<string, unknown>;
  /** The one session of a parent (parent_sessions). */
  parentSessions: Map<string, string>;
  profiles: Map<string, { id: string; role: Role; deactivated_at: string | null }>;
  revokeSessions(userId: string, keep: string | null): Promise<void>;
  audit(entry: AuditEntry): Promise<void>;
}

export class FakeSteps implements StepStore {
  whatsapp = new Map<string, WhatsappStep>();
  totp = new Map<string, TotpStep>();
  wrong = new Map<string, number>();
  locks = new Map<string, number>();

  constructor(private readonly world: StepWorld) {}

  private now(): number {
    return this.world.clock.getTime();
  }

  getWhatsapp(userId: string) {
    const row = this.whatsapp.get(userId);
    return Promise.resolve(row ? { ...row } : null);
  }

  setWhatsappPending(userId: string, phone: string, expiresAt: string) {
    const row = this.whatsapp.get(userId) ?? {
      phone_e164: null,
      verified_at: null,
      pending_phone_e164: null,
      pending_expires_at: null,
    };
    this.whatsapp.set(userId, { ...row, pending_phone_e164: phone, pending_expires_at: expiresAt });
    return Promise.resolve();
  }

  getTotp(userId: string) {
    const row = this.totp.get(userId);
    return Promise.resolve(row ? { ...row } : null);
  }

  setTotpPending(userId: string, secretEnc: string, expiresAt: string) {
    const row = this.totp.get(userId) ?? {
      secret_enc: null,
      confirmed_at: null,
      last_step: null,
      pending_secret_enc: null,
      pending_expires_at: null,
    };
    this.totp.set(userId, { ...row, pending_secret_enc: secretEnc, pending_expires_at: expiresAt });
    return Promise.resolve();
  }

  private has(userId: string): { whatsapp: boolean; totp: boolean } {
    return {
      whatsapp: this.whatsapp.get(userId)?.verified_at != null,
      totp: this.totp.get(userId)?.confirmed_at != null,
    };
  }

  confirm(
    userId: string,
    method: StepMethod,
    firstOnly: boolean,
    lastStep: number | null,
    pending: string,
  ) {
    const has = this.has(userId);
    if (firstOnly && (has.whatsapp || has.totp)) return Promise.resolve(false);
    const at = this.world.clock.toISOString();
    if (method === 'whatsapp') {
      const row = this.whatsapp.get(userId);
      if (
        row?.pending_phone_e164 !== pending ||
        Date.parse(row.pending_expires_at ?? '') <= this.now()
      ) {
        return Promise.resolve(false);
      }
      for (const [other, theirs] of this.whatsapp) {
        if (other !== userId && theirs.phone_e164 === pending) {
          return Promise.reject(new AppError('phone_taken'));
        }
      }
      this.whatsapp.set(userId, {
        phone_e164: pending,
        verified_at: at,
        pending_phone_e164: null,
        pending_expires_at: null,
      });
    } else {
      const row = this.totp.get(userId);
      if (
        row?.pending_secret_enc !== pending ||
        Date.parse(row.pending_expires_at ?? '') <= this.now()
      ) {
        return Promise.resolve(false);
      }
      this.totp.set(userId, {
        secret_enc: pending,
        confirmed_at: at,
        last_step: lastStep,
        pending_secret_enc: null,
        pending_expires_at: null,
      });
    }
    return Promise.resolve(true);
  }

  remove(userId: string, method: StepMethod) {
    const has = this.has(userId);
    if (!(has.whatsapp && has.totp)) return Promise.resolve(false);
    if (method === 'whatsapp') this.whatsapp.delete(userId);
    else this.totp.delete(userId);
    return Promise.resolve(true);
  }

  useTotpStep(userId: string, step: number) {
    const row = this.totp.get(userId);
    if (!row?.confirmed_at || (row.last_step !== null && row.last_step >= step)) {
      return Promise.resolve(false);
    }
    row.last_step = step;
    return Promise.resolve(true);
  }

  locked(userId: string, method: StepMethod) {
    const since = this.locks.get(`${userId}|${method}`);
    return Promise.resolve(since !== undefined && this.now() - since < LOCK_MS);
  }

  async tryCode(userId: string, method: StepMethod, valid: boolean): Promise<TryResult> {
    const key = `${userId}|${method}`;
    if (await this.locked(userId, method)) return 'locked';
    if (valid) {
      this.wrong.delete(key);
      return 'ok';
    }
    const count = (this.wrong.get(key) ?? 0) + 1;
    this.wrong.set(key, count);
    if (count >= MAX_WRONG) {
      this.wrong.delete(key);
      this.locks.set(key, this.now());
      return 'locked';
    }
    return 'wrong';
  }

  /** Sessions that began with a code sent by email. */
  emailSessions = new Set<string>();
  notes: { userId: string; kind: AccountNoticeKind; data: Record<string, unknown> }[] = [];
  tickets = new Map<string, { hash: string; expiresAt: string }>();
  emailChanges = new Map<string, EmailChange>();

  /** email_codes, with the rules of try_email_code(). */
  emailCodes = new Map<
    string,
    {
      hash: string | null;
      spent: string | null;
      spentBy: string | null;
      expires: number;
      wrong: number;
      wrongAt: number;
      lockedUntil: number;
    }
  >();

  emailCodeLockedFor(account: string) {
    const until = this.emailCodes.get(account)?.lockedUntil ?? 0;
    return Promise.resolve(Math.max(0, Math.ceil((until - this.now()) / 1000)));
  }

  async saveEmailCode(account: string, codeHash: string, expiresAt: string) {
    if ((await this.emailCodeLockedFor(account)) > 0) return false;
    const old = this.emailCodes.get(account);
    const { wrong, wrongAt } = old && !old.spent ? old : { wrong: 0, wrongAt: 0 };
    this.emailCodes.set(account, {
      hash: codeHash,
      spent: null,
      spentBy: null,
      expires: Date.parse(expiresAt),
      wrong,
      wrongAt,
      lockedUntil: old?.lockedUntil ?? 0,
    });
    return true;
  }

  async tryEmailCode(account: string, codeHash: string, tryId: string): Promise<EmailCodeTry> {
    const answer = (result: EmailCodeTry['result'], lockedForS = 0, justLocked = false) => ({
      result,
      justLocked,
      lockedForS,
    });
    const lockedForS = await this.emailCodeLockedFor(account);
    if (lockedForS > 0) return answer('locked', lockedForS);
    const row = this.emailCodes.get(account);
    if (!row?.hash || row.expires <= this.now()) return answer('expired');
    if (row.hash === codeHash) {
      Object.assign(row, { hash: null, spent: codeHash, spentBy: tryId });
      return answer('ok');
    }
    const wrong = 1 + (this.now() - row.wrongAt < 24 * 60 * 60_000 ? row.wrong : 0);
    if (wrong < 3) {
      Object.assign(row, { wrong, wrongAt: this.now() });
      return answer('wrong');
    }
    Object.assign(row, { hash: null, wrong: 0, lockedUntil: this.now() + 15 * 60_000 });
    return answer('locked', 900, true);
  }

  async restoreEmailCode(account: string, codeHash: string, tryId: string) {
    const row = this.emailCodes.get(account);
    if (row?.spent !== codeHash || row.spentBy !== tryId || row.expires <= this.now()) return false;
    if ((await this.emailCodeLockedFor(account)) > 0) return false;
    Object.assign(row, { hash: codeHash, spent: null });
    return true;
  }

  findParentByPhone(phone: string) {
    const found = [...this.whatsapp].find(([, w]) => w.verified_at && w.phone_e164 === phone)?.[0];
    const p = found ? this.world.profiles.get(found) : undefined;
    return Promise.resolve(p?.role === 'parent' && !p.deactivated_at ? p.id : null);
  }

  provedEmail(_userId: string, sessionId: string) {
    return Promise.resolve(this.emailSessions.has(sessionId));
  }

  noteChange(userId: string, kind: AccountNoticeKind, data: Record<string, unknown> = {}) {
    this.notes.push({ userId, kind, data });
    return Promise.resolve();
  }

  saveResetTicket(userId: string, hash: string, expiresAt: string) {
    this.tickets.set(userId, { hash, expiresAt });
    return Promise.resolve();
  }

  findResetTicket(hash: string) {
    const row = [...this.tickets].find(
      ([, t]) => t.hash === hash && Date.parse(t.expiresAt) > this.now(),
    );
    return Promise.resolve(row?.[0] ?? null);
  }

  deleteResetTicket(userId: string) {
    this.tickets.delete(userId);
    return Promise.resolve();
  }

  saveEmailChange(userId: string, change: EmailChange) {
    this.emailChanges.set(userId, { ...change });
    return Promise.resolve();
  }

  getEmailChange(userId: string) {
    return Promise.resolve(this.emailChanges.get(userId) ?? null);
  }

  deleteEmailChange(userId: string) {
    this.emailChanges.delete(userId);
    return Promise.resolve();
  }

  markVerified(sessionId: string, userId: string) {
    this.world.verified.add(`${userId}|${sessionId}`);
    return Promise.resolve();
  }

  endSession(userId: string, sessionId: string) {
    this.world.verified.delete(`${userId}|${sessionId}`);
    if (sessionId === STRONG_SESSION) this.world.forgotten.add(userId);
    this.world.endedSessions.add(sessionId);
    return Promise.resolve();
  }

  /** One transaction, as in the database: the sessions, the methods and the audit row, or nothing. */
  async resetSecondStep(userId: string, adminId: string) {
    await this.world.revokeSessions(userId, null);
    const has = this.has(userId);
    const removed: StepMethod[] = [];
    if (has.whatsapp) removed.push('whatsapp');
    if (has.totp) removed.push('totp');
    this.whatsapp.delete(userId);
    this.totp.delete(userId);
    this.world.forgotten.add(userId);
    for (const entry of [...this.world.verified]) {
      if (entry.startsWith(`${userId}|`)) this.world.verified.delete(entry);
    }
    await this.world.audit({
      actor_id: adminId,
      action: 'user.reset_two_step',
      entity: 'profiles',
      entity_id: userId,
      data: { removed_methods: removed },
    });
  }

  featureOn(name: FeatureName) {
    const rows = [{ key: featureKey(name), value: this.world.settings.get(featureKey(name)) }];
    return Promise.resolve(isFeatureOn(readFeatureSwitches(rows), name));
  }

  /** Parents whose email is not confirmed. */
  unconfirmed = new Set<string>();
  claims: ParentClaim[] = [];

  async parentSessionProven(parentId: string, sessionId: string) {
    if (await this.featureOn('parent_second_step'))
      return this.world.verified.has(`${parentId}|${sessionId}`);
    return !this.unconfirmed.has(parentId);
  }

  async claimParentSession(claim: ParentClaim) {
    if (!(await this.parentSessionProven(claim.parentId, claim.sessionId))) return false;
    this.claims.push(claim);
    this.world.parentSessions.set(claim.parentId, claim.sessionId);
    return true;
  }
}
