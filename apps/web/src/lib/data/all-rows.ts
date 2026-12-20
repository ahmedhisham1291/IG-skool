// Every row of a list read, or a loud failure (docs/adr/0056, 0079): `readAllRows` of
// @ig-skool/shared, which the phone reads through too, with the panel's logger.

import {
  type AllRows,
  type PageAnswer,
  ROWS_PER_REQUEST,
  readAllRows as readAllRowsOf,
} from '@ig-skool/shared';

import { logger } from '@/lib/logger';

export { ROWS_PER_REQUEST, type AllRows, type PageAnswer };

/**
 * Reads every row through `page(from, to)`, which must ask for `count: 'exact'` and a stable
 * order. Answers the first database error as it came, so callers map it as before.
 */
export function readAllRows<T>(
  where: string,
  page: (from: number, to: number) => PromiseLike<PageAnswer<T>>,
): Promise<AllRows<T>> {
  return readAllRowsOf(where, page, {
    onIncomplete: (w) =>
      logger.error('A list read came back incomplete', { where: w, reason: 'incomplete_read' }),
  });
}
