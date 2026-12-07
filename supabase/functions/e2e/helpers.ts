// Helpers of the end-to-end tests. They run against the local Supabase stack in the CI `e2e`
// job (.github/workflows/ci.yml): real Auth, real Edge Functions, real database. Codes come from
// where the stack puts them: email codes from Mailpit, WhatsApp codes from the seed-only
// local_dev.sms_outbox, authenticator codes are made here from the enrolment secret.
//
// E2E_CAPTCHA=on means the stack runs with Supabase Auth CAPTCHA on and Cloudflare's always-pass
// test secret; E2E_CAPTCHA_TOKEN is then the matching dummy pass.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function need(...names: string[]): string {
  for (const name of names) {
    const value = Deno.env.get(name);
    if (value) return value;
  }
  throw new Error(`Set one of ${names.join(', ')} (see the e2e job in ci.yml).`);
}

export const URL = need('E2E_API_URL', 'API_URL');
export const ANON = need('E2E_ANON_KEY', 'ANON_KEY', 'PUBLISHABLE_KEY');
const SERVICE = need('E2E_SERVICE_ROLE_KEY', 'SERVICE_ROLE_KEY');
const DB_URL = need('E2E_DB_URL', 'DB_URL');
const MAILPIT = Deno.env.get('E2E_MAILPIT_URL') ?? 'http://127.0.0.1:54324';

export const CAPTCHA_ON = Deno.env.get('E2E_CAPTCHA') === 'on';
/** The pass to send: Cloudflare's dummy token while CAPTCHA is on, nothing while it is off. */
export const captchaToken: string | undefined = CAPTCHA_ON ? need('E2E_CAPTCHA_TOKEN') : undefined;

/** A password that passes the policy and is not on any leaked list. */
export const PASSWORD = 'quiet harbour lantern 4817';

