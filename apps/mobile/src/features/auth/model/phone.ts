// WhatsApp numbers: kept in E.164 (+201001234567). The server masks them for display.
import { e164Schema, toAsciiDigits } from '@ig-skool/shared';

/**
 * The number in E.164 by the shared rule the server applies, or null. A leading "00" is read as
 * "+", as people type it, and Arabic-Indic digits as 0-9.
 */
export function toE164(input: string): string | null {
  const parsed = e164Schema.safeParse(toAsciiDigits(input).trim().replace(/^00/, '+'));
  return parsed.success ? parsed.data : null;
}
