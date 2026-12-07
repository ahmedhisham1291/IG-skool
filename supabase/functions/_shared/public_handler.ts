// The frame of a function called without a session (kid-sign-in): the same method, size and
// input checks and the same `{ data }` or `{ error: { code, message } }` answer as every
// function, with the client's address in place of a caller. Its limits live in its logic.
import type { z } from 'zod';
import { AppError } from '@ig-skool/shared';
import { clientAddress } from './client_address.ts';
import { CORS_HEADERS, type Deps, errorResponse, json, readJson } from './handler.ts';
import { parseInput } from './validate.ts';

export interface PublicCtx extends Deps {
  /** See client_address.ts. */
  clientAddress: string;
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
      const data = await spec.run({ ...deps, clientAddress: clientAddress(req) }, input);
      return json(200, { data });
    } catch (error) {
      if (!(error instanceof AppError)) {
        const message = error instanceof Error ? error.message : String(error);
        (deps?.log ?? console).error(`${spec.name}.failed`, { message });
      }
      return errorResponse(error);
    }
  };
}
