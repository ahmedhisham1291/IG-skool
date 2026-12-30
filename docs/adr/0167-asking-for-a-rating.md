# 0167 Asking a parent for a rating

- Status: accepted
- Date: 2026-12-30
- Work item: W457

## Decision

- A parent who opens a submitted chapter exam of their child with 80% or more is asked to rate the app as they leave it, at most once in 120 days on that phone. A kid is never asked.
- It is the system's own sheet through `expo-store-review`: Apple refuses a sheet of our own making, and allows the system's about three times a year. Neither system tells us whether the sheet showed or what was chosen, so nothing depends on it.
- Only a parent with a good result is asked, but nobody is asked first whether they like the app: filtering unhappy people away from the store is against its rules.

## Consequences

- `expo-store-review` holds native code, so the fingerprint changes (0064): an installed build without it gets no more updates over the air. The build that goes to the stores next must be made after this item.
- On TestFlight Apple does not take a rating; the sheet can only be seen there.
