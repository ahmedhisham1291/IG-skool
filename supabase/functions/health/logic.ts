// health: for an uptime monitor. Public (no session), GET or HEAD only, no input. It proves the
// function runtime and the database answer: the global rate limit is itself a database call.
// The answer holds a status and a time only; a fault answers 503 with the shared error shape.
import { AppError, toErrorBody } from '@ig-skool/shared';
import type { Logger } from '../_shared/handler.ts';
import { healthQuery, type HealthReport } from './schema.ts';

export interface HealthDeps {
  /** check_rate_limit(); throws when the database cannot be reached. */
  rateLimit(key: string, max: number, windowS: number): Promise<boolean>;
  now: () => Date;
  log: Logger;
}

/** One key for everyone, so no caller's address is stored; a monitor calls once a minute. */
export const HEALTH_LIMIT = { key: 'fn:health:global', max: 300, windowS: 60 } as const;

const HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'access-control-allow-origin': '*',
};

function answer(method: string, status: number, body: unknown): Response {
  return new Response(method === 'HEAD' ? null : JSON.stringify(body), {
    status,
    headers: HEADERS,
  });
}

function refuse(method: string, error: AppError): Response {
  return answer(method, error.status, toErrorBody(error));
}

function hasBody(req: Request): boolean {
  const length = Number(req.headers.get('content-length') ?? '0');
  return length > 0 || req.headers.has('transfer-encoding');
}

export function createHealthHandler(
  getDeps: () => HealthDeps,
): (req: Request) => Promise<Response> {
  return async (req) => {
    const method = req.method;
    if (method !== 'GET' && method !== 'HEAD') {
      return refuse(method, new AppError('bad_request', 'Use GET.'));
    }
    const query = Object.fromEntries(new URL(req.url).searchParams);
    if (hasBody(req) || !healthQuery.safeParse(query).success) {
      return refuse(method, new AppError('bad_request', 'health takes no input.'));
    }
    let deps: HealthDeps | null = null;
    try {
      deps = getDeps();
      const ok = await deps.rateLimit(HEALTH_LIMIT.key, HEALTH_LIMIT.max, HEALTH_LIMIT.windowS);
      if (!ok) return refuse(method, new AppError('rate_limited'));
      const report: HealthReport = {
        status: 'ok',
        checks: { database: 'ok' },
        time: deps.now().toISOString(),
      };
      return answer(method, 200, { data: report });
    } catch (error) {
      (deps?.log ?? console).error('health.down', {
        where: deps ? 'database' : 'environment',
        name: error instanceof Error ? error.name : 'unknown',
      });
      return refuse(method, new AppError('network'));
    }
  };
}
