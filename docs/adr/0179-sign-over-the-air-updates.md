# 0179 Sign over-the-air updates

- Status: accepted
- Date: 2026-12-31
- Work item: W492
- Changes: 0064 (the fingerprint runtime version), how `updates` is built in `app.config.ts`

## Context

The app ships JavaScript over the air through EAS Update (`updates.url = https://u.expo.dev/<project>`, docs/adr/0064), but the bundles were not signed: the app ran whatever that channel served. Anyone able to publish an update — a leaked `EXPO_TOKEN` (the workflows read it), or a compromised Expo account or project — could push arbitrary JavaScript to every installed app, children's devices included, with no App Store or Play review in the path. That is remote code execution across the whole fleet, and the users are children, so it is worth closing before the store release.

A security review on 31 December 2026 flagged this as the main open application risk after the content repository was made private.

## Decision

- Turn on Expo Updates code signing. A key pair and a certificate are generated once (`npx expo-updates codesigning:generate`). The certificate is embedded in the native build; the app rejects any update whose signature does not verify against it.
- The certificate is public and is committed at `apps/mobile/certs/certificate.pem`. The private key is a secret: it is never committed (`.gitignore`), and it signs each `eas update` (an EAS secret, or `--private-key-path` on a trusted machine). `docs/SETUP.md` has the steps.
- `app.config.ts` adds `codeSigningCertificate` and `codeSigningMetadata` (`keyid: 'main'`, `alg: 'rsa-v1_5-sha256'`) to `updates` only when `CODE_SIGNING_CERTIFICATE` is set and updates are on. With the variable blank, updates stay unsigned exactly as before, so the change is safe to merge before the key exists (`codeSigningOf`, mirrors `GOOGLE_SERVICES_JSON`).
- The certificate is part of the fingerprint (docs/adr/0064): turning signing on, or rotating the key, needs a new native build, which is correct — an embedded certificate can only change with the binary.

## Consequences

- Once the certificate is embedded in a build, that build runs only updates signed by the matching private key. A stolen `EXPO_TOKEN` or a compromised Expo account can no longer push code the app will execute.
- The first signed build does not reach apps already installed over the air: existing installs keep accepting unsigned updates until a new native build (a new store release) carries the certificate. Signing protects builds made from this point on.
- The private key becomes a release-critical secret. Losing it means no further updates can be signed for the current certificate until a new build ships a new one; leaking it reopens the hole. Store it where the release owner keeps other signing material.
- Local `eas update` runs now need the private key, or they must be run through EAS where the key is stored.
