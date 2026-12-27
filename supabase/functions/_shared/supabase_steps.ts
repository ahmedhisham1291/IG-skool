// The real StepStore, on supabase-js with the service role and the SQL functions of migration
// 20261210090000_own_second_step.sql.
import type { FeatureName } from '@ig-skool/shared';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  type AccountNoticeKind,
  AppError,
  type AppSettingRow,
  featureKey,
  isFeatureOn,
  readFeatureSwitches,
} from '@ig-skool/shared';
import type {
  EmailChange,
  EmailCodeTry,
  ParentClaim,
  StepMethod,
  StepStore,
  TotpStep,
  TryResult,
  WhatsappStep,
} from './step_ports.ts';

/** Postgres unique_violation: here, whatsapp_steps_phone_key (one number per account). */
const UNIQUE_VIOLATION = '23505';

function check<T>(result: { data: T; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`${what}: ${result.error.message}`);
  return result.data;
}

export class SupabaseStepStore implements StepStore {
  constructor(private readonly db: SupabaseClient) {}

  async getWhatsapp(userId: string): Promise<WhatsappStep | null> {
    const res = await this.db
      .from('whatsapp_steps')
      .select('phone_e164, verified_at, pending_phone_e164, pending_expires_at')
      .eq('user_id', userId)
      .maybeSingle();
    return check(res, 'whatsapp_steps.select') as WhatsappStep | null;
  }

