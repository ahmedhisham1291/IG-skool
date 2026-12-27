'use client';

import { SCHOOL_YEARS } from '@ig-skool/shared';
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
import type { AddChildAction } from '../model/actions';
import { addChildFormSchema, type AddChildForm } from '../model/schemas';
import type { GuardianConsentText } from '../model/types';

// "Add a child", under a parent or to the admin's own account (docs/adr/0130). The consent text
// is shown whole: under a parent the admin states that the parent agreed to it, on their own
// account they accept it themselves.

const t = strings.people.addChild;
const EMPTY: AddChildForm = { firstName: '', username: '', schoolYear: '', agreed: false };

interface AddChildProps {
  action: AddChildAction;
  /** The parent the child is added under; left out for the admin's own account. */
  parent?: { id: string; name: string; unconfirmedEmail?: string };
  /** Null when no consent text is published: then no child can be added. */
  consent: GuardianConsentText | null;
  variant?: 'primary' | 'secondary';
  /** For the gallery: the dialog open and filled in. */
  initial?: { values: AddChildForm; failure?: ActionResult<never> };
}

function AddChild({ variant = 'secondary', initial, ...form }: AddChildProps) {
  const [open, setOpen] = React.useState(Boolean(initial));
  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)}>
        {form.parent ? t.openForParent : t.openOwn}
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

function ConsentText({ consent }: { consent: GuardianConsentText }) {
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
  parent,
  consent,
  initial,
  onDone,
}: Omit<AddChildProps, 'variant'> & { onDone: () => void }) {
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
  const shown = failure && !failure.ok ? shownFailure(failure, t.failures[failure.code]) : null;

  const submit = async (values: AddChildForm) => {
    if (!consent) return;
    const answer = await run({
      parentId: parent?.id ?? null,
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
        <DialogTitle>{parent ? t.titleForParent(parent.name) : t.titleOwn}</DialogTitle>
        <DialogDescription>{parent ? t.bodyForParent : t.bodyOwn}</DialogDescription>
      </DialogHeader>
      {shown ? <ErrorNotice error={shown} className="mt-6" /> : null}
      {!shown && !consent ? (
        <Notice tone="error" className="mt-6">
          {t.noConsent}
        </Notice>
      ) : null}
      {parent?.unconfirmedEmail ? (
        <Notice className="mt-6">{t.unconfirmed(parent.unconfirmedEmail)}</Notice>
      ) : null}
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
          <CheckRow
            label={parent ? t.agreedForParent(parent.name) : t.agreedOwn}
            {...form.register('agreed')}
          />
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

export { AddChild };
