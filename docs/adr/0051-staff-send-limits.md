# 0051 Staff WhatsApp codes are not limited per address

- Status: accepted
- Date: 2026-12-13
- Review item: C-1 of the 13 December review

## Context

WhatsApp code sends are limited per number, per user, per client address (10 in 15 minutes, 40 a
day) and per network (30 and 120) (ADR 0026, F-13). The web panel calls the Edge Functions from
its own server, so the functions see the panel host's address for every staff member. With a
stable outgoing address the whole staff shared 40 codes a day: three staff accounts, or stolen
staff passwords at the first step, could use the day up, and then no one on the staff got a
sign-in code through the panel.

The per-address and per-network limits exist to cap what a flood of self-registered accounts can
cost (F-13). Staff accounts cannot be self-registered: an admin invites them, or gives the role
with `set-role`.

## Options considered

- A new shared key so the panel forwards each staff member's own address to the functions. It
  needs a new secret on two hosts, and the functions would have to trust a header from whoever
  holds the key.
- No per-address or per-network limit for staff roles. Needs no new key.

## Decision

`addressLimitsApply(role)` in `supabase/functions/_shared/second_step.ts` is the one rule: for a
caller whose role (from the session, through the shared guard) is teacher, editor or admin, the
address and network limits are neither checked nor counted. The per-number limits (1 a minute, 3
in 15 minutes, 10 a day) and the per-user limits (5 in 15 minutes, 15 a day) stay for everyone;
parents keep all four. Turnstile, the function's own limit and the lock on wrong codes are
unchanged.

The other limits keyed on the client address were checked: only `kid-sign-in` has them (wrong
codes and calls per address and per network). Its callers are kids' phones, never the panel, and
its limits are about guessing codes, so they stay as they are.

## Consequences

- A stolen staff password costs at most 15 codes a day per staff account, and each number at most
  10; the number of staff accounts is set by admins.
- Staff sends no longer use the shared budget, so parents behind the same network are not affected
  by staff either.
- Supabase Auth's own limits (sign-ins, verifications, token refreshes) still count per address,
  so the panel's staff share them; docs/SETUP.md says what to check on the hosted project.
