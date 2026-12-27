// Helpers of the end-to-end tests. They run against the local Supabase stack in the CI `e2e`
// job (.github/workflows/ci.yml): real Auth, real Edge Functions, real database. Codes come from
// where the stack puts them: email codes from Mailpit, the WhatsApp code is the fixed code of the
// functions' mock sender (WHATSAPP_MOCK_CODE), authenticator codes are made here from the secret.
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
const MAILPIT = Deno.env.get('E2E_MAILPIT_URL') ?? 'http://127.0.0.1:24324';

export const CAPTCHA_ON = Deno.env.get('E2E_CAPTCHA') === 'on';
/** The pass to send: Cloudflare's dummy token while CAPTCHA is on, nothing while it is off. */
export const captchaToken: string | undefined = CAPTCHA_ON ? need('E2E_CAPTCHA_TOKEN') : undefined;

/** A password that passes the policy and is not on any leaked list. */
export const PASSWORD = 'Quiet harbour lantern 4817!';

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

// Numbers for the WhatsApp step. The local stack's functions run with WHATSAPP_MOCK_CODE: they
// send nothing and accept that one code (adr 0026). Each test file uses its own numbers.
export const NUMBERS = {
  signUp: '+15555550100',
  signIn: '+15555550101',
  reset: '+15555550102',
  security: '+15555550103',
  securityNew: '+15555550104',
  locks: '+15555550105',
  enumeration: '+15555550106',
  recovery: '+15555550107',
  recoveryNew: '+15555550108',
  unknown: '+15555550109',
} as const;

/** The fixed WhatsApp code of the local stack (WHATSAPP_MOCK_CODE of the functions). */
export const WHATSAPP_CODE = Deno.env.get('E2E_WHATSAPP_CODE') ?? '135790';

