'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/ui/dialog';
import { SCHOOL_YEARS, isSchoolYear } from '@ig-skool/shared';
import { Select } from '@/ui/controls';
import { Field, TextField } from '@/ui/field';
import { schoolYearField, slugField, titleField, type ContentKind } from '../model/schemas';
import { slugify } from '../model/slug';

// One dialog for naming things: add or rename a subject (with its web address and school
// year), a section or a lesson. The dialog stays open, with what was typed, until the action succeeds.

export interface TitleValues {
  title: string;
  slug?: string;
  /** A subject's school year; the schema checks it is 7 to 12. */
  schoolYear?: unknown;
}

interface TitleDialogProps {
  kind: ContentKind;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  heading: string;
  description?: string;
  submitLabel: string;
  initial?: TitleValues;
  /** Resolve true when saved: the dialog then closes. */
  onSubmit: (values: TitleValues) => Promise<boolean>;
  pending?: boolean;
}

function schemaFor(kind: ContentKind) {
  return kind === 'subject'
    ? z.object({ title: titleField(kind), slug: slugField, schoolYear: schoolYearField })
    : z.object({ title: titleField(kind), slug: z.string().optional() });
}

function TitleDialog(props: TitleDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>{props.open ? <TitleForm {...props} /> : null}</DialogContent>
    </Dialog>
  );
}

function TitleForm({
  kind,
  heading,
  description,
  submitLabel,
  initial,
  onSubmit,
  pending,
  onOpenChange,
}: TitleDialogProps) {
  const f = strings.content.forms;
  const withSlug = kind === 'subject';
  // The web address follows the title until the editor types one.
  const [slugTouched, setSlugTouched] = React.useState(Boolean(initial?.slug));
  const form = useForm<TitleValues>({
    resolver: zodResolver(schemaFor(kind)),
    mode: 'onTouched',
    defaultValues: {
      title: initial?.title ?? '',
      slug: initial?.slug ?? '',
      schoolYear: initial?.schoolYear,
    },
  });
  const titleField_ = form.register('title', {
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      if (withSlug && !slugTouched) form.setValue('slug', slugify(event.target.value));
    },
  });
  const slugField_ = form.register('slug', { onChange: () => setSlugTouched(true) });
  const yearField_ = form.register('schoolYear', { valueAsNumber: true });
  const errors = form.formState.errors;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(async (values) => {
        const saved = await onSubmit(withSlug ? values : { title: values.title });
        if (saved) onOpenChange(false);
      })}
    >
      <DialogHeader>
        <DialogTitle>{heading}</DialogTitle>
        {description ? <DialogDescription>{description}</DialogDescription> : null}
      </DialogHeader>
      <div className="mt-6 flex flex-col gap-5">
        <TextField
          label={f.title}
          autoComplete="off"
          autoFocus
          error={errors.title?.message}
          {...titleField_}
        />
        {withSlug ? (
          <TextField
            label={f.slug}
            hint={f.slugHint}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            error={errors.slug?.message}
            {...slugField_}
          />
        ) : null}
        {withSlug ? (
          <Field label={f.schoolYear} hint={f.schoolYearHint} error={errors.schoolYear?.message}>
            {(control) => (
              <Select
                {...control}
                {...yearField_}
                defaultValue={isSchoolYear(initial?.schoolYear) ? initial.schoolYear : ''}
              >
                <option value="" disabled>
                  {f.chooseYear}
                </option>
                {SCHOOL_YEARS.map((year) => (
                  <option key={year} value={year}>
                    {f.year(year)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        ) : null}
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            {f.cancel}
          </Button>
        </DialogClose>
        <Button type="submit" loading={pending}>
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}

export { TitleDialog };
