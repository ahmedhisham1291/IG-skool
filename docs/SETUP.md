# Setup a human must do

Accounts, keys and settings that coding agents cannot create. Each feature is switched by environment variables: with a variable missing the feature is off and everything else still runs. Put values in the `.env.example` files' real copies (`.env`, `.env.local`), in the Supabase project's secrets, or in the hosting provider. Never commit them.

## Needed for development

| What | Why | Where the values go |
| --- | --- | --- |
| Docker Desktop on the Mac | The local Supabase stack runs in Docker. | Nothing to store. |
| Xcode and Android Studio (or Expo Go on a phone) | Run the phone app in a simulator or emulator. | Nothing to store. |

## Needed before launch

| Account | Why | Environment variables |
| --- | --- | --- |
| Supabase (hosted project) | Database, auth, storage and Edge Functions in production. | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` |
| Mux | Lesson video upload and signed playback. Create an access token and a signing key, and a webhook pointing at the `mux-webhook` function. | `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY`, `MUX_WEBHOOK_SECRET` |
| Resend | Email (teacher invites, weekly reports). Verify the sending domain. | `RESEND_API_KEY`, `EMAIL_FROM` |
| Sentry | Error monitoring for the apps and functions. | `SENTRY_DSN` |
| Twilio (Verify) with a WhatsApp Business sender | Sign-in codes on WhatsApp. Meta has to approve the business and the sender, which can take days: start early. Until it is connected, the authenticator app and the code in the parent's app are the second step. | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID` |
| Cloudflare Turnstile | Bot protection on sign-up, sign-in and code requests. | `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `EXPO_PUBLIC_TURNSTILE_SITE_KEY` |
| Expo (EAS) | Builds, store submission, push notifications and Expo Observe. | Logged in with `eas login`; no variable in the repo. |
| Apple Developer Program | Publish the iPhone app; push notification key. | `APP_BUNDLE_ID` (default `com.igskool.app`) |
| Google Play Console | Publish the Android app. | `APP_BUNDLE_ID` |
| Web hosting (e.g. Vercel) | Host the web panel. | The `NEXT_PUBLIC_*` variables above. |
| A domain | Web panel address and email sending domain. | `EMAIL_FROM` |

Also choose the final app name and bundle identifier (`APP_NAME`, `APP_BUNDLE_ID`); "IG Skool" and `com.igskool.app` are working values.

## Repository settings (optional)

- Branch protection on `main` that requires the CI jobs `checks`, `web-build`, `mobile-bundle`, `db`, `functions`, `secrets` and `supply-chain`, and the `CodeQL` checks. Agents do not change repository settings.
- Security settings: turn on private vulnerability reporting (used by `SECURITY.md`), Dependabot alerts and Dependabot security updates. `.github/dependabot.yml` already limits version updates to 5 open pull requests a week.
