// What a function may log about an unexpected error: its class name and the step that failed,
// never its message. Messages of database, Auth and HTTP errors can hold names, emails, phone
// numbers or rows (CLAUDE.md: a log line carries an event name and an error code).
import { AppError } from '@ig-skool/shared';
import { TIME_LIMIT_TEXT } from './time_limit.ts';

export interface SafeFailure {
  name: string;
  where: string;
  /** For a refused call to an outside service: its HTTP status. */
  status?: number;
  /** ... and the service's machine-readable error type, when it gave a safe one; `time_limit`
   * for a call that got no answer in time (time_limit.ts). */
  type?: string;
}

/** A service's error type is logged only in this shape: never a message, an address or a body. */
const SAFE_TYPE = /^[a-z0-9_]{1,40}$/;

/**
 * A call an outside service refused with an HTTP status. `call` names the call (`mux.create_upload`)
 * and becomes the logged `where`; `type` is kept only when it is a short code like `invalid_parameters`.
 */
export class ServiceRefusal extends Error {
  readonly type: string | undefined;

  constructor(
    readonly call: string,
    readonly status: number,
    type?: unknown,
  ) {
    const safeType = typeof type === 'string' && SAFE_TYPE.test(type) ? type : undefined;
    super(`${call}: status ${status} code ${safeType ?? 'none'}`);
    this.name = 'ServiceRefusal';
    this.type = safeType;
  }
}

/** The error type a refusal's JSON body carries, through `pick`; undefined for any other body. */
export async function refusalType(
  res: Response,
  pick: (body: Record<string, unknown>) => unknown,
): Promise<unknown> {
  try {
    const body: unknown = await res.json();
    return typeof body === 'object' && body !== null
      ? pick(body as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}

/** Codes that say a service of ours failed; the person can only be told so. */
const SERVICE_CODES: ReadonlySet<string> = new Set(['captcha_unavailable', 'email_failed']);

/** The error's class and the `step:` prefix our ports put on their errors, or `unknown`. */
export function safeFailure(error: unknown): SafeFailure {
  // A service that failed under a code of ours: the log names the service.
  if (error instanceof AppError && error.cause !== undefined && SERVICE_CODES.has(error.code)) {
    return safeFailure(error.cause);
  }
  const name =
    error instanceof Error && /^[A-Za-z]{1,40}$/.test(error.name) ? error.name : 'unknown';
  const message = error instanceof Error ? error.message : '';
  const step = /^([a-z][a-z0-9_.]{0,59}):/i.exec(message)?.[1];
  const failure: SafeFailure = { name, where: step ?? 'unknown' };
  if (error instanceof ServiceRefusal) {
    failure.status = error.status;
    if (error.type) failure.type = error.type;
  } else if (TIME_LIMIT_TEXT.test(message)) failure.type = 'time_limit';
  return failure;
}

/** The same safe form as one short text, for a column that keeps the last failure. */
export function safeFailureText(error: unknown): string {
  const { name, where, status, type } = safeFailure(error);
  const refused =
    status === undefined
      ? type
        ? ` (${type})`
        : ''
      : ` (status ${status}${type ? ` ${type}` : ''})`;
  return `${name} at ${where}${refused}`;
}

/**
 * True for a failure the frames log: anything that is not an AppError, an `internal` AppError (such
 * as a MarkingError for a broken answer key) and a service of ours that failed: the caller cannot
 * fix them and staff must see them.
 */
export function isUnexpected(error: unknown): boolean {
  return !(error instanceof AppError) || error.code === 'internal' || SERVICE_CODES.has(error.code);
}
