// A bundled lesson lab, alone, for the sandboxed frame of the lesson preview (docs/adr/0034).
// Editors and admins only (the proxy's guard). The page runs under LAB_CSP: inline code only,
// no request off the page, an opaque origin, framed by the panel and nothing else.

import { labPage } from '@/features/labs';
import { LAB_CSP } from '@/lib/security-headers';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/admin/content/labs/[slug]'>,
) {
  const { slug } = await params;
  const page = labPage(slug);
  const headers = {
    'Content-Security-Policy': LAB_CSP,
    'X-Frame-Options': 'SAMEORIGIN',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Cache-Control': 'private, max-age=300',
  };
  if (page === null) {
    return new Response('Not found', {
      status: 404,
      headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  return new Response(page, {
    headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' },
  });
}
