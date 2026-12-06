// The one password policy (see "Accounts and sign-in" in CLAUDE.md). The phone app, the web
// panel and the Edge Functions all call these functions; nobody repeats the rules.
// Pure TypeScript: no DOM, Node or React Native APIs.

/** Fewest characters a password may have. Matches `auth.minimum_password_length`. */
export const PASSWORD_MIN_LENGTH = 10;
/** Most UTF-8 bytes a password may have: bcrypt ignores everything after 72 bytes. */
export const PASSWORD_MAX_BYTES = 72;
/** Names shorter than this are too common inside words to refuse (for example "al" or "jo"). */
const MIN_NAME_PART = 3;

export const PASSWORD_PROBLEMS = [
  'too_short',
  'too_long',
  'contains_username',
  'contains_email_name',
  'contains_first_name',
] as const;
export type PasswordProblem = (typeof PASSWORD_PROBLEMS)[number];

/** What the password must not contain. Every field is optional. */
export interface PasswordContext {
  username?: string | null;
  email?: string | null;
  firstName?: string | null;
}

export interface PasswordCheck {
  ok: boolean;
  problems: PasswordProblem[];
}

/** Number of characters as a person counts them (code points, not UTF-16 units). */
export function passwordLength(password: string): number {
  return Array.from(password).length;
}

/** UTF-8 byte length, computed without TextEncoder so it runs everywhere. */
export function utf8ByteLength(value: string): number {
  let bytes = 0;
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

function normalise(value: string): string {
  return value.normalize('NFKC').toLowerCase();
}

/** The parts of a name worth refusing: the whole name and its words of 3 letters or more. */
function nameParts(value: string | null | undefined): string[] {
  if (!value) return [];
  const whole = normalise(value).trim();
  const words = whole.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= MIN_NAME_PART);
  const parts = whole.length >= MIN_NAME_PART ? [whole, ...words] : words;
  return [...new Set(parts)];
}

function containsAny(password: string, parts: string[]): boolean {
  const pw = normalise(password);
  return parts.some((part) => pw.includes(part));
}

/**
 * Checks a password against the policy: 10 to 72 characters (at most 72 bytes), and none of the
 * username, the part of the email before the @, or the first name inside it. No forced symbols
 * or capitals. Leaked passwords are refused by the server (Supabase leaked password protection).
 */
export function checkPassword(password: string, context: PasswordContext = {}): PasswordCheck {
  const problems: PasswordProblem[] = [];
  if (passwordLength(password) < PASSWORD_MIN_LENGTH) problems.push('too_short');
  if (utf8ByteLength(password) > PASSWORD_MAX_BYTES) problems.push('too_long');
  if (containsAny(password, nameParts(context.username))) problems.push('contains_username');
  const emailName = context.email ? (context.email.split('@')[0] ?? '') : '';
  if (containsAny(password, nameParts(emailName))) problems.push('contains_email_name');
  if (containsAny(password, nameParts(context.firstName))) problems.push('contains_first_name');
  return { ok: problems.length === 0, problems };
}

export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

/** Characters that carry little information: runs like "aaaa" and steps like "1234" or "abcd". */
function predictableCount(chars: string[]): number {
  let count = 0;
  for (let i = 1; i < chars.length; i++) {
    const prev = chars[i - 1]?.codePointAt(0) ?? 0;
    const cur = chars[i]?.codePointAt(0) ?? 0;
    if (cur === prev || Math.abs(cur - prev) === 1) count++;
  }
  return count;
}

/**
 * A rough strength score for the meter, from 0 (weak) to 4 (strong). It rewards length first and
 * variety second, and discounts repeated and sequential characters. A password that fails the
 * policy is never above 1.
 */
export function passwordStrength(
  password: string,
  context: PasswordContext = {},
): PasswordStrength {
  const chars = Array.from(password);
  if (chars.length === 0) return 0;
  const classes = [/\p{Ll}/u, /\p{Lu}/u, /\p{N}/u, /[^\p{L}\p{N}\s]/u, /\s/u].filter((re) =>
    re.test(password),
  ).length;
  const unique = new Set(chars.map((c) => c.toLowerCase())).size;
  const effective = Math.min(chars.length - predictableCount(chars), unique * 2);
  const points = effective + (classes - 1) * 2;
  const check = checkPassword(password, context);
  const score: PasswordStrength =
    points >= 20 ? 4 : points >= 15 ? 3 : points >= 11 ? 2 : points >= 6 ? 1 : 0;
  return check.ok ? score : (Math.min(score, 1) as PasswordStrength);
}
