// update-kid: a parent changes a kid's first name or sets a new password. A new password signs
// the kid out everywhere; the registered device stays registered.
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { requireOwnKid } from '../_shared/family.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { assertPassword } from '../_shared/password.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'update-kid',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const { store, auth, caller } = ctx;
    const kid = await requireOwnKid(store, caller.id, body.kid_id);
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
    await audit(store, caller, 'kid.update', 'profiles', kid.id, { fields });
    return { ok: true };
  },
};
