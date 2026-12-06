// The Supabase client for src/proxy.ts. It reads the session from the request and collects the
// cookies a token refresh writes, so the proxy can put them on whatever response it returns.

import 'server-only';
import { createServerClient } from '@supabase/ssr';
import type { Database } from '@ig-skool/shared';
import type { NextRequest, NextResponse } from 'next/server';

import { env } from '@/lib/env';
import { authCookieOptions, type PendingCookie } from './cookies';

export type ProxySupabase = ReturnType<typeof createServerClient<Database>>;

export interface ProxyClient {
  supabase: ProxySupabase;
  /** Copy the refreshed session cookies and their no-cache headers onto a response. */
  applyTo(response: NextResponse): NextResponse;
}

/** Null when Supabase is not configured: then nobody has a session. */
export function createSupabaseProxyClient(request: NextRequest): ProxyClient | null {
  if (!env.supabase) return null;
  const pending: PendingCookie[] = [];
  const headers: Record<string, string> = {};
  const supabase = createServerClient<Database>(env.supabase.url, env.supabase.anonKey, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, cacheHeaders) {
        for (const cookie of list) {
          // Later reads in this request (and the page it renders) see the new tokens.
          request.cookies.set(cookie.name, cookie.value);
          pending.push(cookie);
        }
        Object.assign(headers, cacheHeaders);
      },
    },
  });
  return {
    supabase,
    applyTo(response) {
      for (const { name, value, options } of pending) response.cookies.set(name, value, options);
      for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      return response;
    },
  };
}
