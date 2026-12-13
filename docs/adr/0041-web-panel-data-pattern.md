# 0041 The web panel reads in server components and writes in server actions

- Status: accepted
- Date: 2026-12-13
- Work item: W37

## Context

CLAUDE.md says server state goes through TanStack Query with one query-key factory per feature. The phone app does that. The web panel never did: it is a Next.js App Router app whose pages are server components, and its writes are server actions. The rule as written did not describe the panel, so later readers could not tell which pattern is right there.

## Decision

The web panel keeps its pattern and CLAUDE.md now says so:

- Reads: a feature's `api/queries.ts` (server-only) is called by a route file or a server component. Results reach client components as props.
- Writes: a feature's `api/actions.ts` holds server actions (`'use server'`) that validate their input with zod again, check the role through the staff client, and answer an `ActionResult` (`{ ok, data }` or `{ ok: false, code }`, `src/lib/results.ts`). Route files pass actions to screens as props; client components call them through `useServerAction` (`src/lib/use-server-action.ts`) and refresh with `revalidatePath` or `router.refresh()`.
- No TanStack Query in the panel. The data-access rules stay: no Supabase or `fetch` in components or screens, and ESLint enforces it.

## Options considered

- Move the panel to TanStack Query: client-side fetching would need the Supabase session in the browser for every page and would give up server rendering behind the guard, for no gain on pages that are mostly tables and forms.
- Mix both: two ways to read the same data is what the architecture rules try to avoid.

## Consequences

A new panel feature follows the same `api/queries.ts` and `api/actions.ts` shape. Screens stay testable with plain props, and the gallery renders them with mock data and mock actions.