export function anonClient(): SupabaseClient {
  return createClient(URL, ANON, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export const admin: SupabaseClient = createClient(URL, SERVICE, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

let counter = 0;
/** A unique name for this run, safe as an email name and a username. */
export function unique(prefix: string): string {
  counter += 1;
  return `${prefix}${Date.now().toString(36)}${counter}`.toLowerCase();
}

export function testEmail(prefix: string): string {
  return `${unique(prefix)}@example.com`;
}

// The fixed test numbers of the local Send SMS hook (seeds/local_auth_hooks.sql). Each test file
// uses its own numbers so that "the latest code" is always the one it asked for.
export const NUMBERS = {
  signUp: '+15555550100',
  signIn: '+15555550101',
  reset: '+15555550102',
  security: '+15555550103',
  securityNew: '+15555550104',
  locks: '+15555550105',
  enumeration: '+15555550106',
} as const;

async function psql(sql: string): Promise<string> {
  const out = await new Deno.Command('psql', {
    args: [DB_URL, '-Atqc', sql],
    stdout: 'piped',
    stderr: 'piped',
  }).output();
  if (!out.success) throw new Error(`psql failed: ${new TextDecoder().decode(out.stderr)}`);
  return new TextDecoder().decode(out.stdout).trim();
}

/** The latest WhatsApp code the local hook kept for a test number. */
export async function latestSms(phone: string): Promise<string> {
  const digits = phone.replace(/\D/g, '');
  const code = await psql(`set role service_role; select local_dev.latest_code('${digits}');`);
  if (!/^\d{6}$/.test(code)) throw new Error(`no code for ${phone}`);
  return code;
}

/** Runs SQL as the database owner, for checks the API does not expose. */
export function sql(text: string): Promise<string> {
  return psql(text);
}

interface MailSummary {
  ID: string;
  To: { Address: string }[];
  Subject: string;
}

/** The newest email to `to` whose subject matches, waiting up to 15 s for it to arrive. */
export async function latestMail(to: string, subject: RegExp): Promise<string> {
  let seen = '';
  for (let i = 0; i < 60; i++) {
    const res = await fetch(`${MAILPIT}/api/v1/messages?limit=200`);
    const list = (await res.json()) as { messages?: MailSummary[] };
    const mine = (list.messages ?? []).filter((m) =>
      m.To.some((r) => r.Address.toLowerCase() === to.toLowerCase()),
    );
    seen = mine.map((m) => m.Subject).join(' | ');
    const hit = mine.find((m) => subject.test(m.Subject));
    if (hit) {
      const msg = await fetch(`${MAILPIT}/api/v1/message/${hit.ID}`);
      const body = (await msg.json()) as { HTML?: string; Text?: string };
      return `${body.Text ?? ''}\n${body.HTML ?? ''}`;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`no email "${subject}" for ${to}; subjects seen: ${seen || 'none'}`);
}

export async function emailCode(to: string, subject: RegExp): Promise<string> {
  const body = await latestMail(to, subject);
  const code = /\b(\d{6})\b/.exec(body)?.[1];
  if (!code) throw new Error('no code in the email');
  return code;
}

// TOTP (RFC 6238, SHA-1, 6 digits, 30 s), as authenticator apps make it.
function base32(secret: string): Uint8Array<ArrayBuffer> {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const ch of secret.replace(/[\s=]/g, '').toUpperCase()) {
    bits += alphabet.indexOf(ch).toString(2).padStart(5, '0');
  }
  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  return bytes;
}

export async function totp(secret: string, at = Date.now()): Promise<string> {
  const step = BigInt(Math.floor(at / 1000 / 30));
  const msg = new Uint8Array(8);
  new DataView(msg.buffer).setBigUint64(0, step);
  const key = await crypto.subtle.importKey(
    'raw',
    base32(secret),
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign'],
  );
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
  const offset = (mac[mac.length - 1] ?? 0) & 0x0f;
  const n =
    (((mac[offset] ?? 0) & 0x7f) << 24) |
    ((mac[offset + 1] ?? 0) << 16) |
    ((mac[offset + 2] ?? 0) << 8) |
    (mac[offset + 3] ?? 0);
  return String(n % 1_000_000).padStart(6, '0');
}

/** A code that is not the right one. */
export function wrongCode(code: string): string {
  return String((Number(code) + 1) % 1_000_000).padStart(6, '0');
}

export interface Person {
  id: string;
  email: string;
  client: SupabaseClient;
}

/** A confirmed user of a role, made by the service role, signed in at aal1. */
export async function makeUser(
  role: 'parent' | 'teacher' | 'editor' | 'admin',
  prefix: string = role,
): Promise<Person> {
  const email = testEmail(prefix);
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    app_metadata: { role },
  });
  if (error || !data.user) throw new Error(`createUser: ${error?.code}`);
  const client = anonClient();
  const signIn = await client.auth.signInWithPassword({
    email,
    password: PASSWORD,
    options: { captchaToken },
  });
  if (signIn.error) throw new Error(`signIn: ${signIn.error.code}`);
  return { id: data.user.id, email, client };
}

/** Adds an authenticator app and returns its secret; the session becomes aal2. */
export async function addTotp(
  client: SupabaseClient,
): Promise<{ factorId: string; secret: string }> {
  const enrolled = await client.auth.mfa.enroll({
    factorType: 'totp',
    friendlyName: unique('app'),
  });
  if (enrolled.error) throw new Error(`enroll totp: ${enrolled.error.code}`);
  const { id, totp: t } = enrolled.data;
  const verified = await client.auth.mfa.challengeAndVerify({
    factorId: id,
    code: await totp(t.secret),
  });
  if (verified.error) throw new Error(`verify totp: ${verified.error.code}`);
  return { factorId: id, secret: t.secret };
}

/** Adds a WhatsApp number, reading the code from the local outbox; the session becomes aal2. */
export async function addWhatsapp(client: SupabaseClient, phone: string): Promise<string> {
  const enrolled = await client.auth.mfa.enroll({ factorType: 'phone', phone });
  if (enrolled.error) throw new Error(`enroll phone: ${enrolled.error.code}`);
  const challenge = await client.auth.mfa.challenge({
    factorId: enrolled.data.id,
    channel: 'whatsapp',
  });
  if (challenge.error) throw new Error(`challenge phone: ${challenge.error.code}`);
  const verified = await client.auth.mfa.verify({
    factorId: enrolled.data.id,
    challengeId: challenge.data.id,
    code: await latestSms(phone),
  });
  if (verified.error) throw new Error(`verify phone: ${verified.error.code}`);
  return enrolled.data.id;
}

/**
 * Moves a factor's last code request a few minutes back, as if time had passed. Auth sends one
 * WhatsApp code a minute per number; tests that enrol and then sign in at once need this.
 */
export async function ageFactor(factorId: string): Promise<void> {
  await psql(
    `update auth.mfa_factors set last_challenged_at = now() - interval '5 minutes' where id = '${factorId}'`,
  );
}

export async function aal(client: SupabaseClient): Promise<string | null> {
  const { data } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
  return data?.currentLevel ?? null;
}

/** strong_session() as the server sees this client's session. */
export async function strong(client: SupabaseClient): Promise<boolean> {
  const { data, error } = await client.rpc('strong_session');
  if (error) throw new Error(`strong_session: ${error.code}`);
  return data === true;
}

export interface FnAnswer {
  status: number;
  body: { data?: Record<string, unknown>; error?: { code: string; message: string } };
}

/** Calls an Edge Function with the client's session, as the apps do. */
export async function callFn(
  client: SupabaseClient,
  name: string,
  body: unknown,
): Promise<FnAnswer> {
  const { data } = await client.auth.getSession();
  const res = await fetch(`${URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      apikey: ANON,
      authorization: `Bearer ${data.session?.access_token ?? ANON}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  try {
    return { status: res.status, body: JSON.parse(text) };
  } catch {
    return {
      status: res.status,
      body: { error: { code: 'not_json', message: text.slice(0, 200) } },
    };
  }
}

/** A kid of a fresh parent with an authenticator app (a strong session). */
export async function makeKid(
  prefix: string,
): Promise<{ parent: Person; kidId: string; username: string }> {
  const parent = await makeUser('parent', prefix);
  await addTotp(parent.client);
  const username = unique(prefix);
  const created = await callFn(parent.client, 'create-kid', {
    first_name: 'Omar',
    username,
    consent_text_version: '2026-12',
  });
  if (created.status !== 200) throw new Error(`create-kid: ${JSON.stringify(created.body)}`);
  return { parent, kidId: String((created.body.data?.kid as { id: string }).id), username };
}

/** A new sign-in code for the kid, from the parent's app. */
export async function kidCode(parent: Person, kidId: string): Promise<string> {
  const res = await callFn(parent.client, 'device-code', { kid_id: kidId });
  if (res.status !== 200) throw new Error(`device-code: ${JSON.stringify(res.body)}`);
  return String(res.body.data?.code);
}

/** An 8-digit code that is not this one. */
export function wrongKidCode(code: string): string {
  return String((Number(code) + 1) % 100_000_000).padStart(8, '0');
}

/**
 * A client address for one call. Every test call comes from the runner's one address, so the
 * suite would share kid-sign-in's per-address limits; the local stack has no Cloudflare, so the
 * test sets `cf-connecting-ip` itself, as Cloudflare does for every real client. The per-device
 * limit, which these tests prove, does not depend on it.
 */
function testAddress(): string {
  const n = crypto.getRandomValues(new Uint8Array(2));
  return `198.18.${n[0]}.${n[1]}`;
}

/**
 * Signs a kid in with a code only, as the phone app does: kid-sign-in with the publishable key
 * and the Turnstile pass, then the session is set on a fresh client.
 */
export async function kidCodeSignIn(
  code: string,
  deviceId: string,
): Promise<{ answer: FnAnswer; client: SupabaseClient }> {
  const res = await fetch(`${URL}/functions/v1/kid-sign-in`, {
    method: 'POST',
    headers: {
      apikey: ANON,
      authorization: `Bearer ${ANON}`,
      'content-type': 'application/json',
      'cf-connecting-ip': testAddress(),
    },
    body: JSON.stringify({
      code,
      device_id: deviceId,
      ...(captchaToken ? { turnstile_token: captchaToken } : {}),
    }),
  });
  const text = await res.text();
  let answer: FnAnswer;
  try {
    answer = { status: res.status, body: JSON.parse(text) };
  } catch {
    answer = {
      status: res.status,
      body: { error: { code: 'not_json', message: text.slice(0, 200) } },
    };
  }
  const client = anonClient();
  const tokens = answer.body.data;
  if (tokens) {
    const set = await client.auth.setSession({
      access_token: String(tokens.access_token),
      refresh_token: String(tokens.refresh_token),
    });
    if (set.error) throw new Error(`setSession: ${set.error.code}`);
  }
  return { answer, client };
}

/** A raw Auth request, to compare whole answers byte for byte. */
export async function rawAuth(
  path: string,
  body: Record<string, unknown>,
): Promise<{ status: number; body: unknown }> {
  const res = await fetch(`${URL}/auth/v1${path}`, {
    method: 'POST',
    headers: { apikey: ANON, 'content-type': 'application/json' },
    body: JSON.stringify(
      captchaToken ? { ...body, gotrue_meta_security: { captcha_token: captchaToken } } : body,
    ),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}
