'use client';

import { Plus, X } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Field, FieldMessage, Input, TextField } from '@/ui/field';
import {
  nextOptionId,
  NUMBER_KINDS,
  type QuestionField,
  type QuestionFormValues,
} from '../model/question-form';
import { CheckRow, Select, TextArea } from './controls';

type Form = UseFormReturn<QuestionFormValues>;
const t = strings.questions.form;

function message(form: Form, name: QuestionField): string | undefined {
  const error = form.formState.errors[name as keyof QuestionFormValues];
  if (!error) return undefined;
  return typeof error.message === 'string' ? error.message : t.errors[name];
}

function McqFields({ form }: { form: Form }) {
  const options = form.watch('options');
  const correct = form.watch('correct');
  const optionsError = message(form, 'options');
  const correctError = message(form, 'correct');
  const next = nextOptionId(options);

  const remove = (id: string) => {
    form.setValue(
      'options',
      options.filter((o) => o.id !== id),
      { shouldDirty: true },
    );
    if (correct === id) form.setValue('correct', '', { shouldDirty: true });
  };

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-ink type-label">{t.options}</legend>
      <p className="text-text-muted type-caption">{t.optionsHint}</p>
      <ul className="flex flex-col gap-3">
        {options.map((option, index) => (
          <li key={option.id} className="flex items-center gap-3">
            <label className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-control hover:bg-fill">
              <input
                type="radio"
                value={option.id}
                checked={correct === option.id}
                onChange={() =>
                  form.setValue('correct', option.id, {
                    shouldDirty: true,
                    shouldValidate: form.formState.isSubmitted,
                  })
                }
                aria-label={t.correct(option.id)}
                className="size-5 accent-ink"
              />
            </label>
            <span className="w-4 shrink-0 text-text-muted type-label" aria-hidden>
              {option.id}
            </span>
            <Input
              aria-label={t.option(option.id)}
              aria-invalid={optionsError && !option.text_md.trim() ? true : undefined}
              {...form.register(`options.${index}.text_md`)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t.removeOption(option.id)}
              disabled={options.length <= 2}
              onClick={() => remove(option.id)}
            >
              <X strokeWidth={1.5} aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
      {optionsError ? <FieldMessage error>{optionsError}</FieldMessage> : null}
      {correctError ? <FieldMessage error>{correctError}</FieldMessage> : null}
      {next ? (
        <Button
          type="button"
          variant="tertiary"
          className="self-start"
          onClick={() =>
            form.setValue('options', [...options, { id: next, text_md: '' }], { shouldDirty: true })
          }
        >
          <Plus strokeWidth={1.5} aria-hidden />
          {t.addOption}
        </Button>
      ) : null}
    </fieldset>
  );
}

function UnitFields({ form }: { form: Form }) {
  return (
    <div className="flex flex-col gap-2">
      <TextField
        label={t.units}
        hint={t.unitsHint}
        error={message(form, 'units')}
        {...form.register('units')}
      />
      <CheckRow label={t.unitRequired} {...form.register('unitRequired')} />
    </div>
  );
}

function NumericFields({ form }: { form: Form }) {
  const precision = form.watch('precision');
  return (
    <div className="flex flex-col gap-6">
      <TextField
        label={t.value}
        hint={t.valueHint}
        inputMode="decimal"
        autoComplete="off"
        error={message(form, 'value')}
        {...form.register('value')}
      />
      <div
        className={cn('grid gap-4', precision !== 'none' && 'sm:grid-cols-[minmax(0,1fr)_160px]')}
      >
        <Field label={t.precision}>
          {(control) => (
            <Select {...control} {...form.register('precision')}>
              <option value="none">{t.precisionNone}</option>
              <option value="sig_figs">{t.precisionSigFigs}</option>
              <option value="decimal_places">{t.precisionDecimals}</option>
            </Select>
          )}
        </Field>
        {precision !== 'none' ? (
          <TextField
            label={t.precisionAmount}
            inputMode="numeric"
            error={message(form, 'precisionAmount')}
            {...form.register('precisionAmount')}
          />
        ) : null}
      </div>
      <TextField
        label={t.tolerance}
        hint={t.toleranceHint}
        inputMode="decimal"
        error={message(form, 'tolerance')}
        {...form.register('tolerance')}
      />
      <CheckRow
        label={t.allowFraction}
        error={message(form, 'allowFraction')}
        {...form.register('allowFraction')}
      />
      <Field label={t.kind} hint={t.kindHint}>
        {(control) => (
          <Select {...control} {...form.register('kind', { deps: ['value'] })}>
            {NUMBER_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {t.kinds[kind]}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <UnitFields form={form} />
    </div>
  );
}

function ExactFields({ form }: { form: Form }) {
  const error = message(form, 'accepted');
  return (
    <div className="flex flex-col gap-6">
      <Field label={t.accepted} hint={t.acceptedHint} error={error}>
        {(control) => (
          <TextArea {...control} rows={3} spellCheck={false} {...form.register('accepted')} />
        )}
      </Field>
      <CheckRow label={t.caseSensitive} {...form.register('caseSensitive')} />
      <UnitFields form={form} />
    </div>
  );
}

/** The answer key part of the form, by question type. */
function KeyFields({ form }: { form: Form }) {
  const type = form.watch('type');
  if (type === 'mcq') return <McqFields form={form} />;
  if (type === 'numeric') return <NumericFields form={form} />;
  return <ExactFields form={form} />;
}

export { KeyFields };
