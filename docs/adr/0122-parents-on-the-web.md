# 0122 Parents on the web: a front page, accounts and a read-only parent area

- Status: accepted; "the parent area reads only" is changed by [0143](0143-parents-add-children-on-the-web.md)
- Date: 2026-12-26
- Work item: W235

## Context

The web was the staff panel only: every guard read "signed in on the web" as "staff", and `/` led to sign-in. The owner decided on 26 December that parents create an account and sign in on the website, see their children's progress there and, later, subscribe. Admins keep signing in on the same page. Children do not use the website, and it holds no lessons, quizzes, exams or labs.

## Decision

- **One sign-in page, routed by role.** `src/lib/access/routes.ts` is still the one table of who may open what. `parent` joins the roles the web admits and may open `/family` and `/set-password` only. A path outside every area is open to staff, as before, and closed to parents, so a staff page added later is never open to a parent by omission. A kid is signed out, as before.
- **Two questions, never one.** Staff code asks `getCurrentStaff()` (through `staffClient()`), the parent area asks `getCurrentParent()` (through `parentClient()`). Neither answers the other's people, so a parent who posts a staff action's id from their own page is refused before any call is made; a test reads the staff features and fails if one makes its own client. Row-level security stays the real boundary.
- **The same rules as the phone.** Sign-up is email and password under `checkPassword()`, the 6-digit code from the email, then the second step of ADR 0026: the WhatsApp number first while `two-step-state` offers it, else the authenticator app. The role is never sent: `handle_new_user()` makes every self-made account a parent's. No answer says whether an address is registered. There is no Apple or Google sign-in on the web.
- **The idle limit covers parents too.** `panel_access()` keeps one row per web session whatever the role, so a parent's web session also ends after 30 quiet minutes. The phone app's sessions have no row there and are not affected.
- **The parent area reads only.** `features/parent` reads the progress views and functions under the parent's row-level security and groups them with the shared helpers, so the numbers equal the phone's. Another family's child answers like one that does not exist.
- **The switch is `PARENT_WEB=on`, an environment variable**, not an `app_settings` key: the front page is shown to visitors without a session, and `app_settings` is readable by signed-in users only. It is read in one place for people (`admittedRole()`) and by the pages it opens. Off, the web behaves as before: `/` leads to sign-in and a parent is refused.
- **Indexing.** `/`, `/privacy`, `/terms` and `/support` may be indexed while the switch is on, by their own metadata. Everything else keeps `X-Robots-Tag: noindex`.

## The Plan page (W240)

`/family/plan` says that IG-Skool is free for now while `billing-state` answers `free_period`, and that subscribing is not open yet otherwise. It names no plan and no price and has no pay button. On 26 December the owner chose a new model (Pro for each child, free lessons, payment on the website only), whose rules get their own record; the page is built on them once they exist.

## Options considered

- A second app or domain for parents: two deployments, two sets of headers and guards to keep equal, for a handful of pages.
- Opening `app_settings` to anonymous visitors for a database switch: a wider read policy for one boolean.
- Adding children on the web now: it needs the guardian consent step and the kid codes too. The empty state leads to the phone app.

## Consequences

- The owner sets `PARENT_WEB=on` in the web hosting and redeploys to open the site (docs/SETUP.md).
- A new staff page needs no change for parents. A new page for parents goes under `/family`.
