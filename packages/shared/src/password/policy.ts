// The one password policy (see "Accounts and sign-in" in CLAUDE.md). The phone app, the web
// panel and the Edge Functions all call these functions; nobody repeats the rules.
// Pure TypeScript: no DOM, Node or React Native APIs.
import { PASSWORD_MIN_STRENGTH, strengthScore, type PasswordStrength } from './strength.ts';

/** Fewest characters a password may have. Matches `auth.minimum_password_length`. */
export const PASSWORD_MIN_LENGTH = 8;
/** Most UTF-8 bytes a password may have: bcrypt ignores everything after 72 bytes. */
export const PASSWORD_MAX_BYTES = 72;
/**
 * The special characters: every sign of an English keyboard, the set Supabase Auth names. A space
 * and letters of other alphabets do not count.
 */
export const PASSWORD_SPECIAL_CHARACTERS = '!@#$%^&*()_+-=[]{};\'\\:"|<>?,./`~';
/** Names shorter than this are too common inside words to refuse (for example "al" or "jo"). */
const MIN_NAME_PART = 3;

export const PASSWORD_PROBLEMS = [
  'too_short',
  'too_long',
  'no_uppercase',
  'no_special',
  'contains_username',
  'contains_email_name',
  'contains_first_name',
  'too_easy',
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

/** The rules other than strength. */
function ruleProblems(password: string, context: PasswordContext): PasswordProblem[] {
  const problems: PasswordProblem[] = [];
  if (passwordLength(password) < PASSWORD_MIN_LENGTH) problems.push('too_short');
  if (utf8ByteLength(password) > PASSWORD_MAX_BYTES) problems.push('too_long');
  if (!/[A-Z]/.test(password)) problems.push('no_uppercase');
  if (!Array.from(password).some((char) => PASSWORD_SPECIAL_CHARACTERS.includes(char))) {
    problems.push('no_special');
  }
  if (containsAny(password, nameParts(context.username))) problems.push('contains_username');
  const emailName = context.email ? (context.email.split('@')[0] ?? '') : '';
  if (containsAny(password, nameParts(emailName))) problems.push('contains_email_name');
  if (containsAny(password, nameParts(context.firstName))) problems.push('contains_first_name');
  return problems;
}

/**
 * Checks a new password against the owner's policy (docs/adr/0123): 8 to 72 characters (at most 72
 * bytes), a capital letter from A to Z, a special character, none of the username, the part of the
 * email before the @, or the first name inside it, and a strength of good or very good
 * (strength.ts). Leaked passwords are refused by the server (Supabase leaked password
 * protection). Only a password being chosen is checked, never one being typed to sign in.
 */
export function checkPassword(password: string, context: PasswordContext = {}): PasswordCheck {
  const problems = ruleProblems(password, context);
  if (problems.length === 0 && strengthScore(password) < PASSWORD_MIN_STRENGTH) {
    problems.push('too_easy');
  }
  return { ok: problems.length === 0, problems };
}

/**
 * The meter's score, from 0 (weak) to 4 (strong). A password that breaks a rule of the policy is
 * never above 2, so the meter turns green only for a password that is accepted.
 */
export function passwordStrength(
  password: string,
  context: PasswordContext = {},
): PasswordStrength {
  const score = strengthScore(password);
  return ruleProblems(password, context).length === 0
    ? score
    : (Math.min(score, PASSWORD_MIN_STRENGTH - 1) as PasswordStrength);
}
