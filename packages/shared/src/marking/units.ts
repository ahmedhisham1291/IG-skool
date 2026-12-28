// One canonical spelling per unit (W120, docs/adr/README.md "Unit spellings"). A typed unit and
// every unit a key lists are both written in this form before they are compared, so a key that
// lists `cm^2` accepts `square centimetres`, `sq. cm` and `cm squared`, and still refuses `cm`
// and `cm^3`. A unit that is not in the table keeps its old spelling with a plain plural rule.

/** Units of length: the only ones that may be squared or cubed. Each alias maps to its symbol. */
const LENGTHS: Record<string, string> = {
  mm: 'mm',
  millimetre: 'mm',
  millimeter: 'mm',
  cm: 'cm',
  centimetre: 'cm',
  centimeter: 'cm',
  m: 'm',
  metre: 'm',
  meter: 'm',
  km: 'km',
  kilometre: 'km',
  kilometer: 'km',
  mi: 'mi',
  mile: 'mi',
  in: 'in',
  inch: 'in',
  ft: 'ft',
  foot: 'ft',
  feet: 'ft',
  unit: 'unit',
};

/** Other units, by singular alias. Plurals are found by `singular`. */
const OTHERS: Record<string, string> = {
  s: 's',
  sec: 's',
  second: 's',
  min: 'min',
  minute: 'min',
  h: 'h',
  hr: 'h',
  hour: 'h',
  yr: 'year',
  g: 'g',
  gram: 'g',
  gramme: 'g',
  kg: 'kg',
  kilogram: 'kg',
  kilogramme: 'kg',
  kilo: 'kg',
  t: 't',
  tonne: 't',
  mg: 'mg',
  milligram: 'mg',
  l: 'l',
  litre: 'l',
  liter: 'l',
  ml: 'ml',
  millilitre: 'ml',
  milliliter: 'ml',
  lb: 'lb',
  byte: 'B',
  // No keypad has a µ (docs/adr/0148, addendum).
  ug: 'μg',
  mcg: 'μg',
  ul: 'μl',
};

/** Whole spellings that are one unit, checked before anything is split. */
const WHOLE: Record<string, string> = {
  '%': '%',
  percent: '%',
  'per cent': '%',
  kmh: 'km/h',
  kph: 'km/h',
  kmph: 'km/h',
  mph: 'mi/h',
  // A cubic centimetre, as written on syringes and engines; it cannot mean anything else.
  cc: 'cm^3',
  le: 'egp',
  'le.': 'egp',
  egp: 'egp',
  'e£': 'egp',
  'egyptian pound': 'egp',
  'egyptian pounds': 'egp',
};

/** The words of the prefixes, with the symbols whose capital says which one is meant. */
const PREFIXES: Record<string, string> = {
  tera: 'T',
  giga: 'G',
  mega: 'M',
  hecto: 'h',
  deci: 'd',
  kilo: 'k',
  centi: 'c',
  milli: 'm',
  micro: 'μ',
  nano: 'n',
};
const METRES = { metre: 'm', meter: 'm' };
const PREFIXED = { gram: 'g', gramme: 'g', litre: 'l', liter: 'l', byte: 'B', bit: 'b' };

/** Every prefix before each of the units: `megametre` → `Mm`, `gigabyte` → `GB`. */
function withPrefixes(units: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(PREFIXES).flatMap(([prefix, p]) =>
      Object.entries(units).map(([unit, u]) => [prefix + unit, p + u]),
    ),
  );
}
const ALL_LENGTHS: Record<string, string> = {
  ...withPrefixes(METRES),
  μm: 'μm',
  um: 'μm',
  nm: 'nm',
  ...LENGTHS,
};
const ALL_OTHERS: Record<string, string> = { ...withPrefixes(PREFIXED), ...OTHERS };

const CAPITAL_PREFIXES: Record<string, string> = { M: 'mega', G: 'giga', T: 'tera' };
const BYTE_PREFIXES: Record<string, string> = { ...CAPITAL_PREFIXES, k: 'kilo', K: 'kilo' };

/**
 * Spells out the symbols whose capital letters name another unit, before the rest is lower-cased:
 * `Mm` is a megametre and `mm` a millimetre, `GB` a gigabyte and `Gb` a gigabit. Any other spelling
 * stays the unit it was typed for: `KM`, `Kg`, `MM`, `ML` (only `Ml` is a megalitre) and, all in
 * small letters, `gb`, a gigabyte. `B` alone is a byte; `b` alone stays `b`.
 */
function spellCapitals(s: string): string {
  return s
    .replace(/(?<!\p{L})B(?!\p{L})/gu, 'byte')
    .replace(/(?<!\p{L})([GT])L(?!\p{L})/gu, '$1l')
    .replace(/(?<!\p{L})([MGT])([mgl])(?!\p{L})/gu, (_, prefix: string, unit: string) => {
      const name = unit === 'm' ? 'metre' : unit === 'g' ? 'gram' : 'litre';
      return `${CAPITAL_PREFIXES[prefix]}${name}`;
    })
    .replace(/(?<!\p{L})([kmgt])b(?!\p{L})/gu, (_, prefix: string) => `${prefix.toUpperCase()}B`)
    .replace(/(?<!\p{L})([MGTkK])([bB])(?!\p{L})/gu, (_, prefix: string, unit: string) => {
      return `${BYTE_PREFIXES[prefix]}${unit === 'B' ? 'byte' : 'bit'}`;
    });
}

