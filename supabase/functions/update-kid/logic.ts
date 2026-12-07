// update-kid: a parent changes a kid's first name. Kids have no password (adr 0023): a lost
// device is answered by kid-sign-out and a new code.
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { requireOwnKid } from '../_shared/family.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'update-kid',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const { store, caller } = ctx;
    const kid = await requireOwnKid(store, caller.id, body.kid_id);
    await store.updateProfile(kid.id, { display_name: body.first_name });
    await audit(store, caller, 'kid.update', 'profiles', kid.id, { fields: ['first_name'] });
    return { ok: true };
  },
};
