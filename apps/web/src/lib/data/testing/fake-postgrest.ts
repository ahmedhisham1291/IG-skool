// A fake Data API for tests of reads that must see every row. It answers like PostgREST does:
// at most `maxRows` rows per request (max_rows in supabase/config.jsonc, 1,000 on hosted
// projects), cut with status 200 and no error; `range()` as offset and limit; the total only
// when the request asked for `count: 'exact'`. It records every request so a test can count the
// round trips and the ids sent in a URL.

type Row = Record<string, unknown>;
type DbError = { code: string };
type Source = () => Row[] | DbError;

export interface FakeRequest {
  target: string;
  counted: boolean;
  offset: number;
  limit: number | null;
  /** How many values an `in` filter carried (each one lengthens the URL of a GET). */
  inValues: number;
}

export interface FakeServer {
  tables: Record<string, Row[]>;
  rpcs?: Record<string, (args: Record<string, unknown>) => Row[] | DbError>;
  maxRows: number;
  requests: FakeRequest[];
}

function isError(value: Row[] | DbError): value is DbError {
  return !Array.isArray(value);
}

function compare(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  return String(a) < String(b) ? -1 : 1;
}

function builder(server: FakeServer, target: string, source: Source, counted: boolean) {
  const filters: Array<(row: Row) => boolean> = [];
  const orders: Array<[string, boolean]> = [];
  const request: FakeRequest = { target, counted, offset: 0, limit: null, inValues: 0 };

  function run() {
    server.requests.push(request);
    const all = source();
    if (isError(all)) return { data: null, error: all, count: null };
    const rows = all.filter((row) => filters.every((keep) => keep(row)));
    if (orders.length > 0) {
      rows.sort((a, b) => {
        for (const [column, ascending] of orders) {
          const order = compare(a[column], b[column]);
          if (order !== 0) return ascending ? order : -order;
        }
        return 0;
      });
    }
    const limit = Math.min(request.limit ?? Infinity, server.maxRows);
    const data = rows.slice(request.offset, request.offset + limit);
    return { data, error: null, count: request.counted ? rows.length : null };
  }

  const chain = {
    select: (_columns?: string, options?: { count?: string }) => {
      if (options?.count === 'exact') request.counted = true;
      return chain;
    },
    eq: (column: string, value: unknown) => (filters.push((r) => r[column] === value), chain),
    is: (column: string, value: unknown) => (filters.push((r) => r[column] === value), chain),
    /** Only `.not(column, 'is', null)`. */
    not: (column: string) => (
      filters.push((r) => r[column] !== null && r[column] !== undefined),
      chain
    ),
    in: (column: string, values: readonly unknown[]) => {
      request.inValues += values.length;
      filters.push((r) => values.includes(r[column]));
      return chain;
    },
    order: (column: string, options?: { ascending?: boolean }) => (
      orders.push([column, options?.ascending !== false]),
      chain
    ),
    limit: (n: number) => ((request.limit = n), chain),
    range: (from: number, to: number) => {
      request.offset = from;
      request.limit = to - from + 1;
      return chain;
    },
    maybeSingle: async () => {
      const answer = run();
      return { data: answer.data?.[0] ?? null, error: answer.error };
    },
    then: <T>(
      resolve: (value: ReturnType<typeof run>) => T,
      reject?: (reason: unknown) => T,
    ): Promise<T> => Promise.resolve().then(run).then(resolve, reject),
  };
  return chain;
}

/** A client with `from` and `rpc` that answers from the server's rows. */
export function fakePostgrest(server: FakeServer) {
  return {
    from: (table: string) => builder(server, table, () => server.tables[table] ?? [], false),
    rpc: (name: string, args: Record<string, unknown> = {}, options?: { count?: string }) =>
      builder(
        server,
        name,
        () => server.rpcs?.[name]?.(args) ?? { code: 'PGRST202' },
        options?.count === 'exact',
      ),
  };
}
