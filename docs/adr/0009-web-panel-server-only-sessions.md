# 0009 Web panel: server-only sessions, a per-request nonce, and a guard in the proxy

- Status: accepted
- Date: 2026-12-07
- Work item: W05

## Context

The security rules ask for `httpOnly` session cookies, a nonce-based Content-Security-Policy with no inline scripts, sign-out after 30 idle minutes, and an `aal2` session on every panel page. Supabase's browser client keeps the session in cookies that JavaScript can read, and a nonce cannot be put into a page that was prerendered at build time.

## Decision

- The session cookies are `httpOnly`, `secure` and `sameSite=lax`. The browser never holds a token, so every Supabase call of the panel runs on the server: server components, server actions and the proxy (`src/lib/supabase/`). There is no browser Supabase client.
- `src/proxy.ts` makes a nonce for each request, refreshes the session and runs one pure guard, `decideAccess` in `features/access`, which decides between the page, sign-in, the second step and enrolment. Panel layouts check the session again with `getCurrentStaff()`, so no page trusts the proxy alone.
- The root layout reads the request headers, so every page renders per request and Next.js can put the nonce on its scripts. Partial prerendering gives nothing to a panel that is behind sign-in.
- Idle sign-out is enforced twice: the proxy refuses a session whose `igs_seen` cookie (httpOnly, set on each request) is older than 30 minutes or missing, and the page warns at 28 minutes and signs out at 30 even when no request is made. Activity in one tab keeps the others alive.

## Options considered

- The Supabase browser client: simpler client code, but tokens readable by any script on the page.
- A hash-based CSP with static pages: needs every inline script hashed at build time, which Next.js does not do for its own scripts.

## Consequences

- Later pages fetch in server components or call server actions in a feature's `api/`; client components get data as props or through those actions.
- A library that adds a `<style>` element must read the nonce (`StyleNonce` passes it to `get-nonce` for Radix). Server HTML may not carry `style="..."` attributes; the screenshots and the smoke test fail on any CSP violation.
