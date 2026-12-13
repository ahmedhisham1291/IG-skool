// The frame of the scheduled functions (send-notification, weekly-report). They have no user:
// pg_cron calls them with the cron secret from Vault (supabase/migrations/*_notification_schedules.sql).
// The secret is the caller's "role": any other bearer, a user's access token included, is refused
// before anything is read. Then the same method, size and input checks as every function, and the
// same `{ data }` or `{ error: { code, message } }` answer.
import type { z } from 'zod';
import { AppError } from '@ig-skool/shared';
import { timingSafeEqual } from './codes.ts';
import type { EmailSender } from './email.ts';
import { errorResponse, json, type Logger, readJson } from './handler.ts';
import { bearerToken } from './guard.ts';
import type { NotifyStore } from './notify_ports.ts';
import type { PushSender } from './push.ts';
import { parseInput } from './validate.ts';
import { isUnexpected, safeFailure } from './log_safe.ts';

export interface ScheduledDeps {
  notify: NotifyStore;
  /** Null while EXPO_ACCESS_TOKEN is missing: inbox rows are written, pushes are not sent. */
  push: PushSender | null;
  /** Null while Resend is not set up: the weekly report is then not sent. */
  email: EmailSender | null;
  /** Null while CRON_SECRET is missing: every call is refused. */
  cronSecret: string | null;
  appName: string;
  now: () => Date;
  sleep: (ms: number) => Promise<void>;
  log: Logger;
}

/** What the frame itself needs from any scheduled function's dependencies. */
export interface SchedulerFrame {
  cronSecret: string | null;
  log: Logger;
}

export interface ScheduledSpec<S extends z.ZodType, O, D extends SchedulerFrame = ScheduledDeps> {
  name: string;
  input: S;
  run(deps: D, input: z.infer<S>): Promise<O>;
}

/** True when the request carries the cron secret as its bearer token. */
export function isScheduler(req: Request, secret: string | null): boolean {
  const token = bearerToken(req);
  return secret !== null && token !== null && timingSafeEqual(token, secret);
}

export function createScheduledHandler<
  S extends z.ZodType,
  O,
  D extends SchedulerFrame = ScheduledDeps,
>(spec: ScheduledSpec<S, O, D>, getDeps: () => D): (req: Request) => Promise<Response> {
  return async (req) => {
    let deps: D | null = null;
    try {
      if (req.method !== 'POST') throw new AppError('bad_request', 'Use POST.');
      deps = getDeps();
      if (!isScheduler(req, deps.cronSecret)) throw new AppError('unauthenticated');
      const input = parseInput(spec.input, await readJson(req));
      return json(200, { data: await spec.run(deps, input) });
    } catch (error) {
      if (isUnexpected(error)) {
        (deps?.log ?? console).error(`${spec.name}.failed`, {
          ...safeFailure(error),
        });
      }
      return errorResponse(error);
    }
  };
}
