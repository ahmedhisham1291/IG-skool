// admin-create-kid: an admin adds a kid under a parent, at the parent's request (adr 0128). The
// kid is active at once. The admin confirms (`parent_agreed`) that the parent has read and agreed
// to the current guardian consent; the consent row names the parent, marked as recorded by this
// admin. The parent is told at once: a notification (kid_added, raised with the consent row) and an
// email.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import { makeKid } from '../_shared/new_kid.ts';
import { input, type output } from './schema.ts';

/** The email is a courtesy beside the notification: a failure is logged and undoes nothing. */
async function emailParent(ctx: Ctx, parentId: string, firstName: string): Promise<void> {
  if (!ctx.email) return;
  try {
    const to = await ctx.auth.getEmail(parentId);
    if (!to) return;
    await ctx.email.send({
      to,
      subject: `${ctx.appName} added ${firstName} to your account`,
      text: [
        `${ctx.appName} added ${firstName} to your account, as you asked.`,
        'We recorded that you agreed to the guardian consent. You can read it in your account, on the page of this child.',
        'If you did not ask for this, delete the child in the phone app, on the page of the child, or answer this email.',
      ].join('\n\n'),
    });
  } catch (error) {
    ctx.log.error('admin-create-kid.email_failed', { ...safeFailure(error) });
  }
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'admin-create-kid',
  guard: { roles: ['admin'] },
  input,
  rateLimit: [{ max: 60, windowS: 3600 }],
  async run(ctx, request) {
    const { store, caller } = ctx;
    const { parent_id, first_name, username, school_year, consent_text_version } = request;
    const body = { first_name, username, school_year, consent_text_version };
    const parent = await store.getProfile(parent_id);
    if (!parent || parent.role !== 'parent') throw new AppError('not_found');
    if (parent.deactivated_at) throw new AppError('conflict', 'This parent account is disabled.');
    const created = await makeKid(ctx, {
      parentId: parent.id,
      family: true,
      body,
      consent: { method: 'admin', recorded_by: caller.id },
    });
    await audit(store, caller, 'kid.create_for_parent', 'profiles', created.id, {
      parent_id: parent.id,
      consent_text_version: body.consent_text_version,
      school_year: body.school_year,
    });
    await emailParent(ctx, parent.id, body.first_name);
    return { kid: { id: created.id, username: body.username, first_name: body.first_name } };
  },
};
