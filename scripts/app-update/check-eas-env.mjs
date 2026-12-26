// Run inside `eas env:exec <environment>` (scripts/app-update/release.sh): says which public
// values the phone app needs are missing from that EAS environment, and gives a hash of the
// Supabase address so production can be told apart from test without printing either address.
// Prints one line: EAS_ENV_CHECK {"missing":[...],"supabase":"<sha256 or empty>"}

import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const COMMON = ['EAS_PROJECT_ID', 'EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_ANON_KEY'];
export const REQUIRED = {
  // The test build is named "IG Skoool Test" on the phone (docs/adr/0060).
  test: [...COMMON, 'APP_NAME'],
  // The stores need the privacy page of the web panel. Without the Turnstile site key the app
  // sends no pass, and nobody can sign in from the day CAPTCHA is on (docs/SETUP.md, W24 step 6).
  production: [...COMMON, 'EXPO_PUBLIC_WEB_URL', 'EXPO_PUBLIC_TURNSTILE_SITE_KEY'],
};

/** @returns {{ missing: string[], supabase: string }} */
export function checkEnvironment(target, env) {
  const names = REQUIRED[target];
  if (!names) throw new Error('target must be test or production');
  const missing = names.filter((name) => !env[name]?.trim());
  const url = env.EXPO_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '') ?? '';
  const supabase = url ? createHash('sha256').update(url.toLowerCase()).digest('hex') : '';
  return { missing, supabase };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const result = checkEnvironment(process.argv[2], process.env);
  process.stdout.write(`EAS_ENV_CHECK ${JSON.stringify(result)}\n`);
}
