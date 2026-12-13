// The frame of a function called without a session (kid-sign-in): the same method, size and
// input checks and the same `{ data }` or `{ error: { code, message } }` answer as every
// function, with the client's address in place of a caller. Its limits live in its logic.
import { isUnexpected, safeFailure } from './log_safe.ts';
import type { z } from 'zod';
import { AppError } from '@ig-skool/shared';
import { clientAddress, clientIp } from './client_address.ts';
import { CORS_HEADERS, type Deps, errorResponse, json, readJson } from './handler.ts';
import { parseInput } from './validate.ts';

export interface PublicCtx extends Deps {
  /** See client_address.ts. */
  clientAddress: string;
  /** The raw client address, for Auth's per-address limits; null when unknown. */
  clientIp: string | null;
}

export interface PublicSpec<S extends z.ZodType, O> {
  name: string;
  input: S;
  run(ctx: PublicCtx, input: z.infer<S>): Promise<O>;
}

export function createPublicHandler<S extends z.ZodType, O>(
  spec: PublicSpec<S, O>,
  getDeps: () => Deps,
): (req: Request) => Promise<Response> {
  return async (req) => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });
    let deps: Deps | null = null;
    try {
      if (req.method !== 'POST') throw new AppError('bad_request', 'Use POST.');
      deps = getDeps();
      const input = parseInput(spec.input, await readJson(req));
      const data = await spec.run(
        { ...deps, clientAddress: clientAddress(req), clientIp: clientIp(req) },
        input,
      );
      return json(200, { data });
    } catch (error) {
      if (isUnexpected(error)) {
        (deps?.log ?? console).error(`${spec.name}.failed`, { ...safeFailure(error) });
      }
      return errorResponse(error);
    }
  };
}
