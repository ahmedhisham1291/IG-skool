// create-kid: a parent adds a kid account, with no password: the kid signs in with a one-time
// code from the parent (adr 0025). The parent's acceptance of the guardian consent text is
// stored in `consents`, linked to the new kid; without it no kid is made (_shared/new_kid.ts).
//
// The family limit is the `family.max_kids` setting (10, adr 0127). A new kid gets no free week:
// without Pro it has the free lessons. An admin adds kids to their own account the same way,
// accepting the consent themselves, outside the family limit (adr 0128).
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { makeKid } from '../_shared/new_kid.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'create-kid',
  guard: { roles: ['parent', 'admin'] },
  input,
  // Room for a whole family of 10 in one sitting, with some mistakes.
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const { caller } = ctx;
    const created = await makeKid(ctx, {
      parentId: caller.id,
      family: caller.role === 'parent',
      body,
      consent: { method: 'parent', recorded_by: null },
    });
    await audit(ctx.store, caller, 'kid.create', 'profiles', created.id, {
      consent_text_version: body.consent_text_version,
      school_year: body.school_year,
    });
    return { kid: { id: created.id, username: body.username, first_name: body.first_name } };
  },
};
