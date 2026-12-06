import { NextResponse, type NextRequest } from 'next/server';

import { confirmEmailLink } from '@/features/auth';

// The link in an invite or password-reset email.
export async function GET(request: NextRequest) {
  const next = await confirmEmailLink(request.nextUrl.searchParams);
  return NextResponse.redirect(new URL(next, request.url));
}
