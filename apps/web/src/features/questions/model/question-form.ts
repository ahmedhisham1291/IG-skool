// The question form: what the editor types (all text, so nothing typed is lost on an error),
// and the conversion to an authored question. Validation is the shared schema
// (`authoredQuestionSchema`); this file only maps its issues back to the form's fields.

import {
  authoredQuestionSchema,
  exactKeySchema,
  mcqKeySchema,
  numericKeySchema,
  toAsciiDigits,
  type AuthoredQuestion,
  type AuthoredQuestionInput,
  type McqOption,
  type NumericKey,
  type QuestionType,
} from '@ig-skool/shared';

export type Precision = 'none' | 'sig_figs' | 'decimal_places';

/** What a numeric answer counts (`kind` of the key); '' for a plain number. */
export type NumberKind = '' | NonNullable<NumericKey['kind']>;

/** The choices of the form's kind field, in the order shown. */
export const NUMBER_KINDS: readonly NumberKind[] = ['', 'position', 'multiplier', 'bearing'];

/**
 * Fields of a stored answer key that the form does not show, such as a relative tolerance. They
 * are written back unchanged when the question is saved with the same type (W134).
 */
export interface KeptKeyFields {
  type: QuestionType;
  fields: Record<string, unknown>;
}

export interface QuestionFormValues {
  type: QuestionType;
  stem_md: string;
  marks: string;
  calculator: boolean;
  tags: string;
  solution_md: string;
  options: McqOption[];
  correct: string;
  value: string;
  precision: Precision;
  precisionAmount: string;
  tolerance: string;
  allowFraction: boolean;
  accepted: string;
  caseSensitive: boolean;
  units: string;
  unitRequired: boolean;
  kind: NumberKind;
  keptKey: KeptKeyFields | null;
}

export type QuestionField =
  | 'stem_md'
  | 'marks'
  | 'tags'
  | 'solution_md'
  | 'options'
  | 'correct'
  | 'value'
  | 'precisionAmount'
  | 'tolerance'
  | 'accepted'
  | 'units'
  | 'allowFraction'
  /** A refusal of the key that belongs to no field of the form. Never drawn (hiddenError). */
  | 'answerKey';

/** `true`: the field's usual message; else the name of a message of its own in `strings.ts`. */
export type FieldErrors = Partial<Record<QuestionField, true | 'bearing'>>;

export type QuestionCheck =
  { ok: true; question: AuthoredQuestion } | { ok: false; errors: FieldErrors };

export const OPTION_IDS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

export function emptyQuestionValues(type: QuestionType = 'mcq'): QuestionFormValues {
  return {
    type,
    stem_md: '',
    marks: '1',
    calculator: true,
    tags: '',
    solution_md: '',
    options: OPTION_IDS.slice(0, 4).map((id) => ({ id, text_md: '' })),
    correct: '',
    value: '',
    precision: 'none',
    precisionAmount: '',
    tolerance: '',
    allowFraction: false,
    accepted: '',
    caseSensitive: false,
    units: '',
    unitRequired: false,
    kind: '',
    keptKey: null,
  };
}

