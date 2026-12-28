// W120: every spelling of a unit is the same unit, and a unit of another dimension is still wrong.
import { describe, expect, it } from 'vitest';

import { mark } from './mark.ts';
import { normaliseUnit } from './text.ts';

const numeric = { type: 'numeric', marks: 1 } as const;
const exact = { type: 'exact', marks: 1 } as const;

function feedback(key: object, text: string, question: object = numeric): string {
  return mark(question, key, { text }).feedback;
}

describe('canonical unit spellings', () => {
  it.each([
    [
      'cm^2',
      [
        'square cm',
        'square centimetre',
        'square centimetres',
        'square centimeters',
        'sq cm',
        'sq. cm',
        'sqcm',
        'cm sq',
        'cm squared',
        'centimetres squared',
        'cm²',
        'cm2',
        '\\text{cm}^{2}',
      ],
    ],
    [
      'cm^3',
      [
        'cubic cm',
        'cubic centimetre',
        'cubic centimetres',
        'cubic centimeter',
        'cu cm',
        'cu. cm',
        'cm cubed',
        'centimetres cubed',
        'cubic cms',
        'cc',
        'cm³',
      ],
    ],
    ['m^2', ['square metre', 'm squared', 'metres squared', 'sq m', 'sq. m', 'sqm']],
    ['m^3', ['cubic metre', 'cubic meter', 'cu m', 'm cubed']],
    ['unit^2', ['square units', 'sq units', 'units squared', 'units²']],
    ['cm', ['centimetre', 'centimeter', 'centimetres', 'cms', 'CM']],
    ['m', ['metre', 'meter', 'metres']],
    ['km', ['kms', 'kilometre', 'kilometers']],
    ['mi', ['mile', 'miles']],
    [
      'km/h',
      [
        'km/hour',
        'kmph',
        'kph',
        'kmh',
        'km per hour',
        'km/hr',
        'km an hour',
        'kilometres per hour',
        'kilometers per hour',
        'kilometre per hour',
      ],
    ],
    ['°c/min', ['°C/minute', '°C per min', 'C per minute', 'ºC/min']],
    ['°/min', ['degrees per minute', 'deg/min', '°/min']],
    ['l/min', ['litres/minute', 'L per minute', 'litre per minute', 'liters per minute', 'l/min']],
    ['h', ['hr', 'hrs', 'hour', 'hours']],
    ['min', ['min', 'mins', 'minute', 'minutes']],
    ['s', ['sec', 'secs', 'second', 'seconds']],
    ['°', ['°', 'º', '˚', 'deg', 'degree', 'degrees']],
    ['°c', ['°C', 'degrees C', 'degrees Celsius', 'celsius', 'C', 'deg C']],
    ['°f', ['°F', 'F', 'degrees Fahrenheit', 'fahrenheit']],
    ['pound', ['pound', 'pounds']],
    ['egp', ['LE', 'L.E.', 'L.E', 'EGP', 'egyptian pounds']],
    ['%', ['%', 'percent', 'per cent']],
    ['matchstick', ['matchstick', 'matchsticks']],
    ['box', ['box', 'boxes']],
  ])('%s', (canonical, spellings) => {
    for (const s of spellings) expect([s, normaliseUnit(s)]).toEqual([s, canonical]);
  });
});

