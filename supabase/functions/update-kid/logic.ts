// update-kid: a parent (or an admin, for a kid of their own account) changes a kid's first name, school year, or both. The year decides which
// subjects the kid sees (adr 0033). Kids have no password (adr 0025): a lost device is answered
// by kid-sign-out and a new code.
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { requireOwnKid } from '../_shared/family.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import type { ProfilePatch } from '../_shared/ports.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'update-kid',
  guard: { roles: ['parent', 'admin'] },
  input,
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const { store, caller } = ctx;
    const kid = await requireOwnKid(store, caller.id, body.kid_id);
    const patch: ProfilePatch = {};
    const fields: string[] = [];
    if (body.first_name !== undefined) {
      patch.display_name = body.first_name;
      fields.push('first_name');
    }
    if (body.school_year !== undefined) {
      patch.school_year = body.school_year;
      fields.push('school_year');
    }
    await store.updateProfile(kid.id, patch);
    await audit(store, caller, 'kid.update', 'profiles', kid.id, {
      fields,
      ...(body.school_year !== undefined ? { school_year: body.school_year } : {}),
    });
    return { ok: true };
  },
};
