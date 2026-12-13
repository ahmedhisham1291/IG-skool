# 0033 Consent texts: one source, every version kept

- Status: accepted
- Date: 2026-12-13
- Work item: W38

## Context

A kid account is made only after the parent accepts the guardian consent, and `consents` stores the version accepted. Until W38 the phone app showed its own built-in words with its own version, the text an admin edits (`app_settings` key `consent.guardian`) was never shown to a parent, and `create-kid` stored any version string a client sent (docs/SECURITY_REVIEW.md, F-18). A stored acceptance proved nothing about the words.

## Decision

- `consent.guardian` is the one source. It stays a public key of `app_settings` (it was already public, and `strong_session()` lets a signed-in parent read public keys): the words are no secret, like the terms. The phone app reads it and shows it; nothing is built in.
- Every published version is kept in `consent_texts(version, text, text_sha256, published_at)`. A trigger on `app_settings` writes the row when `consent.guardian` is saved; rows are never updated or deleted (a trigger refuses), and a version cannot be saved again with other words, not even by going back to an old one. Only admins read the table; nobody writes it but the trigger.
- `consents.text_version` is a foreign key to `consent_texts`, and a trigger copies the version's `text_sha256` into the consent, so each acceptance names words that exist and carries their hash. Clients no longer insert into `consents`: only `create-kid` does.
- `create-kid` reads the current version on the server and accepts only that one. Any other version (old, forged, or one the admin replaced while the parent was reading) is refused with `consent_outdated`; the app then reloads the text, unticks the box and asks the parent to read it again.
- Existing rows were backfilled: the current text, the first seeded text (`2026-12-08`), the words the app showed with `2026-12-v1`, and, for any other stored version, a row that says the words were not kept (its hash is null).

## Options considered

- Store a hash of the words in `consents` only: proves the words only if someone kept them elsewhere.
- Copy the full text into every consent: repeats up to 20,000 characters per kid.
- A function that returns the text: adds a call and a rate limit for words that are public anyway.

## Consequences

The admin page already required a new version for changed words; the database now enforces it for good, and the page shows a clear message when a version was used before. Changing the text makes any parent who is mid-way through adding a child read the new words.

The same migration closes two smaller gaps found in the W33 pass: a kid can no longer change their own `display_name` (the update policy on `profiles` is for adults), and the per-family kid limit is checked in a trigger that locks the parent's row, so two `create-kid` calls at once cannot pass it. The limit is written in SQL and in `MAX_KIDS_PER_FAMILY`; a `create-kid` test fails when they differ.
