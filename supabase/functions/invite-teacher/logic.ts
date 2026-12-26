// invite-teacher: an admin invites a teacher by email. Supabase Auth sends the invite link; the
// teacher sets a password on the web panel and enrols the second step at first sign-in.
// While `feature.teachers` is off (docs/adr/0124) nobody is invited.
// An invitation never changes the role of an account that exists: only a fresh address, or a
// teacher who has not opened the invite yet ("Resend invite"), is invited (review 14 Dec).
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import { input, type output } from './schema.ts';

const taken = () => new AppError('conflict', 'This email address already has an account.');

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'invite-teacher',
  guard: { roles: ['admin'] },
  input,
  rateLimit: [{ max: 30, windowS: 3600 }],
  async run(ctx, body) {
    const { store, auth, caller } = ctx;
    if (!(await ctx.steps.featureOn('teachers'))) throw new AppError('feature_off');
    // Auth invites an unconfirmed address again (a parent who has not typed the email code, an
    // editor made elsewhere): look first, so such an account is neither emailed nor changed.
    const existing = await auth.inviteTarget(body.email);
    if (existing && (existing.confirmed || existing.role !== 'teacher')) throw taken();
    const invited = await auth.inviteUser(body.email, body.display_name);
    if (!invited || (existing && invited.id !== existing.id)) throw taken();
    // The profile starts as a parent (the trigger's default for users without app_metadata).
    try {
      await auth.updateUser(invited.id, {
        appMetadata: { role: 'teacher', display_name: body.display_name },
      });
      await store.updateProfile(invited.id, { role: 'teacher', display_name: body.display_name });
    } catch (error) {
      // An account this call made is removed again, so that it is not left a parent and the
      // address can be invited again; its emailed link then no longer works. An account that
      // existed before (a pending teacher) is kept. The caller gets the first failure.
      if (!existing) {
        await auth.deleteUser(invited.id).catch((undo: unknown) => {
          ctx.log.error('invite-teacher.undo_failed', { ...safeFailure(undo) });
        });
      }
      throw error;
    }
    await audit(store, caller, 'teacher.invite', 'profiles', invited.id);
    return { ok: true, user_id: invited.id };
  },
};
