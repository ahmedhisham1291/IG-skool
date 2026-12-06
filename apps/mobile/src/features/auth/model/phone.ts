// WhatsApp numbers: kept in E.164 (+201001234567), shown masked (+20 ••• ••• 4567).

/** Digits with one leading "+", or null when it cannot be an international number. */
export function toE164(input: string): string | null {
  const trimmed = input.trim();
  const plus = trimmed.startsWith('+') || trimmed.startsWith('00');
  const digits = trimmed.replace(/\D/g, '').replace(/^00/, '');
  if (!plus) return null;
  if (digits.length < 8 || digits.length > 15 || digits.startsWith('0')) return null;
  return `+${digits}`;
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
