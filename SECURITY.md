# Security policy

IG-Skool is used by children, so we take reports seriously and answer quickly.

## Report a vulnerability

Please report privately. Do not open a public issue or pull request:

1. Email support@ig-skool.com with "Security" in the subject. When the repository's **Security** tab shows **Report a vulnerability** (GitHub private vulnerability reporting), you may use that instead; it is not switched on yet.
2. Describe the problem, the steps to reproduce it, and what an attacker could do with it. Do not include real personal data; invented accounts are enough.

The website names this address at `/.well-known/security.txt`.

We aim to acknowledge a report within 3 working days, to share a first assessment within 10 working days, and to tell you when it is fixed. We credit reporters who want to be named.

## Please do not

- Access, change or delete data that is not yours, or try to reach other users' accounts, especially children's.
- Run denial-of-service tests, spam, or social engineering against users or staff.
- Test against production beyond what is needed to show the problem.

Research done in good faith within these limits is welcome, and we will not take action against you for it.

## Scope

- The phone app (`apps/mobile`), the web panel (`apps/web`), the Edge Functions and database rules (`supabase/`), and the shared code (`packages/shared`).
- Outside services (Supabase, Mux, Twilio, Resend, Expo, Sentry, Cloudflare) are in scope only where our configuration of them is at fault; report flaws in the services themselves to their vendors.

## Supported versions

Only the latest release of the apps and the current `main` branch get security fixes.

## How we keep the code safe

The supply-chain and code-scanning checks are described in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#supply-chain); the security rules every change follows are in [`CLAUDE.md`](CLAUDE.md#security-rules).
