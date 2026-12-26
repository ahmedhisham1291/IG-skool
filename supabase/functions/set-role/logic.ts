// set-role: an admin changes the role of an adult account. Kids keep their role, an admin cannot
// change their own role, and an account with kids keeps its role. Nobody becomes a
// teacher while `feature.teachers` is off (docs/adr/0124).
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

const parentWithKids = () => new AppError('conflict', 'An account with kids keeps its role.');

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'set-role',
  guard: { roles: ['admin'] },
  input,
  rateLimit: [{ max: 60, windowS: 3600 }],
  async run(ctx, body) {
    const { store, auth, caller } = ctx;
    if (body.user_id === caller.id)
      throw new AppError('forbidden', 'Ask another admin to change your role.');
    const target = await store.getProfile(body.user_id);
    if (!target) throw new AppError('not_found');
    if (target.role === 'kid') throw new AppError('forbidden', 'A kid account keeps its role.');
    if (target.role === body.role) return { ok: true };
    if (body.role === 'teacher' && !(await ctx.steps.featureOn('teachers')))
      throw new AppError('feature_off');
    if (
      (target.role === 'parent' || target.role === 'admin') &&
      (await store.listKids(target.id)).length > 0
    ) {
      throw parentWithKids();
    }
    // A kid made since the read is caught by the database (profiles_parent_keeps_role).
    await store.updateProfile(target.id, { role: body.role }).catch((error: unknown) => {
      throw error instanceof AppError && error.code === 'conflict' ? parentWithKids() : error;
    });
    await auth.updateUser(target.id, { appMetadata: { role: body.role } });
    await audit(store, caller, 'user.set_role', 'profiles', target.id, {
      from: target.role,
      to: body.role,
    });
    return { ok: true };
  },
};
