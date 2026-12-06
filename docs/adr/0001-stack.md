# 0001 The stack: Expo, Next.js, Supabase, one pnpm monorepo

- Status: accepted
- Date: 2026-12-06
- Work item: W01, W26

## Context

One small team, mostly coding agents, builds a phone app for iPhone and Android and a web panel for parents, teachers and editors. The users include children, so data must be minimal and access rules strict. The app is free at launch, so running costs should be low until it grows.

## Decision

- One pnpm and Turborepo monorepo in TypeScript (strict) with `apps/mobile`, `apps/web`, `packages/shared` and `supabase/`.
- Phone: Expo (SDK 58) with Expo Router, one codebase for iPhone and Android.
- Web: Next.js App Router with Tailwind CSS and shadcn/ui.
- Backend: Supabase: Postgres with row-level security for every permission, Auth with multi-factor sign-in, Storage, and Edge Functions (Deno) for every privileged write.
- Shared logic (marking, password policy, schemas, error shape) in `packages/shared`, pure TypeScript that runs in Node, Deno and React Native.
- Outside services each behind an interface switched by environment variables: Mux (video), Resend (email), Expo push, Twilio Verify (WhatsApp codes), Sentry, Cloudflare Turnstile.

## Options considered

- Native Swift and Kotlin apps: two codebases for a small team.
- Flutter: a second language next to the TypeScript web panel, and no shared code with the functions.
- A custom Node API on our own servers: we would write and run auth, MFA, storage and access control ourselves. Supabase gives these with access rules in SQL that tests can prove.
- Firebase: access rules are less expressive than Postgres RLS for families, classes and teachers, and reporting needs SQL.

## Consequences

- One language end to end; types generated from the database reach both apps.
- Access control lives in SQL and is tested with pgTAP; the apps only hide what the server refuses.
- We depend on Supabase, Expo and Vercel-style hosting. The data is plain Postgres, so leaving Supabase is possible.
- Expo SDK and React Native upgrades are planned work items, not routine Dependabot merges.
