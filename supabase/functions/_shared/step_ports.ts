// The data of the adults' second step (adr 0026), as one small interface. `supabase_steps.ts`
// implements it with the service role on the SQL functions of migration 20261210090000;
// `testing/fake_steps.ts` implements it in memory for the Deno tests.
import type { AccountNoticeKind, FeatureName, SecondStepMethod } from '@ig-skool/shared';

export type StepMethod = SecondStepMethod;

export interface ParentClaim {
  parentId: string;
  sessionId: string;
  /** The hash of the device id, as kid_sessions keeps it. */
  device: string;
  platform: 'app' | 'web';
}

export interface WhatsappStep {
  phone_e164: string | null;
  verified_at: string | null;
  pending_phone_e164: string | null;
  pending_expires_at: string | null;
}

export interface TotpStep {
  secret_enc: string | null;
  confirmed_at: string | null;
  last_step: number | null;
  pending_secret_enc: string | null;
  pending_expires_at: string | null;
}

/** What one checked code did to the lock: still fine, counted as wrong, or locked. */
export type TryResult = 'ok' | 'wrong' | 'locked';

export interface EmailChange {
  new_email: string;
  code_hash: string;
  expires_at: string;
}

/** try_email_code() in SQL. */
export interface EmailCodeTry {
  result: 'ok' | 'wrong' | 'locked' | 'expired';
  justLocked: boolean;
  lockedForS: number;
}

export interface StepStore {
  getWhatsapp(userId: string): Promise<WhatsappStep | null>;
  /** Keeps a number being set up, replacing an older pending one. */
  setWhatsappPending(userId: string, phone: string, expiresAt: string): Promise<void>;
  getTotp(userId: string): Promise<TotpStep | null>;
  setTotpPending(userId: string, secretEnc: string, expiresAt: string): Promise<void>;
  /**
   * confirm_second_step(): the pending number or secret becomes the confirmed one, only while it
   * is still `pending` (the value whose code was checked, F-17). With `firstOnly`, only while the
   * user has no confirmed method. False when nothing matching is pending or the rule refuses.
   * Throws `phone_taken` when the number is the verified one of another account.
   */
  confirm(
    userId: string,
    method: StepMethod,
    firstOnly: boolean,
    lastStep: number | null,
    pending: string,
  ): Promise<boolean>;
  /** remove_second_step(): false when it is the user's last method or not there. */
  remove(userId: string, method: StepMethod): Promise<boolean>;
  /** use_totp_step(): false when this step or a later one was used already. */
  useTotpStep(userId: string, step: number): Promise<boolean>;
  locked(userId: string, method: StepMethod): Promise<boolean>;
  /** second_step_try(): counts a checked code; 5 wrong lock the method for 10 minutes. */
  tryCode(userId: string, method: StepMethod, valid: boolean): Promise<TryResult>;
  /** find_parent_by_phone(): the active parent whose verified number this is. */
  findParentByPhone(phone: string): Promise<string | null>;
  /** session_proved_email(): this session began, in the last hour, with a code sent by email. */
  provedEmail(userId: string, sessionId: string): Promise<boolean>;
  /** note_account_change(): audit_log, and a notice to the person (inbox, push, email). */
  noteChange(
    userId: string,
    kind: AccountNoticeKind,
    data?: Record<string, unknown>,
  ): Promise<void>;
  /** Keeps a ticket's hash, replacing the account's older one. */
  saveResetTicket(userId: string, ticketHash: string, expiresAt: string): Promise<void>;
  /** The account of an unexpired ticket. */
  findResetTicket(ticketHash: string): Promise<string | null>;
  deleteResetTicket(userId: string): Promise<void>;
  saveEmailChange(userId: string, change: EmailChange): Promise<void>;
  getEmailChange(userId: string): Promise<EmailChange | null>;
  deleteEmailChange(userId: string): Promise<void>;
  /** email_code_locked_for(): seconds, 0 when the address is not locked. */
  emailCodeLockedFor(account: string): Promise<number>;
  /** save_email_code(): false while the address is locked. */
  saveEmailCode(account: string, codeHash: string, expiresAt: string): Promise<boolean>;
  /**
   * try_email_code(): checks and counts in one step; the 3rd wrong try locks for 15 minutes.
   * `tryId` is this call's own, kept with a right code.
   */
  tryEmailCode(account: string, codeHash: string, tryId: string): Promise<EmailCodeTry>;
  /**
   * restore_email_code(): a right code that led to no session is live again, with the wrong tries
   * it had. False when a newer code, a lock or its own expiry came first, or when another try than
   * `tryId` used it.
   */
  restoreEmailCode(account: string, codeHash: string, tryId: string): Promise<boolean>;
  /** Records that this session passed the second step. */
  markVerified(sessionId: string, userId: string, method: StepMethod): Promise<void>;
  /** end_session(): signs one session out. */
  endSession(userId: string, sessionId: string): Promise<void>;
  /**
   * reset_second_step(): removes both methods, ends every session of the user and writes the audit
   * row with the methods removed, all of it or nothing (reset-two-step).
   */
  resetSecondStep(userId: string, adminId: string): Promise<void>;
  /** The `feature.<name>` switch of app_settings, with its default (FEATURE_DEFAULTS). */
  featureOn(name: FeatureName): Promise<boolean>;
  /** parent_session_proven(): this parent's session proved who it is. */
  parentSessionProven(parentId: string, sessionId: string): Promise<boolean>;
  /** claim_parent_session(): it becomes the parent's one session. False when it may not. */
  claimParentSession(claim: ParentClaim): Promise<boolean>;
}
