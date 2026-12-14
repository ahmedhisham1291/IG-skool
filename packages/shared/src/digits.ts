// Digits as people type them. A phone whose keyboard or number setting is Arabic types
// Arabic-Indic digits (٠ to ٩) or Extended Arabic-Indic digits (۰ to ۹, the Persian forms),
// and the patterns of the apps, the schemas and the marking engine read ASCII 0-9 only.

const ARABIC_INDIC_ZERO = 0x0660;
const EXTENDED_ARABIC_INDIC_ZERO = 0x06f0;

/**
 * `'١٢٣ ۴۵۶'` → `'123 456'`: Arabic-Indic and Extended Arabic-Indic digits become 0-9, the rest
 * stays.
 */
export function toAsciiDigits(value: string): string {
  return value.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => {
    const code = digit.charCodeAt(0);
    const zero =
      code >= EXTENDED_ARABIC_INDIC_ZERO ? EXTENDED_ARABIC_INDIC_ZERO : ARABIC_INDIC_ZERO;
    return String(code - zero);
  });
}
