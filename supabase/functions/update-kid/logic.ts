// update-kid: a parent changes a kid's first name or sets a new password. An admin may reset
// the password of any kid (support, W19), and nothing else. A new password signs the kid out
// everywhere; the registered device stays registered.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { requireOwnKid } from '../_shared/family.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import type { Profile, Store } from '../_shared/ports.ts';
import { assertPassword } from '../_shared/password.ts';
import { input, type output } from './schema.ts';

/** The kid an admin may reset: any kid. Other ids answer not_found. */
async function requireAnyKid(store: Store, kidId: string): Promise<Profile> {
  const kid = await store.getProfile(kidId);
  if (!kid || kid.role !== 'kid') throw new AppError('not_found');
  return kid;
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'update-kid',
  guard: { roles: ['parent', 'admin'] },
  input,
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const { store, auth, caller } = ctx;
    const byAdmin = caller.role === 'admin';
    if (byAdmin && body.first_name !== undefined) {
      throw new AppError('forbidden', 'An admin may only reset the password.');
    }
    const kid = byAdmin
      ? await requireAnyKid(store, body.kid_id)
      : await requireOwnKid(store, caller.id, body.kid_id);
    const firstName = body.first_name ?? kid.display_name;
    if (body.password !== undefined) {
      assertPassword(body.password, { username: kid.username, firstName });
    }
    if (body.first_name !== undefined) {
      await store.updateProfile(kid.id, { display_name: body.first_name });
    }
    if (body.password !== undefined) {
      await auth.updateUser(kid.id, { password: body.password });
      await store.revokeSessions(kid.id, null);
    }
    const fields = [
      body.first_name !== undefined && 'first_name',
      body.password !== undefined && 'password',
    ].filter(Boolean);
    await audit(store, caller, byAdmin ? 'kid.reset_password' : 'kid.update', 'profiles', kid.id, {
      fields,
    });
    return { ok: true };
  },
};
