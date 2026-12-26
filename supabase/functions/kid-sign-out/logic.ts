// kid-sign-out: a parent (or an admin, for a kid of their own account) signs a child's device out, for a lost or shared device (adr 0025).
// The registered session is forgotten, so strong_session() refuses it at once, and every
// session of the kid is ended. The child's unused code is cancelled first; the child signs in
// again with a code made after this.
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { requireOwnKid } from '../_shared/family.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'kid-sign-out',
  guard: { roles: ['parent', 'admin'] },
  input,
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const { store, caller } = ctx;
    const kid = await requireOwnKid(store, caller.id, body.kid_id);
    // The child's unused code goes first, so nobody holding it can sign straight back in.
    await store.cancelKidCodes(kid.id);
    await store.deleteKidSession(kid.id);
    await store.revokeSessions(kid.id, null);
    await audit(store, caller, 'kid_session.sign_out', 'kid_sessions', kid.id);
    return { ok: true };
  },
};
