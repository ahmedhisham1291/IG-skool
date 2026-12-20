// Every row of a list read, or a loud failure (docs/adr/0056, 0079). The Data API answers at most
// max_rows rows per request (supabase/config.jsonc, and the hosted default: 1,000) and cuts the
// rest with status 200 and no error, so a list that can pass that is read in pages. The first
// page asks for the exact total and costs what one request costs; the others follow in
// parallel, a few at a time. When the rows that arrived are not the total the database counted
// (a project with a lower max_rows, or rows added or removed between two pages), the whole read
// is tried once more, and if it still disagrees it throws instead of handing a screen a list
// with holes in it. The panel and the phone both read through this one helper.

import { AppError } from '../errors.ts';

/** The rows one request asks for: the Data API's max_rows. */
export const ROWS_PER_REQUEST = 1000;
/** Pages read at the same time after the first one. */
const PARALLEL_PAGES = 4;
/** Whole reads tried when the count and the rows disagree. */
const READS = 2;

/**
 * What one page answers: the builder of `.select(..., { count: 'exact' })` (or of
 * `.rpc(name, args, { count: 'exact' })`) with a stable order and `.range(from, to)`.
 */
export interface PageAnswer<T, E = { code?: string | undefined }> {
  data: T[] | null;
  error: E | null;
  count: number | null;
}

export type AllRows<T, E = { code?: string | undefined }> =
  { data: T[]; error: null } | { data: null; error: E };

export interface ReadAllRowsOptions {
  /** Called once before the read throws for an incomplete list; the app's logger goes here. */
  onIncomplete?: (where: string) => void;
}

const INCOMPLETE = Symbol('incomplete');

async function readOnce<T, E>(
  page: (from: number, to: number) => PromiseLike<PageAnswer<T, E>>,
): Promise<AllRows<T, E> | typeof INCOMPLETE> {
  const first = await page(0, ROWS_PER_REQUEST - 1);
  if (first.error) return { data: null, error: first.error };
  const total = first.count;
  if (total === null) return INCOMPLETE;
  const rows = [...(first.data ?? [])];

  const starts: number[] = [];
  for (let from = ROWS_PER_REQUEST; from < total; from += ROWS_PER_REQUEST) starts.push(from);
  for (let i = 0; i < starts.length; i += PARALLEL_PAGES) {
    const answers = await Promise.all(
      starts.slice(i, i + PARALLEL_PAGES).map((from) => page(from, from + ROWS_PER_REQUEST - 1)),
    );
    for (const answer of answers) {
      if (answer.error) return { data: null, error: answer.error };
      if (answer.count !== total) return INCOMPLETE;
      rows.push(...(answer.data ?? []));
    }
  }
  return rows.length === total ? { data: rows, error: null } : INCOMPLETE;
}

/**
 * Reads every row through `page(from, to)`, which must ask for `count: 'exact'` and an order
 * that is total and the same on every request. Answers the first database error as it came, so
 * callers map it as before; throws AppError `internal` when the list stays incomplete.
 */
export async function readAllRows<T, E = { code?: string | undefined }>(
  where: string,
  page: (from: number, to: number) => PromiseLike<PageAnswer<T, E>>,
  options: ReadAllRowsOptions = {},
): Promise<AllRows<T, E>> {
  for (let read = 0; read < READS; read += 1) {
    const result = await readOnce(page);
    if (result !== INCOMPLETE) return result;
  }
  options.onIncomplete?.(where);
  throw new AppError('internal', `${where}: incomplete read`);
}
