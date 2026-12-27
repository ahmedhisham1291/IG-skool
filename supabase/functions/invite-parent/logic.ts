// invite-parent: an admin adds a parent by email (adr 0130). The account exists at once, so kids
// can be added under it; Supabase Auth sends the link, and opening it confirms the address. The
// parent chooses the password and then signs in as every parent does (docs/adr/0132): an admin
// never sets or sees it.
// The link goes again to a parent who was invited and has not opened it. Any other account with
// the address is left alone, also a person who signed up and has not confirmed the email yet: a
// password somebody typed must not become the way into an invited account.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

const taken = () => new AppError('conflict', 'This email address already has an account.');

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'invite-parent',
  guard: { roles: ['admin'] },
  input,
  rateLimit: [{ max: 30, windowS: 3600 }],
  async run(ctx, body) {
    const { store, auth, caller } = ctx;
    // The link ends in the parent area of the website: no invitation while that is not open.
    if (!(await ctx.steps.featureOn('parent_invites'))) throw new AppError('feature_off');
    const existing = await auth.inviteTarget(body.email);
    if (existing && (existing.confirmed || !existing.invited || existing.role !== 'parent')) {
      throw taken();
    }
    // A user made without app metadata gets a parent's profile, as in a sign-up.
    const invited = await auth.inviteUser(body.email, body.display_name, 'parent');
    if (!invited || (existing && invited.id !== existing.id)) throw taken();
    await audit(store, caller, 'parent.invite', 'profiles', invited.id, {
      again: existing !== null,
    });
    return { ok: true, user_id: invited.id };
  },
};
