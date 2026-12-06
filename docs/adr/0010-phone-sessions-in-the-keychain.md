# Phone sessions in the keychain, split into chunks

- Status: accepted
- Date: 2026-12-07
- Work item: W04

## Context

The security rules keep phone sessions in the iOS keychain and the Android keystore. Expo SecureStore is that store, but it holds values of about 2 KB at most, and a Supabase session (access token, refresh token and user) is larger. Supabase's Expo guide offers two ways: AsyncStorage in plain text, or AES in JavaScript with only the key in SecureStore.

## Decision

The phone app's Supabase client stores its session through `src/lib/secureStorage.ts`, which splits a value into chunks of 1,800 characters under one key prefix in SecureStore (`AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`) and keeps a chunk count next to them. The web export (gallery and screenshots only) keeps the session in memory. The app keeps only the user id of a session in its own state; tokens stay inside supabase-js and the keychain.

## Options considered

- AsyncStorage: plain text on the device and in backups. Refused by the security rules.
- AES with `aes-js` and `react-native-get-random-values`, key in SecureStore: two more dependencies and our own crypto code, for no gain over the keychain.

## Consequences

- No new dependency, and the whole session is in hardware-backed storage, never in a backup (Android backup is off as well).
- A session read is a few SecureStore calls instead of one; the cost is small and happens at start and on refresh.
- Revisit if SecureStore lifts its size limit, or if sessions grow past a handful of chunks.
