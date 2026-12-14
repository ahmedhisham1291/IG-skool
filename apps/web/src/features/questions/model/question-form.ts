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
  type QuestionType,
} from '@ig-skool/shared';

export type Precision = 'none' | 'sig_figs' | 'decimal_places';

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
  | 'units';

export type FieldErrors = Partial<Record<QuestionField, true>>;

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

function answerKey(values: QuestionFormValues): unknown {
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

function fieldFor(path: ReadonlyArray<PropertyKey>, values: QuestionFormValues): QuestionField {
  const [head, second] = path;
  if (head === 'answer_key') {
    if (values.type === 'mcq') return 'correct';
    if (values.type === 'exact') return second === 'units' ? 'units' : 'accepted';
    if (second === 'value') return 'value';
    if (second === 'tolerance') return 'tolerance';
    if (second === 'units' || second === 'unit_required') return 'units';
    // sig_figs, decimal_places, or the refinement that forbids both.
    return path.length === 1 && values.unitRequired && !values.units.trim()
      ? 'units'
      : 'precisionAmount';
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
  for (const issue of parsed.error.issues) errors[fieldFor(issue.path, values)] = true;
  return { ok: false, errors };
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
  };
}

/** The next free option id, or null when there are eight options. */
export function nextOptionId(options: ReadonlyArray<McqOption>): string | null {
  const used = new Set(options.map((o) => o.id));
  return OPTION_IDS.find((id) => !used.has(id)) ?? null;
}
