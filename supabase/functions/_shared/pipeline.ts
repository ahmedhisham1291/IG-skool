// The frame of content-publish (W48, docs/adr/0052). It has no user: the "Publish lessons" workflow
// calls it with the key of one run as its bearer token. The workflow stores only the key's SHA-256
// in content_publish_tokens (at most 3 hours) and removes it when the run ends, so no long-lived
// secret of this function exists anywhere. Any other bearer, a user's access token included, is
// refused before the body is read. Then a rate limit, the size and strict input checks of every
// function (with a larger body for a pack and its pictures), and the same `{ data }` or
// `{ error: { code, message } }` answer.
import type { z } from 'zod';
import { AppError } from '@ig-skool/shared';
import { bearerToken } from './guard.ts';
import { errorResponse, json, type Logger, readJson } from './handler.ts';
import { isUnexpected, safeFailure } from './log_safe.ts';
import { parseInput } from './validate.ts';

/** What the frame needs from the function's dependencies. */
export interface PipelineFrame {
  publishTokenLive(tokenHash: string): Promise<boolean>;
  rateLimit(key: string, max: number, windowS: number): Promise<boolean>;
  log: Logger;
}

export interface PipelineSpec<S extends z.ZodType, O, D extends PipelineFrame> {
  name: string;
  input: S;
  maxBodyBytes: number;
  /** Calls per run key and hour. */
  callsPerHour: number;
  run(deps: D, input: z.infer<S>): Promise<O>;
}

/** Hex SHA-256 of a run key, as the workflow stores it. */
export async function tokenHash(token: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** A run key is 32 random bytes in hex; anything else is refused without a lookup. */
const KEY_FORMAT = /^[0-9a-f]{64}$/;

export function createPipelineHandler<S extends z.ZodType, O, D extends PipelineFrame>(
  spec: PipelineSpec<S, O, D>,
  getDeps: () => D,
): (req: Request) => Promise<Response> {
  return async (req) => {
    let deps: D | null = null;
    try {
      if (req.method !== 'POST') throw new AppError('bad_request', 'Use POST.');
      deps = getDeps();
      const token = bearerToken(req);
      if (!token || !KEY_FORMAT.test(token)) throw new AppError('unauthenticated');
      const hash = await tokenHash(token);
      if (!(await deps.publishTokenLive(hash))) throw new AppError('unauthenticated');
      if (!(await deps.rateLimit(`${spec.name}:${hash.slice(0, 16)}`, spec.callsPerHour, 3600)))
        throw new AppError('rate_limited');
      const input = parseInput(spec.input, await readJson(req, spec.maxBodyBytes));
      return json(200, { data: await spec.run(deps, input) });
    } catch (error) {
      if (isUnexpected(error)) {
        (deps?.log ?? console).error(`${spec.name}.failed`, { ...safeFailure(error) });
      }
      return errorResponse(error);
    }
  };
}
