// A fake Data API for the tests of the real stores: supabase-js over a fetch the test answers.
// Lists are answered as the real one does (docs/adr/0056, 0079): at most MAX_ROWS rows per request
// whatever was asked, cut with status 200 and no error, with the exact total in Content-Range only
// when the request asked for `count: 'exact'`.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/** max_rows of supabase/config.jsonc and of the hosted projects. */
export const MAX_ROWS = 1000;

export function json(body: unknown, headers: Record<string, string> = {}, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

/**
 * One page of `rows` for this request: its offset and limit, cut at MAX_ROWS. `countSkew` is added
 * to the exact count, as if rows came or went between two pages.
 */
export function pageOf(rows: readonly unknown[], req: Request, countSkew = 0): Response {
  const url = new URL(req.url);
  const from = Number(url.searchParams.get('offset') ?? 0);
  const asked = Number(url.searchParams.get('limit') ?? rows.length);
  const page = rows.slice(from, from + Math.min(asked, MAX_ROWS));
  const counted = (req.headers.get('prefer') ?? '').includes('count=exact');
  const total = counted ? String(rows.length + countSkew) : '*';
  const range = page.length > 0 ? `${from}-${from + page.length - 1}` : '*';
  return json(page, { 'content-range': `${range}/${total}` });
}

/** A service-role client whose every request goes to `handle`. */
export function fakeClient(handle: (req: Request) => Promise<Response> | Response): SupabaseClient {
  return createClient('http://localhost:54321', 'a test api phrase', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => Promise.resolve(handle(new Request(input, init))) },
  });
}
