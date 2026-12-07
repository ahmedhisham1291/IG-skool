'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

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
import { Field, TextField, controlClass } from '@/ui/field';
import { classFormSchema, type ClassFormValues } from '../model/schemas';
import type { Option } from '../model/types';

// Add a class, or edit its name and teacher. The subject is chosen once, when the class is
// made. The dialog keeps what was typed until the action succeeds.

const t = strings.classes.form;

interface ClassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  subjects: Option[];
  teachers: Option[];
  initial?: ClassFormValues;
  /** The subject's name when editing: shown, not changed. */
  subjectTitle?: string;
  pending?: boolean;
  /** Resolve true when saved: the dialog then closes. */
  onSubmit: (values: ClassFormValues) => Promise<boolean>;
}

function ClassDialog(props: ClassDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>{props.open ? <ClassForm {...props} /> : null}</DialogContent>
    </Dialog>
  );
}

function ClassForm({
  mode,
  subjects,
  teachers,
  initial,
  subjectTitle,
  pending,
  onSubmit,
  onOpenChange,
}: ClassDialogProps) {
  const form = useForm<ClassFormValues>({
    resolver: zodResolver(classFormSchema),
    mode: 'onBlur',
    defaultValues: initial ?? { name: '', subjectId: subjects[0]?.id ?? '', teacherId: '' },
  });
  const { errors } = form.formState;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(async (values) => {
        if (await onSubmit(values)) onOpenChange(false);
      })}
    >
      <DialogHeader>
        <DialogTitle>{mode === 'create' ? t.createTitle : t.editTitle}</DialogTitle>
        {mode === 'create' ? <DialogDescription>{t.createBody}</DialogDescription> : null}
      </DialogHeader>
      <div className="mt-6 flex flex-col gap-5">
        <TextField
          label={t.name}
          placeholder={t.namePlaceholder}
          autoComplete="off"
          error={errors.name?.message}
          {...form.register('name')}
        />
        {mode === 'create' ? (
          <Field label={t.subject} error={errors.subjectId?.message}>
            {(control) => (
              <select className={controlClass} {...control} {...form.register('subjectId')}>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
        ) : (
          <Field label={t.subject} hint={t.subjectFixed}>
            {(control) => (
              <input className={controlClass} {...control} value={subjectTitle} disabled />
            )}
          </Field>
        )}
        <Field label={t.teacher}>
          {(control) => (
            <select className={controlClass} {...control} {...form.register('teacherId')}>
              <option value="">{t.teacherNone}</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.label}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            {t.cancel}
          </Button>
        </DialogClose>
        <Button type="submit" loading={pending}>
          {mode === 'create' ? strings.classes.add : t.save}
        </Button>
      </DialogFooter>
    </form>
  );
}

export { ClassDialog };
