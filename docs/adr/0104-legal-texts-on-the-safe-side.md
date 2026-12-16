# 0104. Legal texts on the safe side (W173)

Date: 16 December 2026. Status: accepted (owner's decisions of 16 December 2026).

## Context

The owner launches Year 8 in Egypt only, on both stores, for all children including under 13, without WhatsApp codes and without a lawyer, and asked for "everything on the safe side". The terms still had `[Country of law]`, the privacy policy had the corrections of review item O-17 open (C-W5, B-9), and it described WhatsApp, Twilio and Expo Observe as if they were on.

## Decision

- **Terms**: governed by the laws of the Arab Republic of Egypt; disputes first by email, then the competent courts of Giza, unless Egyptian law gives the user another court; non-waivable consumer rights are kept. A parent must be an adult under Egyptian law. No placeholder is left.
- **Privacy policy** (version `2026-12-16`) names only what the code collects at launch, read in the code and `docs/DATA_MAP.md`: a child's username, first name and school year, learning records, files a teacher adds for one child, a hashed random install id, hashed sign-in codes (deleted within two days after they expire, B-9); IP address and user agent with Auth sessions, the Auth security log (90 days), request counts keyed by IP address (two days); Sentry reports hold an event name, a code, the app version and the role, and Sentry sees the sending IP address (C-W5: no device type or operating system is sent). Processors at launch: Supabase (Frankfurt), Mux, Cloudflare Turnstile, Resend, Expo (push and updates), Sentry, Vercel, Apple and Google sign-in for parents. WhatsApp and Twilio are described as not used; Expo Observe as switched off (the phone app is made to match in W174). Parents' rights: see, correct, delete (in the app and by email), withdraw consent by deleting; changes announced before they apply; a new consent is asked for before more children's data is collected. Apple 5.1.1(i)'s statement that providers protect the data at least as well as the policy is included.
- **Guardian consent** `2026-12-16`, published by a migration over the default `2026-12-13` (an admin's own text is not overwritten). Parents who accepted an older version are asked again by the app.

## Sources checked (16 December 2026)

- Egypt Law No. 151 of 2020: children's data is sensitive in all cases, explicit consent, rights, licensing (Art. 26), DPO (Art. 8), transfers (Art. 14 and 15), breach notice (Art. 7): https://www.dlapiperdataprotection.com/guide.pdf?c=EG
- Children under 18; guardian's written consent (under 15 only the guardian); proportionate age verification; licence covering children's data; requests acknowledged within six working days; Executive Regulations No. 816 of 2025, grace period to 31 October 2026: https://www.lw.com/en/offices/admin/upload/SiteAttachments/Egypts-Personal-Data-Protection-Regime-vs-the-GDPR-A-Comparison.pdf
- Consent separate from privacy notices and terms, Arabic as primary language: https://www.kennedyslaw.com/en/thought-leadership/article/2026/egypt-s-personal-data-protection-law-the-compliance-countdown-has-begun
- Apple App Review Guidelines 5.1.1(i), 5.1.1(v), 5.1.4: https://developer.apple.com/app-store/review/guidelines/
- Google Play User Data policy (privacy policy contents, deletion in and outside the app): https://support.google.com/googleplay/android-developer/answer/10144311
- Google Play Families policies (disclose all collection from children): https://support.google.com/googleplay/android-developer/answer/9893335

## For a lawyer to confirm later

1. The licence or permit from the Personal Data Protection Center for processing children's (sensitive) data and for transfers out of Egypt: the grace period ended on 31 October 2026, so this may be needed before launch.
2. Whether the in-app acceptance (stored with version, time and hash) is "written" guardian consent, and whether the parent must be verified more strongly.
3. Whether the consent, the privacy policy and the terms must be in Arabic (the app is English only).
4. Whether a data protection officer must be appointed and registered.
5. The publisher's legal name, form, registration number and address on the pages.
6. The courts of Giza, the age of an "adult" parent, liability limits and consumer law (Law No. 181 of 2018).
7. The deadline for answering requests (the pages promise an acknowledgement within six working days) and breach notices.
8. Processor agreements (DPAs) with each provider, and Expo's and Sentry's terms for data from children's devices (W174).

## Consequences

Switching on WhatsApp codes, Expo Observe or a new processor needs a new policy version first (docs/SETUP.md, "Legal pages").
