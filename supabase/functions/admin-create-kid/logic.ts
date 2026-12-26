// admin-create-kid: an admin adds a kid under a parent, at the parent's request (adr 0130). The
// kid is active at once. The admin confirms (`parent_agreed`) that the parent has read and agreed
// to the current guardian consent; the consent row names the parent, marked as recorded by this
// admin. The parent is told at once: a notification (kid_added, raised with the consent row) and an
// email.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import type { FunctionSpec } from '../_shared/handler.ts';
import { makeKid } from '../_shared/new_kid.ts';
import { mailParent } from '../_shared/parent_mail.ts';
import { input, type output } from './schema.ts';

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
    // As with a code (device-code): no kid is added that the parent cannot be told of.
    if (!ctx.email && !(await ctx.steps.featureOn('notifications')))
      throw new AppError('not_configured', 'The parent cannot be told, so no child is added.');
    const created = await makeKid(ctx, {
      parentId: parent.id,
      family: true,
      body,
      by: caller.id,
    });
    // Beside the notification: a failed email is logged and undoes nothing.
    await mailParent(ctx, parent.id, 'kid_added', body.first_name);
    return { kid: { id: created.id, username: body.username, first_name: body.first_name } };
  },
};
