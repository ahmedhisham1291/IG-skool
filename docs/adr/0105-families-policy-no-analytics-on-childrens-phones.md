# 0105. Families policy: no analytics or error reports from children's phones (W174)

Date: 16 December 2026. Status: accepted.

## Context

The owner wants every school child to be able to download the app, so Google Play's target audience includes 9 to 12 and the Families policy applies; on the App Store children use it too (Guideline 5.1.4). The audit in `docs/store/families-audit.md` found three things on children's phones that the policies or the services' own terms do not cover: Expo Observe (third-party performance and crash analytics, about 90 days, with a country derived from the IP address; Expo "does not knowingly collect" children's data), Sentry (its terms: not for anyone under 16, no data protected by children's privacy laws), and no explicit block of the advertising id permission.

## Decision

- Expo Observe is off unless a build is made with `APP_OBSERVE=on`: the `expo-observe` config plugin sets consent `not-granted` (nothing collected on the phone) and `observeConfig()` keeps dispatching off. `extra.observe` carries the choice into the app.
- The phone's Sentry sink sends events only while a parent, teacher, editor or admin is signed in; never in a kid's session or while signed out.
- `com.google.android.gms.permission.AD_ID` is in `android.blockedPermissions`.
- Not changed: Turnstile on the student sign-in, Expo push and updates (needed to run the app), Apple and Google sign-in (parents only, optional). Their open points are in the audit.
- Not the Apple Kids Category (reasons in the audit and `app-store-checklist.md`).

## Consequences

The soft launch has no crash or performance data from phones unless a test build is made with `APP_OBSERVE=on` (for adult testers only), and no error reports from kids' phones; kids' problems come from the server's own logs and from parents. Turning either back on needs the privacy policy and the store answers changed first.

## Addendum (review of 20 December, night): Observe follows the role, even in a build with it on

A build made with `APP_OBSERVE=on` granted consent through the config plugin at the first launch,
before any JavaScript ran, and `startObserve()` turned dispatching on from the build flag alone, so
such a build would have measured a kid's session (D-23). Now, with expo-observe 58.1.0:

- The plugin's consent is always `not-granted`, whatever `APP_OBSERVE` says: nothing is collected
  before the role is known.
- `startObserve()` always configures `dispatchingEnabled: false`. Dispatching is saved on the
  device and runs only when the app goes to the background, so a grant saved by an adult's earlier
  launch sends nothing before the role is known.
- `observeForRole(role)` in `src/lib/observe.ts`, called from an effect in `useSessionGate` once
  the role or the signed-out state is known: for an adult in a build with the flag and an EAS
  project id it grants consent and then turns dispatching on; for a kid, or a signed-out phone, it
  turns dispatching off and then revokes consent, which deletes what the phone collected. A repeat
  of the same answer makes no call.
- The adult roles are written once, in `src/lib/roles.ts`, for Sentry, Observe and the auth routes.

Known limit: Observe starts collection at most once per launch. After a kid's session (or a
signed-out start) has revoked consent, a parent who signs in during the same launch is measured
only from the next launch. A launch that starts with a saved adult grant collects its start-up
metrics before the role is known; when the role turns out to be a kid's, the revoke deletes them
before anything is dispatched.
