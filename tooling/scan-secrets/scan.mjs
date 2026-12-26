// Scans build output that ships to browsers or phones for secrets (W20). Fails when it finds:
//   * the value of a server-only variable that is set while scanning (CI sets canaries), or
//   * the shape of a well-known secret: a Supabase service-role JWT, a private key, or the API
//     keys of the outside services the server uses.
// Usage: node tooling/scan-secrets/scan.mjs <dir> [<dir> ...]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Variables that must never reach a client bundle (CLAUDE.md, "Environment variables"). */
export const SERVER_ONLY = [
  'SUPABASE_SERVICE_ROLE_KEY',
  'MUX_TOKEN_ID',
  'MUX_TOKEN_SECRET',
  'MUX_SIGNING_KEY_ID',
  'MUX_SIGNING_PRIVATE_KEY',
  'MUX_WEBHOOK_SECRET',
  'RESEND_API_KEY',
  'TWILIO_ACCOUNT_SID',
  'TWILIO_AUTH_TOKEN',
  'TWILIO_VERIFY_SERVICE_SID',
  'TWILIO_VERIFY_RESET_SERVICE_SID',
  'TURNSTILE_SECRET_KEY',
  'CRON_SECRET',
  'EXPO_ACCESS_TOKEN',
  'SENTRY_AUTH_TOKEN',
];

export const PATTERNS = [
  // "role":"service_role" inside a base64url JWT payload, at each of the three alignments.
  {
    name: 'service-role JWT',
    re: /eyJ[\w-]*(?:InJvbGUiOiJzZXJ2aWNlX3JvbGU|yb2xlIjoic2VydmljZV9yb2x|cm9sZSI6InNlcnZpY2Vfcm9)/,
  },
  { name: 'private key', re: /-----BEGIN (?:RSA |EC |ENCRYPTED )?PRIVATE KEY-----/ },
  { name: 'Resend API key', re: /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/ },
  { name: 'Twilio API key', re: /\bSK[0-9a-f]{32}\b/ },
  { name: 'Expo access token', re: /\bexpo_[A-Za-z0-9]{30,}/ },
  { name: 'Sentry auth token', re: /\bsntrys_[A-Za-z0-9+/=_-]{40,}/ },
];

const TEXT = /\.(?:js|mjs|cjs|map|json|html|css|txt|hbc|bundle)$/;

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const info = statSync(path);
    if (info.isDirectory()) {
      if (name !== 'cache') yield* files(path);
    } else if (TEXT.test(name) && info.size < 50_000_000) yield path;
  }
}

/** Every finding in the text: the rule's name, never the matched value. */
export function findSecrets(text, env = process.env) {
  const found = [];
  for (const { name, re } of PATTERNS) if (re.test(text)) found.push(name);
  for (const key of SERVER_ONLY) {
    const value = env[key];
    if (value && value.length >= 8 && text.includes(value)) found.push(`value of ${key}`);
  }
  return found;
}

function main(dirs) {
  if (dirs.length === 0) throw new Error('Give one or more build output folders.');
  let count = 0;
  const problems = [];
  for (const dir of dirs) {
    for (const path of files(dir)) {
      count++;
      for (const what of findSecrets(readFileSync(path, 'latin1')))
        problems.push(`${path}: ${what}`);
    }
  }
  if (count === 0) throw new Error(`No build output found in ${dirs.join(', ')}.`);
  if (problems.length > 0) {
    console.error(`Secrets in the build output:\n${problems.join('\n')}`);
    process.exit(1);
  }
  console.log(`No secrets in ${count} files.`);
}

if (import.meta.url === `file://${process.argv[1]}`) main(process.argv.slice(2));
