# Families audit: the phone app and its outside services

What the phone app sends out, checked against Google Play's Families policy (the app's target audience includes children under 13) and Apple's rules for apps used by children. Read in the code and config on 16 December 2026 (W174); not checked on a running phone. Policy pages read the same day:

- Google Play Families policies: https://support.google.com/googleplay/android-developer/answer/9893335
- Google Play target audience and app content: https://support.google.com/googleplay/android-developer/answer/9867159
- Google Play Data safety: https://support.google.com/googleplay/android-developer/answer/10787469
- Google Play User Data policy: https://support.google.com/googleplay/android-developer/answer/10144311
- Google API Services User Data Policy ("Child-directed apps"): https://developers.google.com/terms/api-services-user-data-policy
- Apple App Review Guidelines 1.3, 2.3.8, 5.1.1, 5.1.4: https://developer.apple.com/app-store/review/guidelines/
- Expo Observe store declarations: https://docs.expo.dev/eas/observe/reference/store-privacy-declarations/
- Expo update service store declarations: https://docs.expo.dev/eas-update/store-privacy-declarations/
- Expo terms and privacy policy: https://expo.dev/terms, https://expo.dev/privacy
- Sentry terms: https://sentry.io/legal/terms/in-app/
- Cloudflare Turnstile privacy addendum: https://cloudflare.com/turnstile-privacy-policy/

## The rules that apply

- **Google, mixed audience** (children and older users): no AAID, SIM serial, build serial, BSSID, MAC, SSID, IMEI or IMSI from children or users of unknown age; no API or SDK that is not approved for child-directed services, unless it sits behind a neutral age screen or collects no data from children; ads only from self-certified ads SDKs; disclose all collection from children; a privacy policy that matches the app. The location, `AD_ID` and "no unapproved SDK at all" rules are written for apps that *solely* target children; IG-Skool is mixed (Families page above).
- **Google sign-in**: a mixed-audience app "shouldn't require users to sign in to a Google Account", and users "must be able to access the application in its entirety without" it (API Services User Data Policy).
- **Apple**: 5.1.4 asks apps intended primarily for kids not to include third-party analytics or advertising, and children's privacy laws apply to every app; 1.3 (Kids Category) forbids sending personal or device information to third parties and links out of the app without a parental gate; 2.3.8 keeps "For Kids" and "For Children" for the Kids Category; 5.1.1(i) asks the privacy policy to confirm that third parties protect data as well as the policy says.

## Every outside call of the phone app