/** Splits "a, b,,c" into ["a", "b", "c"]. */
export function splitList(text: string, separator: RegExp = /,/): string[] {
  return text
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** A number typed in the form, Arabic-Indic digits read as 0-9; NaN when it is not one, undefined when blank. */
function readNumber(text: string): number | undefined {
  const trimmed = toAsciiDigits(text.trim());
  if (!trimmed) return undefined;
  return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(trimmed) ? Number(trimmed) : Number.NaN;
}

function unitFields(values: QuestionFormValues) {
  const units = splitList(values.units);
  if (units.length === 0) return values.unitRequired ? { unit_required: true } : {};
  return { units, ...(values.unitRequired ? { unit_required: true } : {}) };
}

/** The kept fields of the stored key, when the question still has the type it was stored with. */
function keptFields(values: QuestionFormValues): Record<string, unknown> {
  return values.keptKey?.type === values.type ? values.keptKey.fields : {};
}

function answerKey(values: QuestionFormValues): unknown {
  return { ...keptFields(values), ...shownKey(values) };
}

function shownKey(values: QuestionFormValues): Record<string, unknown> {
  switch (values.type) {
    case 'mcq':
      return { correct: values.correct };
    case 'numeric': {
      const amount = readNumber(values.precisionAmount);
      const tolerance = readNumber(values.tolerance);
      return {
        value: readNumber(values.value),
        ...(values.precision !== 'none' ? { [values.precision]: amount ?? Number.NaN } : {}),
        ...(tolerance !== undefined ? { tolerance: { abs: tolerance } } : {}),
        ...(values.allowFraction ? { allow_fraction: true } : {}),
        ...(values.kind ? { kind: values.kind } : {}),
        ...unitFields(values),
      };
    }
    case 'exact':
      return {
        accepted: splitList(values.accepted, /\r?\n/),
        ...(values.caseSensitive ? { case_sensitive: true } : {}),
        ...unitFields(values),
      };
  }
}

/** The form as an authored question, before validation. */
export function toAuthoredInput(values: QuestionFormValues): AuthoredQuestionInput {
  const marks = readNumber(values.marks);
  return {
    type: values.type,
    stem_md: values.stem_md,
    solution_md: values.solution_md,
    marks: marks ?? Number.NaN,
    calculator: values.calculator,
    tags: splitList(values.tags),
    ...(values.type === 'mcq'
      ? { options: values.options.map((o) => ({ id: o.id, text_md: o.text_md })) }
      : {}),
    answer_key: answerKey(values),
  } as AuthoredQuestionInput;
}

/**
 * The rules of the shared numeric key that tie two of its fields together answer for the whole key,
 * so which one refused is asked of the values. `written_as` is a kept field: the form does not show it.
 */
function wholeKeyErrors(values: QuestionFormValues): FieldErrors {
  const errors: FieldErrors = {};
  if (values.unitRequired && !values.units.trim()) errors.units = true;
  const writtenAs = keptFields(values).written_as;
  if (Array.isArray(writtenAs) && writtenAs.some((as) => as !== 'decimal')) {
    if (!values.allowFraction) errors.allowFraction = true;
  }
  const value = readNumber(values.value) ?? Number.NaN;
  if (values.kind === 'bearing' && !(value >= 0 && value < 360)) errors.value = 'bearing';
  return Object.keys(errors).length > 0 ? errors : { answerKey: true };
}

function errorsFor(path: ReadonlyArray<PropertyKey>, values: QuestionFormValues): FieldErrors {
  if (values.type === 'numeric' && path.length === 1 && path[0] === 'answer_key') {
    return wholeKeyErrors(values);
  }
  return { [fieldFor(path, values)]: true };
}

function fieldFor(path: ReadonlyArray<PropertyKey>, values: QuestionFormValues): QuestionField {
  const [head, second] = path;
  if (head === 'answer_key') {
    if (values.type === 'mcq') return 'correct';
    if (values.type === 'exact') return second === 'units' ? 'units' : 'accepted';
    if (second === 'value') return 'value';
    if (second === 'tolerance') return 'tolerance';
    if (second === 'units' || second === 'unit_required') return 'units';
    if (second === 'sig_figs' || second === 'decimal_places') return 'precisionAmount';
    return 'answerKey';
  }
  if (head === 'options') return 'options';
  if (head === 'stem_md' || head === 'marks' || head === 'tags' || head === 'solution_md') {
    return head;
  }
  return 'stem_md';
}

/** Checks the form with the shared schema. */
export function checkQuestion(values: QuestionFormValues): QuestionCheck {
  const parsed = authoredQuestionSchema.safeParse(toAuthoredInput(values));
  if (parsed.success) return { ok: true, question: parsed.data };
  const errors: FieldErrors = {};
  for (const issue of parsed.error.issues) Object.assign(errors, errorsFor(issue.path, values));
  return { ok: false, errors };
}

/** The fields the form draws for these values, each with a place for its message. */
function shownFields(values: QuestionFormValues): ReadonlySet<QuestionField> {
  const always: QuestionField[] = ['stem_md', 'marks', 'tags', 'solution_md'];
  const ofKey: Record<QuestionType, QuestionField[]> = {
    mcq: ['options', 'correct'],
    numeric: ['value', 'tolerance', 'allowFraction', 'units'],
    exact: ['accepted', 'units'],
  };
  const amount: QuestionField[] =
    values.type === 'numeric' && values.precision !== 'none' ? ['precisionAmount'] : [];
  return new Set([...always, ...ofKey[values.type], ...amount]);
}

/**
 * The refusal the form cannot show: set when the check failed and no drawn field carries an error.
 * The screen then says so itself, so that Save is never silent.
 */
export function hiddenError(
  errors: Partial<Record<QuestionField, unknown>>,
  values: QuestionFormValues,
): QuestionField | null {
  const shown = shownFields(values);
  const fields = Object.keys(errors) as QuestionField[];
  return fields.some((field) => shown.has(field)) ? null : (fields[0] ?? 'answerKey');
}

/** A stored question (row and key) as form values, for editing. */
export function toFormValues(question: {
  type: QuestionType;
  stem_md: string;
  options: unknown;
  marks: number;
  calculator: boolean;
  tags: string[];
  answer_key: unknown;
  solution_md: string;
}): QuestionFormValues {
  const base = emptyQuestionValues(question.type);
  const values: QuestionFormValues = {
    ...base,
    stem_md: question.stem_md,
    marks: String(question.marks),
    calculator: question.calculator,
    tags: question.tags.join(', '),
    solution_md: question.solution_md,
  };
  if (question.type === 'mcq') {
    const options = Array.isArray(question.options) ? (question.options as McqOption[]) : [];
    const key = mcqKeySchema.safeParse(question.answer_key);
    return {
      ...values,
      options: options.map((o) => ({ id: String(o.id), text_md: String(o.text_md) })),
      correct: key.success ? key.data.correct : '',
    };
  }
  if (question.type === 'numeric') {
    const key = numericKeySchema.safeParse(question.answer_key);
    if (!key.success) return values;
    const k = key.data;
    const absTolerance = k.tolerance && 'abs' in k.tolerance;
    const precision: Precision =
      k.sig_figs !== undefined
        ? 'sig_figs'
        : k.decimal_places !== undefined
          ? 'decimal_places'
          : 'none';
    return {
      ...values,
      value: String(k.value),
      precision,
      precisionAmount: String(k.sig_figs ?? k.decimal_places ?? ''),
      tolerance: k.tolerance && 'abs' in k.tolerance ? String(k.tolerance.abs) : '',
      allowFraction: k.allow_fraction ?? false,
      units: (k.units ?? []).join(', '),
      unitRequired: k.unit_required ?? false,
      kind: k.kind ?? '',
      keptKey: keep('numeric', k, absTolerance ? [...NUMERIC_SHOWN, 'tolerance'] : NUMERIC_SHOWN),
    };
  }
  const key = exactKeySchema.safeParse(question.answer_key);
  if (!key.success) return values;
  return {
    ...values,
    accepted: key.data.accepted.join('\n'),
    caseSensitive: key.data.case_sensitive ?? false,
    units: (key.data.units ?? []).join(', '),
    unitRequired: key.data.unit_required ?? false,
    keptKey: keep('exact', key.data, EXACT_SHOWN),
  };
}

/** Key fields the form shows, by type; a tolerance is shown only when it is absolute. */
const NUMERIC_SHOWN = [
  'value',
  'sig_figs',
  'decimal_places',
  'allow_fraction',
  'kind',
  'units',
  'unit_required',
];
const EXACT_SHOWN = ['accepted', 'case_sensitive', 'units', 'unit_required'];

function keep(type: QuestionType, key: object, shown: readonly string[]): KeptKeyFields | null {
  const fields = Object.fromEntries(Object.entries(key).filter(([name]) => !shown.includes(name)));
  return Object.keys(fields).length > 0 ? { type, fields } : null;
}

/** The next free option id, or null when there are eight options. */
export function nextOptionId(options: ReadonlyArray<McqOption>): string | null {
  const used = new Set(options.map((o) => o.id));
  return OPTION_IDS.find((id) => !used.has(id)) ?? null;
}
