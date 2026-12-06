// The second-step methods a user has, in the shape screens need.

export type MethodKind = 'totp' | 'whatsapp';

export interface Method {
  factorId: string;
  kind: MethodKind;
  /** For WhatsApp: the number masked like +20 ••• ••• 4821. */
  maskedPhone?: string;
}

/** Show a phone number with only its country code and last four digits. */
export function maskPhone(phone: string | undefined | null): string {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (digits.length < 7) return '••• •••';
  const last = digits.slice(-4);
  const country = digits.length > 10 ? digits.slice(0, digits.length - 10) : digits.slice(0, 1);
  return `+${country} ••• ••• ${last}`;
}

/** The factor list of Supabase as plain data. */
export interface FactorLike {
  id: string;
  factor_type: string;
  status: string;
  phone?: string;
}

/**
 * The verified methods, authenticator app first (it works without a network and costs nothing).
 * WhatsApp is left out while the switch is off, unless it is the only way the user has.
 */
export function methodsFrom(factors: readonly FactorLike[], whatsappOn: boolean): Method[] {
  const verified = factors.filter((f) => f.status === 'verified');
  const totp: Method[] = verified
    .filter((f) => f.factor_type === 'totp')
    .map((f) => ({ factorId: f.id, kind: 'totp' }));
  const phone: Method[] = verified
    .filter((f) => f.factor_type === 'phone')
    .map((f) => ({ factorId: f.id, kind: 'whatsapp', maskedPhone: maskPhone(f.phone) }));
  if (!whatsappOn && totp.length > 0) return totp;
  return [...totp, ...phone];
}