describe('numeric answers with unit spellings (review notes, 15 Dec)', () => {
  const area = { value: 36, units: ['cm^2'] };
  it.each([
    '36 square cm',
    '36 square centimetre',
    '36 cm squared',
    '36 sq. cm',
    '36 sq cm',
    '36 cm sq',
    '36 centimetres squared',
    '36cm²',
  ])('cm^2 key accepts %s', (text) => expect(feedback(area, text)).toBe('correct'));
  it.each(['36 cm', '36 cm^3', '36 cubic cm', '36 m^2', '36 square m', '36 units'])(
    'cm^2 key refuses %s as wrong_unit',
    (text) => expect(feedback(area, text)).toBe('wrong_unit'),
  );

  const volume = { value: 63, units: ['cm^3'] };
  it.each([
    '63 cubic centimetre',
    '63 cubic centimeter',
    '63 cm cubed',
    '63 centimetres cubed',
    '63 cu cm',
    '63 cubic cms',
    '63 cc',
  ])('cm^3 key accepts %s', (text) => expect(feedback(volume, text)).toBe('correct'));
  it.each(['63 cm^2', '63 square cm', '63 cm', '63 m^3'])('cm^3 key refuses %s', (text) =>
    expect(feedback(volume, text)).toBe('wrong_unit'),
  );

  it.each([
    [{ value: 90, units: ['pounds'] }, '90 pound'],
    [{ value: 16, units: ['cups'] }, '16 cup'],
    [{ value: 15, units: ['pieces'] }, '15 piece'],
    [{ value: 18, units: ['bottles'] }, '18 bottle'],
    [{ value: 6, units: ['digits'] }, '6 digit'],
    [{ value: 11, units: ['matchsticks'] }, '11 matchstick'],
    [{ value: 8, units: ['cm'] }, '8 centimetre'],
    [{ value: 8, units: ['cm'] }, '8 cms'],
    [{ value: 5, units: ['m'] }, '5 meter'],
    [{ value: 15, units: ['m^3'] }, '15 cu m'],
    [{ value: 35, units: ['miles'] }, '35 mi'],
    [{ value: 450, units: ['km'] }, '450 kms'],
    [{ value: 2000, units: ['metres'] }, '2000 metre'],
    [{ value: 4, units: ['hours'] }, '4 hrs'],
    [{ value: 40, units: ['minutes'] }, '40 minute'],
    [{ value: 40, units: ['min'] }, '40 mins'],
    [{ value: 3, units: ['s'] }, '3 secs'],
    [{ value: 18, units: ['km/h'] }, '18 kmph'],
    [{ value: 18, units: ['km/h'] }, '18 km/hour'],
    [{ value: 18, units: ['km per hour'] }, '18 kilometers per hour'],
    [{ value: -4, units: ['litres per minute'] }, '-4 litres/minute'],
    [{ value: -4, units: ['l/min'] }, '-4 L per minute'],
    [{ value: 20, units: ['°C/min'] }, '20 degrees per minute'],
    [{ value: 20, units: ['°C per minute'] }, '20 deg/min'],
    [{ value: 20, units: ['°C per minute'] }, '20 °C/minute'],
    [{ value: 122, units: ['°F'] }, '122°'],
    [{ value: 30, units: ['°C'] }, '30 degrees'],
    [{ value: 85, units: ['°'] }, '85º'],
    [{ value: 85, units: ['degrees'] }, '85˚'],
    [{ value: 24, units: ['square units'] }, '24 sq units'],
  ])('%j accepts %s', (key, text) => expect(feedback(key, text)).toBe('correct'));

  it.each([
    [{ value: 30, units: ['°C'] }, '30 °F'],
    [{ value: 122, units: ['°F'] }, '122 °C'],
    [{ value: 85, units: ['°'] }, '85 °C'],
    [{ value: 18, units: ['km/h'] }, '18 km'],
    [{ value: 18, units: ['km/h'] }, '18 m/s'],
    [{ value: 18, units: ['km/h'] }, '18 mph'],
    [{ value: 4, units: ['hours'] }, '4 min'],
    [{ value: 90, units: ['pounds'] }, '90 lb'],
    [{ value: 24, units: ['square units'] }, '24 units'],
    [{ value: 8, units: ['m'] }, '8 cm'],
  ])('%j refuses %s', (key, text) => expect(feedback(key, text)).toBe('wrong_unit'));

  it('a unit not in the table keeps its spelling, with a plural rule', () => {
    expect(feedback({ value: 7, units: ['years old'] }, '7 year old')).toBe('correct');
    expect(feedback({ value: 7, units: ['tiles'] }, '7 tile')).toBe('correct');
    expect(feedback({ value: 7, units: ['tiles'] }, '7 tilers')).toBe('wrong_unit');
  });

  it('shows the canonical unit back', () => {
    expect(mark(numeric, area, { text: '36 square cm' }).normalised).toBe('36 cm^2');
  });
});

describe('exact answers with unit spellings', () => {
  it('accepts 50π square cm for a cm^2 key and still refuses cm', () => {
    const key = { accepted: ['50pi'], units: ['cm^2'] };
    expect(feedback(key, '50π square cm', exact)).toBe('correct');
    expect(feedback(key, '50π cm squared', exact)).toBe('correct');
    expect(mark(exact, key, { text: '50π cm' }).isCorrect).toBe(false);
  });
});

describe('capital letters that name another unit', () => {
  const marks = (unit: string, text: string) =>
    mark({ type: 'numeric', marks: 1 }, { value: 5, units: [unit] }, { text }).isCorrect;

  it.each([
    ['Mm', 'mm'],
    ['Mg', 'mg'],
    ['Ml', 'ml'],
    ['Mm^2', 'mm^2'],
    ['MB', 'Mb'],
    ['GB', 'Gb'],
    ['TB', 'Tb'],
    ['kB', 'Kb'],
    ['Gm', 'm'],
    ['Tg', 'g'],
    ['µm', 'mm'],
    ['Mm/s', 'mm/s'],
  ])('%s and %s are different units, both ways', (a, b) => {
    expect(marks(a, `5 ${a}`)).toBe(true);
    expect(marks(b, `5 ${b}`)).toBe(true);
    expect(marks(a, `5 ${b}`)).toBe(false);
    expect(marks(b, `5 ${a}`)).toBe(false);
  });

  it.each([
    ['Mm', 'megametres'],
    ['Mg', 'Megagrams'],
    ['Gm', 'gigametre'],
    ['µm', 'micrometres'],
    ['µm', 'μm'],
    ['nm', 'nanometers'],
    ['Ml', 'megalitres'],
    ['ml', 'ML'],
    ['ML', 'ml'],
    ['mg', 'MG'],
    ['GB', 'gigabytes'],
    ['kB', 'KB'],
    ['kB', 'kb'],
    ['MB', 'mb'],
    ['GB', 'gb'],
    ['TB', 'tb'],
    ['m', 'Metres'],
    ['m', 'M'],
    ['kg', 'Kg'],
    ['km', 'KM'],
    ['cm^2', 'CM^2'],
    ['cm^2', 'cm2'],
    ['cm^2', 'Sq cm'],
    ['mm', 'MM'],
    ['l', 'L'],
    ['l', 'Litres'],
    ['ml', 'mL'],
  ])('%s is still read as %s', (key, typed) => {
    expect(marks(key, `5 ${typed}`)).toBe(true);
  });
});