| What | Where in the code | Who uses it | What goes out | Verdict |
| --- | --- | --- | --- | --- |
| Supabase (our backend: Auth, database, functions, storage) | `src/lib/supabase.ts`, each feature's `api/` | Everyone | Account data, learning records, IP address and user agent | Our own service provider. Allowed; declared. |
| Mux video (HLS through `expo-video`, signed token) | `features/learn/components/LessonVideo.tsx` | Kids, parents | IP address, playback requests; no Mux Data SDK, no viewer id | Allowed; declared. |
| Cloudflare Turnstile, in a WebView of our own `/captcha` page on Vercel | `features/auth/components/CaptchaView.tsx` | Everyone, **including a kid typing a sign-in code** | IP address, TLS fingerprint, user agent; the WebView keeps Cloudflare's cookies and storage inside the app, as Cloudflare asks (W422) | Allowed in our reading: a security check, not analytics or ads, and Cloudflare says the signals are used only to detect bots. Cloudflare does not say it is approved for child-directed services: open point 1. |
| Vercel (hosts that page and the legal pages) | `EXPO_PUBLIC_WEB_URL` | Everyone | IP address, request | Hosting provider. Allowed; declared. |
| Sign in with Apple and Google (browser OAuth through Supabase, `expo-web-browser`) | `features/auth/api/oauth.ts`, adult form only | **Parents only**; optional, email and password always work | Nothing until the parent chooses it | Allowed: not required to use the app, and never offered on the student form (Google's mixed-audience rule above). |
| Expo push (`expo-notifications`; Apple and Google deliver) | `features/inbox/api/device.ts` | Everyone who allows notifications | Push token, a random installation id, notification title and text (a child's first name at most) | Needed for the service; push token declared as a device id. |
| Expo updates (`expo-updates`) | `app.config.ts`, `updates` | Everyone | Random installation id (`EAS-Client-ID`), IP address, app and runtime version, failed update ids | Needed to ship fixes; declared (device id, crash logs). Expo's terms and privacy policy do not address child-directed apps: open point 2. |
| **Expo Observe** (`expo-observe`) | `src/lib/observe.ts`, `app.config.ts` | Everyone | Was: installation id, device model, OS, start-up times, crash reports, IP address (Expo derives a country), kept about 90 days | **Changed in W174: off.** It is third-party analytics on children's phones, and Expo says it does not knowingly collect data from children. The config plugin now sets consent "not-granted" (nothing collected on the phone) and dispatching is off, unless a build is made with `APP_OBSERVE=on`. |
| **Sentry** (phone sink of the logger) | `src/lib/monitoring.ts` | Was: anyone, when `EXPO_PUBLIC_SENTRY_DSN` is set | Event name, codes, role, app version; Sentry sees the IP address | **Changed in W174: adult sessions only.** Sentry's terms say the service is not for anyone under 16 and must not be used with data protected by children's privacy laws. Nothing is sent while a kid is signed in or while nobody is. |
| Links our staff add to a lesson, the authenticator `otpauth:` link | `features/attachments/api/device.ts`, `features/auth/screens` | Kids (lesson links), adults | Opens the phone's browser or authenticator app | Allowed for a non-Kids-Category app. A lesson link leaves the app with no parental gate: one reason not to choose Apple's Kids Category. |
| Legal pages | `src/lib/legal.ts` | Parents | Opens the browser at our panel | Allowed. |
| `expo-device` | `src/lib/deviceIntegrity.ts` | Everyone | Nothing: a local rooted-phone check | Allowed. |
| KaTeX, labs, PDF viewer in WebViews | bundled assets | Everyone | Nothing: no CDN, no remote page | Allowed. |

**Advertising id and hardware ids.** No code reads an advertising id, IMEI, MAC, SSID, serial or phone number. The kid's device id is a random value the app makes (`src/lib/deviceId.ts`), and only its SHA-256 is stored. W174 adds `com.google.android.gms.permission.AD_ID` to `blockedPermissions`, so a library that declares it (Google Play services or Firebase, pulled in by push on Android) cannot put it in the merged manifest. Checked with `npx expo config --type introspect` (the permission is in the blocked list, and the Observe consent meta-data reads "not-granted"); **not checked on a built APK**: after the first Android build, run `aapt dump permissions` (or Play Console, App bundle explorer, Permissions) and confirm that no `AD_ID`, location or phone-state permission is listed.

No ads, no ads SDK, no in-app purchases, no location, Bluetooth or augmented reality.

## Apple's Kids Category: avoid it

Choose **Education**, not Kids. Reasons: the users are mostly 11 to 18 and accounts are owned by parents; the Kids Category is permanent once approved (1.3) and forbids links out of the app without a parental gate (lesson links, legal pages, Apple and Google sign-in) and any personal or device information sent to third parties (Turnstile, Mux, Expo push and updates all receive IP addresses). Outside the category, children can still download the app, Screen Time still applies, and 5.1.4 still applies: the app keeps to it (no ads, no analytics now that Observe is off). Do not use "For Kids" or "For Children" in the name, subtitle or description (2.3.8).

## Open points (for the owner, then a lawyer)

1. **Turnstile on the student sign-in.** Google allows an SDK in a mixed-audience app only if it is approved for child-directed services or collects no data from children. Turnstile is a web page in a WebView, not an SDK in the app, and is a security service; we judge it acceptable but Cloudflare publishes no statement for children's apps. Safest alternative if Google objects: drop the Turnstile token from `kid-sign-in` only and rely on its rate limits (60 calls and 20 wrong codes an hour per address, 5 wrong per device), which needs a server change and a security review.
2. **Expo push and updates** receive an install id and IP address from children's phones; both are needed to run the app. Expo's terms do not mention children's apps. Ask Expo for a data processing agreement.
3. **Sentry** stays off for children; for adults it needs a data processing agreement (Sentry's terms, section 4.4) before `EXPO_PUBLIC_SENTRY_DSN` or `SENTRY_DSN` is set in production.
4. **Lesson links** open the browser from a child's phone. Allowed outside the Kids Category; the panel lets only our own staff add them.
5. **Firebase for Android push** (W172, docs/adr/0101): when you create the Firebase project, answer **No** to "Enable Google Analytics for this project". The app contains no Firebase Analytics SDK, only messaging through `expo-notifications`; keep it that way.
6. **New build needed.** The Observe plugin and the blocked permission change the native side, so this reaches phones only with a new build (not an app update).
7. **Age screen.** No neutral age screen is needed: there are no ads, and children never create accounts; a parent creates them.
