// billing-state (adr 0085): read-only. A parent gets the own family's level, route, renewal,
// free weeks left, each kid's access and whether the web can take a payment; a kid gets only `open` or `ask_parent` and when its
// access ends (never a price, a level or a sibling). The family comes from the session, never
// from the request, which takes no field.
import { AppError, kidStateFrom, parentStateFrom } from '@ig-skool/shared';
import type { z } from 'zod';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'billing-state',
  guard: { roles: ['parent', 'kid'] },
  input,
  rateLimit: [{ max: 60, windowS: 60 }],
  async run(ctx) {
    const { billing, caller, store } = ctx;
    if (caller.role === 'parent') {
      const facts = await billing.familyFacts(caller.id);
      if (!facts) throw new AppError('forbidden');
      return { ...parentStateFrom(facts), web_payments: ctx.webPayments !== null };
    }
    const parentId = (await store.getProfile(caller.id))?.parent_id;
    const facts = parentId ? await billing.familyFacts(parentId) : null;
    const state = facts ? kidStateFrom(facts, caller.id) : null;
    if (!state) throw new AppError('forbidden');
    return state;
  },
};
