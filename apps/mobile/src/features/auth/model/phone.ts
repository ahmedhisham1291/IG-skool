// WhatsApp numbers: kept in E.164 (+201001234567), shown masked (+20 ••• ••• 4567).
import { e164Schema, toAsciiDigits } from '@ig-skool/shared';

/**
 * The number in E.164 by the shared rule the server applies, or null. A leading "00" is read as
 * "+", as people type it, and Arabic-Indic digits as 0-9.
 */
export function toE164(input: string): string | null {
  const parsed = e164Schema.safeParse(toAsciiDigits(input).trim().replace(/^00/, '+'));
  return parsed.success ? parsed.data : null;
}

/** Country codes we can split off for display. Others show their first two digits. */
const KNOWN_PREFIXES = ['20', '966', '971', '965', '974', '973', '968', '962', '44', '1'];

/**
 * "+20 ••• ••• 4567": the country code and the last four digits only, joined with no-break
 * spaces so the number never splits across lines.
 */
export function maskPhone(e164: string): string {
  const digits = e164.replace(/\D/g, '');
  if (digits.length < 6) return '•••';
  const prefix = KNOWN_PREFIXES.find((p) => digits.startsWith(p)) ?? digits.slice(0, 2);
  return [`+${prefix}`, '•••', '•••', digits.slice(-4)].join('\u00A0');
}
