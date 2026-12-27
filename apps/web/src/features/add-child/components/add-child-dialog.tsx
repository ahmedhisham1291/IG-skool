'use client';

import { SCHOOL_YEARS, type ErrorCode, type GuardianConsent } from '@ig-skool/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { useForm } from 'react-hook-form';

import { shownFailure } from '@/lib/errors';
import { failureOfThrow, type ActionResult } from '@/lib/results';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { CheckRow, Select } from '@/ui/controls';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/ui/dialog';
import { Field, FieldMessage, TextField } from '@/ui/field';
import { ErrorNotice } from '@/ui/error-notice';
import { Notice } from '@/ui/notice';
import { useToast } from '@/ui/toast';
import { addChildFormSchema, type AddChildForm, type ChildInput } from '../model/schemas';

// The button and dialog of "Add a child" (docs/adr/0130, 0143). The consent text is shown whole;
// who agrees to it, and in which words, is up to the feature that opens the dialog.

const t = strings.people.addChild;
const EMPTY: AddChildForm = { firstName: '', username: '', schoolYear: '', agreed: false };

/** What differs between a parent and an admin. */
export interface AddChildWords {
  open: string;
  title: string;
  body: string;
  /** The statement the tick box makes. */
  agreed: string;
  /** Shown while no consent text is published. */
  noConsent: string;
  failures: Partial<Record<ErrorCode, string>>;
}

interface AddChildDialogProps {
  action: (child: ChildInput) => Promise<ActionResult>;
  words: AddChildWords;
  /** Null when no consent text is published: then no child can be added. */
  consent: GuardianConsent | null;
  /** Something to know before filling in the form. */
  notice?: string | undefined;
  variant?: 'primary' | 'secondary';
  /** For the gallery: the dialog open and filled in. */
  initial?: { values: AddChildForm; failure?: ActionResult<never> } | undefined;
}

function AddChildDialog({ variant = 'secondary', initial, ...form }: AddChildDialogProps) {
  const [open, setOpen] = React.useState(Boolean(initial));
  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)}>
        {form.words.open}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {open ? (
            <AddChildFormBody {...form} initial={initial} onDone={() => setOpen(false)} />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

function ConsentText({ consent }: { consent: GuardianConsent }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-ink type-label">{t.consentTitle}</p>
      <div
        role="region"
        aria-label={t.consentTitle}
        tabIndex={0}
        className="max-h-44 overflow-y-auto rounded-control border border-line bg-paper p-4 whitespace-pre-line text-ink type-body"
      >
        {consent.text}
      </div>
      <p className="text-text-muted type-caption">{t.version(consent.version)}</p>
    </div>
  );
}

function AddChildFormBody({
  action,
  words,
  consent,
  notice,
  initial,
  onDone,
}: Omit<AddChildDialogProps, 'variant'> & { onDone: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const { run, pending, result } = useServerAction(action, failureOfThrow, { exclusive: true });
  const form = useForm<AddChildForm>({
    resolver: zodResolver(addChildFormSchema),
    mode: 'onTouched',
    defaultValues: initial?.values ?? EMPTY,
  });
  const { errors } = form.formState;
  const failure = result ?? initial?.failure ?? null;
  const shown = failure && !failure.ok ? shownFailure(failure, words.failures[failure.code]) : null;

  const submit = async (values: AddChildForm) => {
    if (!consent) return;
    const answer = await run({
      firstName: values.firstName,
      username: values.username,
      schoolYear: Number(values.schoolYear),
      consentVersion: consent.version,
      agreed: true,
    });
    if (!answer?.ok) return;
    toast({ title: t.added(values.firstName), tone: 'success' });
    router.refresh();
    onDone();
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)}>
      <DialogHeader>
        <DialogTitle>{words.title}</DialogTitle>
        <DialogDescription>{words.body}</DialogDescription>
      </DialogHeader>
      {shown ? <ErrorNotice error={shown} className="mt-6" /> : null}
      {!shown && !consent ? (
        <Notice tone="error" className="mt-6">
          {words.noConsent}
        </Notice>
      ) : null}
      {notice ? <Notice className="mt-6">{notice}</Notice> : null}
      <div className="mt-6 flex flex-col gap-5">
        <TextField
          label={t.firstName}
          autoComplete="off"
          error={errors.firstName?.message}
          {...form.register('firstName')}
        />
        <TextField
          label={t.username}
          hint={t.usernameHint}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.username?.message}
          {...form.register('username')}
        />
        <Field label={t.schoolYear} error={errors.schoolYear?.message}>
          {(control) => (
            <Select {...control} {...form.register('schoolYear')}>
              <option value="">{t.chooseYear}</option>
              {SCHOOL_YEARS.map((year) => (
                <option key={year} value={year}>
                  {t.year(year)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {consent ? <ConsentText consent={consent} /> : null}
        <div>
          <CheckRow label={words.agreed} {...form.register('agreed')} />
          {errors.agreed ? <FieldMessage error>{errors.agreed.message}</FieldMessage> : null}
        </div>
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            {t.cancel}
          </Button>
        </DialogClose>
        <Button type="submit" loading={pending} disabled={!consent}>
          {t.submit}
        </Button>
      </DialogFooter>
    </form>
  );
}

export { AddChildDialog };