const DEGREE_WORDS = new Set(['°', 'deg', 'degs', 'degree', 'degrees']);
const SCALES: Record<string, string> = {
  c: '°c',
  celsius: '°c',
  centigrade: '°c',
  f: '°f',
  fahrenheit: '°f',
};

const IRREGULAR: Record<string, string> = {
  children: 'child',
  people: 'person',
  vertices: 'vertex',
  feet: 'foot',
};

/** The singular of a word: `pounds` → `pound`, `boxes` → `box`, `cms` → `cm`. */
export function singular(word: string): string {
  const irregular = IRREGULAR[word];
  if (irregular !== undefined) return irregular;
  if (word.length < 3 || !word.endsWith('s') || word.endsWith('ss')) return word;
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (/(?:ch|sh|ss|x|z)es$/.test(word)) return word.slice(0, -2);
  return word.slice(0, -1);
}

/**
 * Lower case (after `spellCapitals`), `º` and `˚` as `°`, no dot between letters or words (`sq. cm`, `L.E`; a dot that
 * ends the text stays, so `L.E.` is `le.`; a full stop after an answer is dropped before, in
 * `dropFinalFullStop`), no braces or backslashes, `^(2)` as `^2`, single spaces.
 */
function tidy(input: string): string {
  return spellCapitals(input.replace(/µ/g, 'μ'))
    .toLowerCase()
    .replace(/[º˚]/g, '°')
    .replace(/(\p{L})\.(?=[\p{L} ])/gu, '$1')
    .replace(/[{}\\]/g, '')
    .replace(/\^\((\d)\)/g, '^$1')
    .replace(/\(|\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function base(word: string): string | undefined {
  const one = singular(word);
  return ALL_LENGTHS[word] ?? ALL_OTHERS[word] ?? ALL_LENGTHS[one] ?? ALL_OTHERS[one];
}

function lengthBase(word: string): string | undefined {
  return ALL_LENGTHS[word] ?? ALL_LENGTHS[singular(word)];
}

/** `square cm`, `sq cm`, `sqcm`, `cm squared`, `cm sq`, `cm^2`, `cm2`, and the same cubed. */
function powered(t: string): string | undefined {
  const forms: Array<[RegExp, string]> = [
    [/^(?:square|sq) (.+)$/, '2'],
    [/^(?:cubic|cu) (.+)$/, '3'],
    [/^(.+?) ?(?:squared|sq|\^2|2)$/, '2'],
    [/^(.+?) ?(?:cubed|\^3|3)$/, '3'],
    [/^sq(\p{L}+)$/u, '2'],
    [/^cu(\p{L}+)$/u, '3'],
  ];
  for (const [re, power] of forms) {
    const m = re.exec(t);
    const length = m ? lengthBase(m[1] as string) : undefined;
    if (length !== undefined) return `${length}^${power}`;
  }
  return undefined;
}

/** `°`, `degrees`, `°C`, `degrees Celsius`, `C`, `fahrenheit`. */
function degrees(t: string): string | undefined {
  if (DEGREE_WORDS.has(t)) return '°';
  const scale = SCALES[t];
  if (scale !== undefined) return scale;
  const space = t.startsWith('°') ? 1 : t.indexOf(' ');
  if (space <= 0) return undefined;
  const head = t.slice(0, space).trim();
  const tail = t.slice(space).trim();
  return DEGREE_WORDS.has(head) ? SCALES[tail] : undefined;
}

/** One unit with no `per`: a power of a length, a degree, a table unit or an unknown word. */
function simple(t: string): string {
  const whole = WHOLE[t];
  if (whole !== undefined) return whole;
  const found = degrees(t) ?? (t.includes(' ') ? undefined : base(t)) ?? powered(t);
  if (found !== undefined) return found;
  return t
    .split(' ')
    .map(singular)
    .join('')
    .replace(/(\p{L})(\d)/gu, '$1^$2');
}

/** Splits `km per hour`, `km/h` and `km an hour` into their two sides, or null. */
function rate(t: string): [string, string] | null {
  for (const sep of ['/', ' per ', ' an ']) {
    const at = t.indexOf(sep);
    if (at > 0 && at + sep.length < t.length)
      return [t.slice(0, at).trim(), t.slice(at + sep.length).trim()];
  }
  return null;
}

/**
 * The canonical spelling of a unit (`square centimetres` → `cm^2`, `km per hour` → `km/h`,
 * `degrees` → `°`, `pupils` → `pupil`). Input should already be through `cleanMathText`.
 */
export function canonicalUnit(cleaned: string): string {
  const t = tidy(cleaned);
  if (t === '') return '';
  const whole = WHOLE[t];
  if (whole !== undefined) return whole;
  const sides = rate(t);
  if (sides) return `${simple(sides[0])}/${simple(sides[1])}`;
  return simple(t).replace(/ /g, '');
}

/**
 * The canonical units a key accepts. A key in degrees Celsius or Fahrenheit also accepts a bare
 * degree (`30°`, `30 degrees`): the scale is the one the key asks for. The reverse is not true.
 * In the same way a key in bytes takes `b`, as `gb` is a gigabyte, but not the word `bits`.
 */
export function acceptedUnits(canonicalKeyUnits: readonly string[]): Set<string> {
  const accepted = new Set(canonicalKeyUnits);
  for (const unit of canonicalKeyUnits) {
    if (unit.includes('°c') || unit.includes('°f')) accepted.add(unit.replace(/°[cf]/g, '°'));
    if (unit === 'B') accepted.add('b');
  }
  return accepted;
}
