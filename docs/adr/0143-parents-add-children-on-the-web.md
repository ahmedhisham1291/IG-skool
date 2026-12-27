# 0143 Parents add a child and turn the weekly email off on the website

- Status: accepted
- Date: 2026-12-27
- Work item: W425

## Context

The parent area only read (0122): its empty state sent the parent to the phone app to add a child. The weekly email told parents to turn it off "in the app settings", and the website had no settings. The owner asked for both on the website.

## Decision

- **No new write path.** Adding a child calls `create-kid`, and the switch calls `set_notification_prefs()`, as the phone app does. Consent, family limit, username, ownership and rate limit are checked there. The form names no parent: the parent's id comes from the session.
- **One form for two features.** `features/add-child` holds the dialog, its rules and the body for the functions. `features/people` (an admin) and `features/parent` each keep their own words and their own server action, which asks for its own role.
- **The family limit is not shown in advance.** The server refuses the child that is one too many, and the form says so.
- **Settings holds one switch**, "Weekly progress email", saved as soon as it is changed. While `feature.weekly_email` is off the page says that the email is off for everyone and shows no switch.
- **The email names both places.** It is plain text and has no link: the functions do not know the website's address.

## Consequences

- A child's sign-in code is still made in the phone app only; the family page says so.
- Removing a child and the push preference stay in the phone app.
