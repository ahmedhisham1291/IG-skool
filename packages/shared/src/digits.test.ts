import { describe, expect, it } from 'vitest';
import { e164Schema, kidCodeSchema, oneTimeCodeSchema, toAsciiDigits } from './index.ts';

describe('toAsciiDigits', () => {
  it('maps Arabic-Indic digits to 0-9', () => {
    expect(toAsciiDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
  });

  it('maps Extended Arabic-Indic (Persian) digits to 0-9', () => {
    expect(toAsciiDigits('۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789');
  });

  it('keeps everything else as it is', () => {
    expect(toAsciiDigits('Code: ١٢ 34-۵۶')).toBe('Code: 12 34-56');
    expect(toAsciiDigits('abc ½ ² ٫ ٬')).toBe('abc ½ ² ٫ ٬');
    expect(toAsciiDigits('')).toBe('');
  });

  it('leaves the server schemas strict: clients send ASCII digits', () => {
    expect(oneTimeCodeSchema.safeParse('١٢٣٤٥٦').success).toBe(false);
    expect(kidCodeSchema.safeParse('١٢٣٤٥٦٧٨').success).toBe(false);
    expect(e164Schema.safeParse('+٢٠١٠٠١٢٣٤٥٦٧').success).toBe(false);
  });
});