  async setWhatsappPending(userId: string, phone: string, expiresAt: string): Promise<void> {
    const res = await this.db.from('whatsapp_steps').upsert(
      {
        user_id: userId,
        pending_phone_e164: phone,
        pending_expires_at: expiresAt,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    );
    check(res, 'whatsapp_steps.upsert');
  }

  async getTotp(userId: string): Promise<TotpStep | null> {
    const res = await this.db
      .from('totp_steps')
      .select('secret_enc, confirmed_at, last_step, pending_secret_enc, pending_expires_at')
      .eq('user_id', userId)
      .maybeSingle();
    return check(res, 'totp_steps.select') as TotpStep | null;
  }

  async setTotpPending(userId: string, secretEnc: string, expiresAt: string): Promise<void> {
    const res = await this.db.from('totp_steps').upsert(
      {
        user_id: userId,
        pending_secret_enc: secretEnc,
        pending_expires_at: expiresAt,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    );
    check(res, 'totp_steps.upsert');
  }

  async confirm(
    userId: string,
    method: StepMethod,
    firstOnly: boolean,
    lastStep: number | null,
    pending: string,
  ): Promise<boolean> {
    const res = await this.db.rpc('confirm_second_step', {
      p_user: userId,
      p_method: method,
      p_first_only: firstOnly,
      p_last_step: lastStep,
      p_pending: pending,
    });
    if (res.error?.code === UNIQUE_VIOLATION) throw new AppError('phone_taken');
    return check(res, 'confirm_second_step') === true;
  }

  async remove(userId: string, method: StepMethod): Promise<boolean> {
    const res = await this.db.rpc('remove_second_step', { p_user: userId, p_method: method });
    return check(res, 'remove_second_step') === true;
  }

  async useTotpStep(userId: string, step: number): Promise<boolean> {
    const res = await this.db.rpc('use_totp_step', { p_user: userId, p_step: step });
    return check(res, 'use_totp_step') === true;
  }

  async locked(userId: string, method: StepMethod): Promise<boolean> {
    const res = await this.db.rpc('second_step_locked', { p_user: userId, p_method: method });
    return check(res, 'second_step_locked') === true;
  }

  async tryCode(userId: string, method: StepMethod, valid: boolean): Promise<TryResult> {
    const res = await this.db.rpc('second_step_try', {
      p_user: userId,
      p_method: method,
      p_valid: valid,
    });
    const value = check(res, 'second_step_try');
    return value === 'ok' || value === 'wrong' ? value : 'locked';
  }

  async findParentByPhone(phone: string): Promise<string | null> {
    const res = await this.db.rpc('find_parent_by_phone', { p_phone: phone });
    return (check(res, 'find_parent_by_phone') as string | null) ?? null;
  }

  async provedEmail(userId: string, sessionId: string): Promise<boolean> {
    const res = await this.db.rpc('session_proved_email', {
      p_user: userId,
      p_session: sessionId,
    });
    return check(res, 'session_proved_email') === true;
  }

  async noteChange(
    userId: string,
    kind: AccountNoticeKind,
    data: Record<string, unknown> = {},
  ): Promise<void> {
    const res = await this.db.rpc('note_account_change', {
      p_user: userId,
      p_kind: kind,
      p_data: data,
    });
    check(res, 'note_account_change');
  }

  async saveResetTicket(userId: string, ticketHash: string, expiresAt: string): Promise<void> {
    const res = await this.db
      .from('password_resets')
      .upsert({ user_id: userId, ticket_hash: ticketHash, expires_at: expiresAt });
    check(res, 'password_resets.upsert');
  }

  async findResetTicket(ticketHash: string): Promise<string | null> {
    const res = await this.db
      .from('password_resets')
      .select('user_id')
      .eq('ticket_hash', ticketHash)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();
    return (check(res, 'password_resets.select') as { user_id: string } | null)?.user_id ?? null;
  }

  async deleteResetTicket(userId: string): Promise<void> {
    const res = await this.db.from('password_resets').delete().eq('user_id', userId);
    check(res, 'password_resets.delete');
  }

  async saveEmailChange(userId: string, change: EmailChange): Promise<void> {
    const res = await this.db.from('email_changes').upsert({ user_id: userId, ...change });
    check(res, 'email_changes.upsert');
  }

  async getEmailChange(userId: string): Promise<EmailChange | null> {
    const res = await this.db
      .from('email_changes')
      .select('new_email, code_hash, expires_at')
      .eq('user_id', userId)
      .maybeSingle();
    return check(res, 'email_changes.select') as EmailChange | null;
  }

  async deleteEmailChange(userId: string): Promise<void> {
    const res = await this.db.from('email_changes').delete().eq('user_id', userId);
    check(res, 'email_changes.delete');
  }

  async emailCodeLockedFor(account: string): Promise<number> {
    const res = await this.db.rpc('email_code_locked_for', { p_address: account });
    return Number(check(res, 'email_code_locked_for'));
  }

  async saveEmailCode(account: string, codeHash: string, expiresAt: string): Promise<boolean> {
    const res = await this.db.rpc('save_email_code', {
      p_address: account,
      p_code_hash: codeHash,
      p_expires_at: expiresAt,
    });
    return check(res, 'save_email_code') === true;
  }

  async tryEmailCode(account: string, codeHash: string): Promise<EmailCodeTry> {
    const res = await this.db
      .rpc('try_email_code', { p_address: account, p_code_hash: codeHash })
      .single();
    const row = check(res, 'try_email_code') as {
      result: EmailCodeTry['result'];
      just_locked: boolean;
      locked_for_s: number;
    };
    return { result: row.result, justLocked: row.just_locked, lockedForS: row.locked_for_s };
  }

  async restoreEmailCode(account: string, codeHash: string): Promise<boolean> {
    const res = await this.db.rpc('restore_email_code', {
      p_address: account,
      p_code_hash: codeHash,
    });
    return check(res, 'restore_email_code') === true;
  }

  async markVerified(sessionId: string, userId: string, method: StepMethod): Promise<void> {
    const res = await this.db
      .from('verified_sessions')
      .upsert(
        { session_id: sessionId, user_id: userId, method },
        { onConflict: 'session_id', ignoreDuplicates: true },
      );
    check(res, 'verified_sessions.upsert');
  }

  async endSession(userId: string, sessionId: string): Promise<void> {
    check(
      await this.db.rpc('end_session', { p_user: userId, p_session: sessionId }),
      'end_session',
    );
  }

  async resetAll(userId: string): Promise<StepMethod[]> {
    const removed: StepMethod[] = [];
    const wa = await this.db
      .from('whatsapp_steps')
      .delete()
      .eq('user_id', userId)
      .not('verified_at', 'is', null)
      .select('user_id');
    if ((check(wa, 'whatsapp_steps.delete') ?? []).length > 0) removed.push('whatsapp');
    const totp = await this.db
      .from('totp_steps')
      .delete()
      .eq('user_id', userId)
      .not('confirmed_at', 'is', null)
      .select('user_id');
    if ((check(totp, 'totp_steps.delete') ?? []).length > 0) removed.push('totp');
    check(
      await this.db.from('whatsapp_steps').delete().eq('user_id', userId),
      'whatsapp_steps.clear',
    );
    check(await this.db.from('totp_steps').delete().eq('user_id', userId), 'totp_steps.clear');
    check(
      await this.db.from('verified_sessions').delete().eq('user_id', userId),
      'verified_sessions.delete',
    );
    return removed;
  }

  async parentSessionProven(parentId: string, sessionId: string): Promise<boolean> {
    const res = await this.db.rpc('parent_session_proven', {
      p_parent: parentId,
      p_session: sessionId,
    });
    return check(res, 'parent_session_proven') === true;
  }

  async claimParentSession(claim: ParentClaim): Promise<boolean> {
    const res = await this.db.rpc('claim_parent_session', {
      p_parent: claim.parentId,
      p_session: claim.sessionId,
      p_device: claim.device,
      p_platform: claim.platform,
    });
    return check(res, 'claim_parent_session') === true;
  }

  async featureOn(name: FeatureName): Promise<boolean> {
    const res = await this.db.from('app_settings').select('key, value').eq('key', featureKey(name));
    const rows = (check(res, 'app_settings.select') ?? []) as AppSettingRow[];
    return isFeatureOn(readFeatureSwitches(rows), name);
  }
}
