import { NextResponse, type NextRequest } from 'next/server';

import { confirmEmailLink } from '@/features/auth';

// The link in an invite or password-reset email. The answer redirects with a relative Location:
// `request.url` names the host the server listens on, not the one the browser used, and a
// redirect to another host would leave the new session cookies behind (found by e2e/live).
export async function GET(request: NextRequest) {
  const next = await confirmEmailLink(request.nextUrl.searchParams);
  return new NextResponse(null, { status: 303, headers: { Location: next } });
}
