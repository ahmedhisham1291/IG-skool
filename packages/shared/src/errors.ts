// One error shape end to end (CLAUDE.md, "Architecture rules").
// Edge Functions answer `{ error: { code, message } }`; the apps turn that, and anything else
// that goes wrong, into an `AppError` and pick the user message from `strings.ts` by `code`.

export const ERROR_CODES = [
  'bad_request',
  'unauthenticated',
  'forbidden',
  'weak_session',
  'not_found',
  'conflict',
  'username_taken',
  'password_weak',
  'password_leaked',
  'consent_required',
  'consent_outdated',
  'code_invalid',
  'code_expired',
  'code_locked',
  'last_step',
  'phone_unsupported',
  'phone_taken',
  'email_taken',
  'credentials_wrong',
  'unit_test_locked',
  'level_too_low',
  'too_many_kids',
  'plan_elsewhere',
  'refund_closed',
  'rate_limited',
  'captcha_failed',
  'feature_off',
  'not_configured',
  'network',
  'internal',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

/** HTTP status that goes with each code when a function answers. */
export const ERROR_STATUS: Record<ErrorCode, number> = {
  bad_request: 400,
  unauthenticated: 401,
  forbidden: 403,
  weak_session: 403,
  not_found: 404,
  conflict: 409,
  username_taken: 409,
  password_weak: 422,
  password_leaked: 422,
  consent_required: 409,
  consent_outdated: 409,
  code_invalid: 422,
  code_expired: 410,
  code_locked: 423,
  last_step: 409,
  phone_unsupported: 422,
  phone_taken: 409,
  email_taken: 409,
  credentials_wrong: 422,
  unit_test_locked: 409,
  level_too_low: 409,
  too_many_kids: 409,
  plan_elsewhere: 409,
  refund_closed: 409,
  rate_limited: 429,
  captcha_failed: 400,
  feature_off: 404,
  not_configured: 503,
  network: 503,
  internal: 500,
};

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && (ERROR_CODES as readonly string[]).includes(value);
}

export class AppError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, message: string = code, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'AppError';
    this.code = code;
  }

  get status(): number {
    return ERROR_STATUS[this.code];
  }
}

export function isAppError(value: unknown): value is AppError {
  return value instanceof AppError;
}

/** The body a function sends on failure. `message` is for developers, never shown to users. */
export interface ErrorBody {
  error: { code: ErrorCode; message: string };
}

/**
 * The failure body for any thrown value. Only an `AppError` keeps its message; anything else
 * becomes `internal` without details, so no internal text leaks to a client.
 */
export function toErrorBody(error: unknown): ErrorBody {
  if (isAppError(error)) return { error: { code: error.code, message: error.message } };
  return { error: { code: 'internal', message: 'internal' } };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Read a failure body that came back from a function. Unknown codes become `internal`,
 * and the original value is kept as the cause for the logger.
 */
export function fromErrorBody(body: unknown): AppError {
  const inner = isRecord(body) ? body.error : undefined;
  if (isRecord(inner) && isErrorCode(inner.code)) {
    const message = typeof inner.message === 'string' ? inner.message : inner.code;
    return new AppError(inner.code, message);
  }
  return new AppError('internal', 'unexpected error body', { cause: body });
}

/** Turn any thrown value into an `AppError`. */
export function toAppError(error: unknown): AppError {
  if (isAppError(error)) return error;
  return new AppError('internal', error instanceof Error ? error.message : 'unknown error', {
    cause: error,
  });
}
