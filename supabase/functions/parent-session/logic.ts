// parent-session: a parent has one live session in total, on the phone app or on the website
// (docs/adr/0132). After sign-in the app or the website calls this with its own session, which then
// becomes the one and ends every older session at once, wherever it was. Until then the session is
// weak and reads its own profile row only. The SQL function does it all in one transaction: the
// order of two sign-ins at once, the audit row and the notice of a device not seen before.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { deviceKey } from '../_shared/codes.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'parent-session',
  guard: { roles: ['parent'], allowWeak: true },
  input,
  rateLimit: [{ max: 30, windowS: 3600 }],
  async run(ctx, body) {
    const claimed = await ctx.steps.claimParentSession({
      parentId: ctx.caller.id,
      sessionId: ctx.caller.sessionId,
      device: await deviceKey(body.device_id),
      platform: body.platform,
    });
    // Not proven yet, or a newer sign-in took over meanwhile.
    if (!claimed) throw new AppError('weak_session');
    return { ok: true };
  },
};
