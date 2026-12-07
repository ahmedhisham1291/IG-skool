# 0021 Error monitoring: Sentry as a sink of the loggers, without the Sentry SDKs

Date: 2026-12-07. Work item: W21.

## Context

The stack names Sentry and Expo Observe for monitoring. The users are children aged 13 to 16, so monitoring may not send who they are: no ids, names, usernames, emails, phone numbers, request bodies, session replays or screenshots. Every app already has a logger whose lines are "an event name and an error code, never a raw response or error object".

The Sentry SDKs (`@sentry/react-native`, `@sentry/nextjs`, `@sentry/deno`) collect much more by default (breadcrumbs of clicks and requests, URLs, device context, the IP address, error messages), offer replay and screenshots, need a native build step and a Metro and Next.js build wrapper, and bring a large dependency tree with an install script (`@sentry/cli`). Keeping them safe would mean turning off many defaults in three places and trusting that a later version adds none.

## Decision

- One pure module in `packages/shared/src/monitoring/` builds a Sentry event as an envelope request and scrubs it. An event holds: the event name, the tags `reason`, `where`, `name` (an error's class) and `status`, the caller's `role`, the app, the environment and the release. Every value must be a short code: anything with `@`, `+`, quotes, brackets, query characters, a run of 6 or more digits, a uuid, a long hex run or a long letter-and-digit run (tokens) becomes `[redacted]`. No `user`, `request`, `contexts`, `breadcrumbs`, `extra` or stack trace is ever built. The platform is `other`, for which Sentry does not infer the sender's IP address.
- Each runtime sends that request with its own `fetch`, as a sink of its existing logger: `apps/mobile/src/lib/monitoring.ts`, `apps/web/src/lib/monitoring.ts` (server only), `supabase/functions/_shared/monitoring.ts`. A missing DSN (`SENTRY_DSN`, and `EXPO_PUBLIC_SENTRY_DSN` for the phone, which can only read public variables) leaves monitoring off. Sending never throws into the app.
- Unhandled errors reach the logger by class name only: the phone's global error handler and render error boundary, the web panel's `onRequestError` hook, and the functions' handler.
- Expo Observe (`expo-observe`) runs in the phone app for start-up timings and native crash reports. Its JavaScript error recording, network traces and navigation integrations are off: error messages may quote what a user typed, and routes carry ids. It dispatches only from release builds of a project linked to EAS.
- Tests in each place prove that personal data put into a log line does not reach the event.

## Consequences

- An event says what failed and where, not why in words: debugging uses the event name, the code, the release and the server logs (functions and web keep the full line in their own logs, which stay inside Supabase and the web host).
- No JavaScript stack traces or source maps in Sentry at launch. If they are needed later, they can be added to the shared builder as file and function names only, still without messages.
- The browser side of the web panel does not report to Sentry; its errors surface through the server actions it calls. Adding it would need a public DSN and a `connect-src` entry in the Content-Security-Policy.
- No new SDK in any app; one small dependency (`expo-observe`) from Expo itself.
