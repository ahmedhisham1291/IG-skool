// What a function may log about an unexpected error: its class name and the step that failed,
// never its message. Messages of database, Auth and HTTP errors can hold names, emails, phone
// numbers or rows (CLAUDE.md: a log line carries an event name and an error code).
import { AppError } from '@ig-skool/shared';

export interface SafeFailure {
  name: string;
  where: string;
}

/** The error's class and the `step:` prefix our ports put on their errors, or `unknown`. */
export function safeFailure(error: unknown): SafeFailure {
  const name =
    error instanceof Error && /^[A-Za-z]{1,40}$/.test(error.name) ? error.name : 'unknown';
  const message = error instanceof Error ? error.message : '';
  const step = /^([a-z][a-z0-9_.]{0,59}):/i.exec(message)?.[1];
  return { name, where: step ?? 'unknown' };
}

/** The same safe form as one short text, for a column that keeps the last failure. */
export function safeFailureText(error: unknown): string {
  const { name, where } = safeFailure(error);
  return `${name} at ${where}`;
}

/**
 * True for a failure the frames log: anything that is not an AppError, and an `internal` AppError
 * (such as a MarkingError for a broken answer key), which the caller cannot fix and staff must see.
 */
export function isUnexpected(error: unknown): boolean {
  return !(error instanceof AppError) || error.code === 'internal';
}
