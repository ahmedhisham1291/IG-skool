// two-step-state: what an adult's session needs to know about its second step. The apps' gates
// read this instead of the `aal` level: whether this session passed, which methods the user has
// (the number only masked, only to its owner) and which methods this deployment offers.
import type { z } from 'zod';
import { maskPhone } from '../_shared/codes.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import {
  ADULT_ROLES,
  availability,
  confirmedMethods,
  mayReplaceNumber,
} from '../_shared/second_step.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'two-step-state',
  guard: { roles: ADULT_ROLES, allowWeak: true },
  input,
  rateLimit: [{ max: 120, windowS: 3600 }],
  async run(ctx) {
    const [methods, offered] = await Promise.all([confirmedMethods(ctx), availability(ctx)]);
    return {
      strong: ctx.caller.strong,
      methods: {
        whatsapp: methods.whatsapp ? { masked: maskPhone(methods.whatsapp) } : null,
        totp: methods.totp,
      },
      can_replace_number: await mayReplaceNumber(ctx, methods),
      whatsapp_available: offered.whatsapp,
      totp_available: offered.totp,
    };
  },
};
