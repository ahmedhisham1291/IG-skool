// An equal amount in another unit of the same kind is right (docs/adr/0148).
import { describe, expect, it } from 'vitest';

import { unitsOfKind } from './equal-units.ts';
import { mark } from './mark.ts';
import type { ExactKey, NumericKey } from './schemas.ts';
import { normaliseUnit } from './text.ts';

const numeric = (key: NumericKey, text: string, stem_md?: string) =>
  mark({ type: 'numeric', marks: 1, stem_md }, key, { text });
const exact = (key: ExactKey, text: string, stem_md?: string) =>
  mark({ type: 'exact', marks: 1, stem_md }, key, { text });
const inUnit = (value: number, unit: string, more: Partial<NumericKey> = {}) => ({
  value,
  units: [unit],
  ...more,
});

describe('equal amounts', () => {
  it.each([
    [0.045, 'g', '45 mg'],
    [3_600_000, 'm', '3.6 Mm'],
    [3_600_000, 'm', '3600 km'],
    [2.5, 'm^2', '25 000 cm²'],
    [2.5, 'm^2', '25000 square centimetres'],
    [1, 'm^3', '1 000 000 cm³'],
    [1, 'm^3', '1000 litres'],
    [250, 'cm^3', '250 ml'],
    [250, 'cm^3', '0.25 L'],
    [250, 'ml', '25 cl'],
    [3.5, 't', '3500 kg'],
    [3500, 'kg', '3.5 tonnes'],
    [90, 'min', '1.5 h'],
    [1.5, 'h', '90 minutes'],
    [2, 'day', '48 hours'],
    [36, 'km/h', '10 m/s'],
    [10, 'm/s', '36 km/h'],
    [2, 'GB', '2048 MB'],
    [2, 'kB', '2048 B'],
    [2, 'kB', '2048 bytes'],
    [2, 'kB', '2 x 1024 bytes'],
    [2, 'kB', '0.001953125 MB'],
    [4096, 'B', '4 kB'],
    [4096, 'bytes', '4 kilobytes'],
    [4096, 'B', '4096 bytes'],
    [4096, 'B', '4096 b'],
    [5, 'μm', '5 um'],
    [5, 'μm', '5 ums.'],
    [5, '\u00b5m', '5 \u03bcm'],
    [5, '\u03bcm', '5 \u00b5m'],
    [5, '\u00b5m', '0.005 mm'],
    [0.7, 'mm', '700 um'],
    [50, '\u00b5g', '50 ug'],
    [50, '\u00b5g', '50 mcg'],
    [50, '\u00b5g', '50 \u03bcg'],
    [0.05, 'mg', '50 mcg'],
    [50, 'μl', '50 ul'],
    [0.05, 'ml', '50 ul'],
    [5, 'μm', '0.005 mm'],
    [5, 'μm', '0.000005 m'],
    [18, 'cm', 'd = 180 mm'],
    [18, 'cm', '90 x 2 mm'],
    [18, 'cm', '180 mm.'],
    [50, 'cm', '1/2 m'],
    [0, 'cm', '0 m'],
  ])('%d %s is also %s', (value, unit, text) => {
    expect(numeric(inUnit(value, unit), text)).toMatchObject({ isCorrect: true });
  });

  it.each([
    [2.5, 'm^2', '250 cm²'],
    [2.5, 'm^2', '2500 cm²'],
    [2.5, 'm^2', '25000 cm'],
    [1, 'm^3', '100 cm³'],
    [1, 'm^3', '10 000 cm³'],
    [1, 'm^3', '1 litre'],
    [250, 'cm^3', '250 L'],
    [250, 'cm^3', '250 cm²'],
    [1.5, 'h', '90 m'],
    [90, 'min', '90 m'],
    [90, 'm', '90 min'],
    [90, 'min', '1.3 h'],
    [36, 'km/h', '36 m/s'],
    [2, 'GB', '2000 MB'],
    [2, 'GB', '2048 Mb'],
    [2, 'kB', '2000 B'],
    [2, 'kB', '2000 bytes'],
    [2, 'kB', '0.002 MB'],
    [2, 'kB', '2048 b'],
    [2, 'kB', '2048 bits'],
    [2, 'kB', '16384 bits'],
    [2, 'kB', '2 kilobits'],
    [4096, 'B', '4096 bits'],
    [4096, 'B', '4 Kb'],
    [8, 'b', '8 B'],
    [8, 'b', '8 bytes'],
    [700, 'μm', '700 mm'],
    [700, 'μm', '700 m'],
    [700, 'μm', '700 nm'],
    [700, 'μm', '700 Mm'],
    [700, 'mm', '700 um'],
    [700, 'm', '700 um'],
    [700, 'μm', '700 ug'],
    [50, 'μg', '50 mg'],
    [50, 'μg', '50 g'],
    [50, 'mg', '50 mcg'],
    [5, 'mm', '5 Mm'],
    [5, 'μm', '0.00000501 m'],
    [5, 'nm', '0 km'],
    [0.045, 'g', '4.5 mg'],
    [0.045, 'g', '45 Mg'],
    [180, 'cm', '1 m 80 cm'],
    [8, 'km', '5 miles'],
    [20, '°C', '68 °F'],
    [18, 'cm', '-180 mm'],
  ])('%d %s is not %s', (value, unit, text) => {
    expect(numeric(inUnit(value, unit), text).isCorrect).toBe(false);
  });

  it('keeps the unit a question names', () => {
    for (const stem of [
      'Change $4500$ mm to metres (m).',
      'How long is it, in m?',
      'Give your answer in metres.',
      'How many metres is that?',
    ]) {
      expect(numeric(inUnit(4.5, 'm'), '4500 mm', stem)).toMatchObject({
        isCorrect: false,
        feedback: 'wrong_unit',
      });
      for (const text of ['4.5', '4.5 m', '4.5 metres'])
        expect(numeric(inUnit(4.5, 'm'), text, stem).isCorrect, text).toBe(true);
    }
    expect(numeric(inUnit(4.5, 'm', { unit_asked: true }), '4500 mm').isCorrect).toBe(false);
    const area = 'Work out its area in m$^2$.';
    expect(numeric(inUnit(2.5, 'm^2'), '25000 cm²', area).isCorrect).toBe(false);
    // Another unit named with the data asks for nothing.
    expect(numeric(inUnit(2.5, 'm^2'), '25000 cm²', 'The sides are in cm.').isCorrect).toBe(true);
  });

  it('holds a rounding in the unit of the key', () => {
    const volume = inUnit(471.2389, 'cm^3', { decimal_places: 1 });
    expect(numeric(volume, '0.4712 L').isCorrect).toBe(true);
    // As 471.24 cm³ is judged.
    expect(numeric(volume, '471.24 cm³').feedback).toBe('precision');
    expect(numeric(volume, '0.47124 L').feedback).toBe('precision');
    expect(numeric(volume, '0.471 L').isCorrect).toBe(false);
    expect(numeric(volume, '0.48 L').feedback).toBe('wrong_unit');
    expect(numeric(inUnit(45, 'mg', { decimal_places: 0 }), '0.05 g').isCorrect).toBe(false);
    expect(numeric(inUnit(10, 'cm', { tolerance: { abs: 0.2 } }), '101 mm').isCorrect).toBe(true);
    expect(numeric(inUnit(10, 'cm', { tolerance: { abs: 0.2 } }), '103 mm').isCorrect).toBe(false);
  });

  it('keeps the other rules of the key', () => {
    const final = inUnit(18, 'cm', { form: 'number' });
    expect(numeric(final, '180 mm').isCorrect).toBe(true);
    expect(numeric(final, '90 x 2 mm').feedback).toBe('wrong_form');
    expect(numeric(inUnit(18, 'cm'), '180').isCorrect).toBe(false);
    expect(numeric(inUnit(18, 'cm', { unit_required: true }), '180 mm').isCorrect).toBe(true);
  });

  it('converts exact answers too', () => {
    const circle = { accepted: ['10pi'], units: ['m'], form: 'in_terms_of_pi' as const };
    for (const text of ['1000π cm', '0.01π km', 'C = 1000π cm'])
      expect(exact(circle, text).isCorrect, text).toBe(true);
    for (const text of ['10π cm', '3141.59 cm', '100π cm', '1000π m'])
      expect(exact(circle, text).isCorrect, text).toBe(false);
    expect(exact({ accepted: ['25pi'], units: ['cm^2'] }, '2500π mm²').isCorrect).toBe(true);
    expect(exact({ accepted: ['25pi'], units: ['cm^2'] }, '250π mm²').isCorrect).toBe(false);
  });

  it('reads ML as a megalitre only where the prefixes are taught', () => {
    const strict = { units_strict: true, unit_asked: true };
    expect(numeric(inUnit(320, 'ml'), '320 ML').isCorrect).toBe(true);
    expect(numeric(inUnit(320, 'ml', strict), '320 ML').isCorrect).toBe(false);
    expect(numeric(inUnit(320, 'ml', strict), '320 mL').isCorrect).toBe(true);
    expect(numeric(inUnit(5, 'ML', strict), '5 ML').isCorrect).toBe(true);
    expect(numeric(inUnit(5, 'ML', strict), '5 ml').isCorrect).toBe(false);
    expect(numeric(inUnit(4.3, 'GL', strict), '4.3 GL').isCorrect).toBe(true);
  });

  it('goes both ways between any two units of a kind', () => {
    const base: Record<string, string> = { length: 'm', mass: 'g', volume: 'l', area: 'm^2' };
    for (const [kind, own] of Object.entries(base))
      for (const unit of unitsOfKind(kind)) {
        expect(normaliseUnit(unit), unit).toBe(unit);
        const there = numeric(inUnit(6, own), `6 ${unit}`).isCorrect;
        expect(there, `6 ${own} is 6 ${unit}`).toBe(unit === own || unit === 'dm^3');
      }
  });
});