async function psql(sql: string): Promise<string> {
  const out = await new Deno.Command('psql', {
    args: [DB_URL, '-Atqc', sql],
    stdout: 'piped',
    stderr: 'piped',
  }).output();
  if (!out.success) throw new Error(`psql failed: ${new TextDecoder().decode(out.stderr)}`);
  return new TextDecoder().decode(out.stdout).trim();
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

/** Calls email-code as the signed-out apps do, with the Turnstile pass while it is on. */
export function emailCodeCall(
  action: 'start' | 'check',
  purpose: 'sign_up' | 'reset',
  email: string,
  code?: string,
): Promise<FnAnswer> {
  const pass = captchaToken ? { turnstile_token: captchaToken } : {};
  const typed = code === undefined ? {} : { code };
  return callFn(anonClient(), 'email-code', { action, purpose, email, ...typed, ...pass });
}

/** Asks for a code by email, as if a minute had passed since the last one, and reads it. */
export async function askEmailCode(purpose: 'sign_up' | 'reset', email: string): Promise<string> {
  await psql(`delete from public.rate_limits where key like 'email-code-send:%'`);
  const asked = await emailCodeCall('start', purpose, email);
  if (asked.status !== 200) throw new Error(`email-code start: ${JSON.stringify(asked.body)}`);
  return emailCode(email, purpose === 'reset' ? /password reset code/i : /confirmation code/i);
}

/** The code typed in an app: a client with the session it opens. */
export async function enterEmailCode(
  purpose: 'sign_up' | 'reset',
  email: string,
  code: string,
): Promise<SupabaseClient> {
  const { status, body } = await emailCodeCall('check', purpose, email, code);
  if (status !== 200) throw new Error(`email-code check: ${JSON.stringify(body)}`);
  const client = anonClient();
  const set = await client.auth.setSession({
    access_token: String(body.data?.access_token),
    refresh_token: String(body.data?.refresh_token),
  });
  if (set.error) throw new Error(`setSession: ${set.error.code}`);
  return client;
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

/**
 * Sets up the authenticator app through two-step-app and returns its secret and the time whose
 * 30-second step it confirmed: that step is spent, and a replay must use exactly `at`.
 */
export async function addTotp(client: SupabaseClient): Promise<{ secret: string; at: number }> {
  const started = await callFn(client, 'two-step-app', { action: 'start' });
  const secret = started.body.data?.secret;
  if (typeof secret !== 'string') throw new Error(`two-step-app start: ${started.status}`);
  const at = Date.now();
  const confirmed = await callFn(client, 'two-step-app', {
    action: 'confirm',
    code: await totp(secret, at),
  });
  if (confirmed.status !== 200) throw new Error(`two-step-app confirm: ${confirmed.status}`);
  await claimIfParent(client);
  return { secret, at };
}

/**
 * The apps' step right after the code of a sign-up (confirmSignUp on the phone, confirmEmailCode on
 * the website): the confirmation has ended every password typed before it (docs/adr/0132).
 */
export async function setOwnPassword(client: SupabaseClient, password = PASSWORD): Promise<void> {
  const set = await client.auth.updateUser({ password });
  if (set.error) throw new Error(`updateUser: ${set.error.code}`);
  const others = await client.auth.signOut({ scope: 'others' });
  if (others.error) throw new Error(`signOut: ${others.error.code}`);
}

/**
 * The apps' last step of a parent's sign-in (docs/adr/0132): this session becomes the one session.
 * Staff have no such step, and a session that proved nothing yet is refused.
 */
export function claimSession(
  client: SupabaseClient,
  platform: 'app' | 'web' = 'app',
  device_id = `the device of ${platform}`,
): Promise<FnAnswer> {
  return callFn(client, 'parent-session', { device_id, platform });
}

async function claimIfParent(client: SupabaseClient): Promise<void> {
  const claimed = await claimSession(client);
  if (claimed.status !== 200 && claimed.body.error?.code !== 'forbidden')
    throw new Error(`parent-session: ${claimed.status} ${claimed.body.error?.code}`);
}

/** The second step of parents, on or off (docs/adr/0132). */
export async function parentSecondStep(on: boolean): Promise<void> {
  await psql(
    `insert into public.app_settings (key, value, is_public) values ('feature.parent_second_step', '${on}', true)
     on conflict (key) do update set value = excluded.value`,
  );
}

/** Sets up a WhatsApp number through two-step-whatsapp with the local stack's fixed code. */
export async function addWhatsapp(client: SupabaseClient, phone: string): Promise<void> {
  const started = await callFn(client, 'two-step-whatsapp', {
    action: 'start',
    phone,
    turnstile_token: captchaToken,
  });
  if (started.status !== 200) throw new Error(`two-step-whatsapp start: ${started.status}`);
  const confirmed = await callFn(client, 'two-step-whatsapp', {
    action: 'confirm',
    code: WHATSAPP_CODE,
  });
  if (confirmed.status !== 200) throw new Error(`two-step-whatsapp confirm: ${confirmed.status}`);
  await claimIfParent(client);
}

/** Asks for a sign-in code on WhatsApp (to the stored number). */
export function sendWhatsapp(client: SupabaseClient): Promise<FnAnswer> {
  return callFn(client, 'two-step-whatsapp', { action: 'send', turnstile_token: captchaToken });
}

/** The second step at sign-in. */
export async function verifyStep(
  client: SupabaseClient,
  method: 'whatsapp' | 'totp',
  code: string,
): Promise<FnAnswer> {
  const answer = await callFn(client, 'two-step-verify', { method, code });
  if (answer.status === 200) await claimIfParent(client);
  return answer;
}

/**
 * Forgets the WhatsApp send limits, as if time had passed: one send a minute per number, and
 * tests set up a number and then sign in with it at once.
 */
export async function clearSendLimits(): Promise<void> {
  await psql(`delete from public.rate_limits where key like 'wa-send:%'`);
}

/** strong_session() as the server sees this client's session. */
export async function strong(client: SupabaseClient): Promise<boolean> {
  const { data, error } = await client.rpc('strong_session');
  if (error) throw new Error(`strong_session: ${error.code}`);
  return data === true;
}

export interface FnAnswer {
  status: number;
  body: {
    data?: Record<string, unknown>;
    error?: { code: string; message: string; retry_after_s?: number };
  };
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

/** The current guardian consent version, as the parent's app reads it (a public setting). */
export async function consentVersion(parent: Person): Promise<string> {
  const { data, error } = await parent.client
    .from('app_settings')
    .select('value')
    .eq('key', 'consent.guardian')
    .single();
  if (error) throw new Error(`consent: ${error.code}`);
  return String((data.value as { version: string }).version);
}

/** A kid of a fresh parent with an authenticator app (a strong session). */
export async function makeKid(
  prefix: string,
): Promise<{ parent: Person; kidId: string; username: string; secret: string }> {
  const parent = await makeUser('parent', prefix);
  const { secret } = await addTotp(parent.client);
  const username = unique(prefix);
  const created = await callFn(parent.client, 'create-kid', {
    first_name: 'Omar',
    username,
    school_year: 7,
    consent_text_version: await consentVersion(parent),
  });
  if (created.status !== 200) throw new Error(`create-kid: ${JSON.stringify(created.body)}`);
  const kidId = String((created.body.data?.kid as { id: string }).id);
  return { parent, kidId, username, secret };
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

/** A kid's internal Auth address: random (W29), so only the service role can read it. */
export async function kidEmail(kidId: string): Promise<string> {
  const { data, error } = await admin.auth.admin.getUserById(kidId);
  if (error || !data.user?.email) throw new Error(`kid email: ${error?.code}`);
  return data.user.email;
}
