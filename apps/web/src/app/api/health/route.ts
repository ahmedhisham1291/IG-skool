// For an uptime monitor: the web panel answers. A status and a time only, never a version,
// configuration or error detail (docs/OPERATIONS.md, "Uptime"). The proxy skips this path, so
// no session is read; the database is checked by the `health` Edge Function.

import { connection } from 'next/server';

const HEADERS = { 'cache-control': 'no-store' };

export async function GET() {
  await connection();
  return Response.json(
    { data: { status: 'ok', time: new Date().toISOString() } },
    { headers: HEADERS },
  );
}

export async function HEAD() {
  await connection();
  return new Response(null, { status: 200, headers: HEADERS });
}
