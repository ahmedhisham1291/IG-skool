// Second step for adults: Supabase Auth MFA with a phone factor on the WhatsApp channel and
// TOTP for authenticator apps.
import { AppError } from '@ig-skool/shared';
import { maskPhone } from '../model/phone';
import type { Method } from '../model/security';
import type { Aal, SecondStep } from '../model/types';
import { client, unwrap } from './client';

function toAal(level: string | null | undefined): Aal {
  return level === 'aal2' ? 'aal2' : 'aal1';
}

export async function fetchSecondStep(): Promise<SecondStep> {
  const auth = client().auth;
  const levels = unwrap(await auth.mfa.getAuthenticatorAssuranceLevel());
  const factors = unwrap(await auth.mfa.listFactors());
  const phone = factors.phone[0];
  const phoneNumber = (phone as { phone?: string } | undefined)?.phone;
  return {
    current: toAal(levels.currentLevel),
    next: toAal(levels.nextLevel),
    hasPhone: factors.phone.length > 0,
    hasTotp: factors.totp.length > 0,
    maskedPhone: phoneNumber ? maskPhone(phoneNumber) : null,
  };
}

/** Unverified factors left by an abandoned setup would block a new one with the same number. */
async function removeUnverified(type: 'phone' | 'totp'): Promise<void> {
  const auth = client().auth;
  const factors = unwrap(await auth.mfa.listFactors());
  const stale = factors.all.filter((f) => f.factor_type === type && f.status === 'unverified');
  for (const factor of stale) unwrap(await auth.mfa.unenroll({ factorId: factor.id }));
}

export interface PendingChallenge {
  factorId: string;
  challengeId: string;
}

/** Adds the WhatsApp number as an unverified factor and sends the first code. */
export async function enrollWhatsapp(phone: string): Promise<PendingChallenge> {
  await removeUnverified('phone');
  const factor = unwrap(await client().auth.mfa.enroll({ factorType: 'phone', phone }));
  return challengeWhatsapp(factor.id);
}

export async function challengeWhatsapp(factorId: string): Promise<PendingChallenge> {
  const challenge = unwrap(await client().auth.mfa.challenge({ factorId, channel: 'whatsapp' }));
  return { factorId, challengeId: challenge.id };
}

/** Sends a sign-in code to the verified WhatsApp factor. */
export async function sendSignInCode(): Promise<PendingChallenge> {
  const factors = unwrap(await client().auth.mfa.listFactors());
  const phone = factors.phone[0];
  if (!phone) throw new AppError('not_found', 'no phone factor');
  return challengeWhatsapp(phone.id);
}

export async function verifyChallenge(pending: PendingChallenge, code: string): Promise<void> {
  unwrap(await client().auth.mfa.verify({ ...pending, code }));
}

/** The verified second steps, authenticator app first. */
export async function listMethods(): Promise<Method[]> {
  const factors = unwrap(await client().auth.mfa.listFactors());
  const verified = factors.all.filter((f) => f.status === 'verified');
  const totp = verified.filter((f) => f.factor_type === 'totp');
  const phone = verified.filter((f) => f.factor_type === 'phone');
  return [
    ...totp.map((f) => ({ factorId: f.id, kind: 'totp' as const, maskedPhone: null })),
    ...phone.map((f) => {
      const number = (f as { phone?: string }).phone;
      return {
        factorId: f.id,
        kind: 'whatsapp' as const,
        maskedPhone: number ? maskPhone(number) : null,
      };
    }),
  ];
}

export async function removeFactor(factorId: string): Promise<void> {
  unwrap(await client().auth.mfa.unenroll({ factorId }));
}

/** The new number's code is right: it replaces every older WhatsApp number. */
export async function replaceWhatsapp(pending: PendingChallenge, code: string): Promise<void> {
  await verifyChallenge(pending, code);
  const factors = unwrap(await client().auth.mfa.listFactors());
  for (const factor of factors.phone) {
    if (factor.id !== pending.factorId) await removeFactor(factor.id);
  }
}

export interface TotpSetup {
  factorId: string;
  /** SVG markup of the QR code. Never logged. */
  qrSvg: string;
  secret: string;
  uri: string;
}

/** The QR code may come as raw SVG or as a data URL; the app draws raw SVG. */
export function svgFromQr(qr: string): string {
  const match = /^data:image\/svg\+xml;[^,]*,(.*)$/s.exec(qr);
  if (!match) return qr;
  const body = match[1] ?? '';
  return body.startsWith('<') ? body : decodeURIComponent(body);
}

export async function enrollTotp(): Promise<TotpSetup> {
  await removeUnverified('totp');
  const data = unwrap(
    await client().auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator app' }),
  );
  return {
    factorId: data.id,
    qrSvg: svgFromQr(data.totp.qr_code),
    secret: data.totp.secret,
    uri: data.totp.uri,
  };
}

/** Verifies a code of a TOTP factor: enrolment and sign-in alike. */
export async function verifyTotp(factorId: string, code: string): Promise<void> {
  unwrap(await client().auth.mfa.challengeAndVerify({ factorId, code }));
}

export async function verifySignInTotp(code: string): Promise<void> {
  const factors = unwrap(await client().auth.mfa.listFactors());
  const totp = factors.totp[0];
  if (!totp) throw new AppError('not_found', 'no totp factor');
  await verifyTotp(totp.id, code);
}
