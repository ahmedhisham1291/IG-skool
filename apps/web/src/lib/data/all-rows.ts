// Every row of a list read, or a loud failure (docs/adr/0056). The Data API answers at most
// max_rows rows per request (supabase/config.jsonc, and the hosted default: 1,000) and cuts the
// rest with status 200 and no error, so a list a real school can push past that is read in
// pages. The first page asks for the exact total; the others follow in parallel, a few at a
// time. When the rows that arrived are not the total the database counted (a project with a
// lower max_rows, or rows added or removed between two pages), the read throws instead of
// handing a page a list with holes in it.

import { AppError } from '@ig-skool/shared';

import { logger } from '@/lib/logger';

/** The rows one request asks for: the Data API's max_rows. */
export const ROWS_PER_REQUEST = 1000;
/** Pages read at the same time after the first one. */
const PARALLEL_PAGES = 4;

type DbError = { code?: string | undefined };

/** What one page answers: the builder of `.select(..., { count: 'exact' }).range(from, to)`. */
export interface PageAnswer<T> {
  data: T[] | null;
  error: DbError | null;
  count: number | null;
}

export type AllRows<T> = { data: T[]; error: null } | { data: null; error: DbError };

function incomplete(where: string): never {
  logger.error('A list read came back incomplete', { where, reason: 'incomplete_read' });
  throw new AppError('internal', `${where}: incomplete read`);
}

/**
 * Reads every row through `page(from, to)`, which must ask for `count: 'exact'` and a stable
 * order. Answers the first database error as it came, so callers map it as before.
 */
export async function readAllRows<T>(
  where: string,
  page: (from: number, to: number) => PromiseLike<PageAnswer<T>>,
): Promise<AllRows<T>> {
  const first = await page(0, ROWS_PER_REQUEST - 1);
  if (first.error) return { data: null, error: first.error };
  const total = first.count;
  if (total === null) return incomplete(where);
  const rows = [...(first.data ?? [])];

  const starts: number[] = [];
  for (let from = ROWS_PER_REQUEST; from < total; from += ROWS_PER_REQUEST) starts.push(from);
  for (let i = 0; i < starts.length; i += PARALLEL_PAGES) {
    const answers = await Promise.all(
      starts.slice(i, i + PARALLEL_PAGES).map((from) => page(from, from + ROWS_PER_REQUEST - 1)),
    );
    for (const answer of answers) {
      if (answer.error) return { data: null, error: answer.error };
      if (answer.count !== total) return incomplete(where);
      rows.push(...(answer.data ?? []));
    }
  }
  if (rows.length !== total) return incomplete(where);
  return { data: rows, error: null };
}
