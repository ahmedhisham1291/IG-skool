'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { ShownError } from '@ig-skool/shared';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { useForm } from 'react-hook-form';

import { shownFailure } from '@/lib/errors';
import { failureOfThrow, type ActionResult } from '@/lib/results';
import { useServerAction } from '@/lib/use-server-action';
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
import { TextField } from '@/ui/field';
import { ErrorNotice } from '@/ui/error-notice';
import { useToast } from '@/ui/toast';
import type { InvitePersonAction } from '../model/actions';
import {
  inviteFormSchema,
  type InviteForm as InviteValues,
  type InvitePersonInput,
} from '../model/schemas';

// "Invite a teacher" (review E-5) and "Invite a parent" (docs/adr/0130) on the People screen: the
// address and the name, sent to the function of that role. No other role is given here.

const t = strings.people.invite;
const WORDS = { teacher: strings.people.inviteTeacher, parent: strings.people.inviteParent };
type Who = keyof typeof WORDS;
const EMPTY: InvitePersonInput = { email: '', displayName: '' };
const FORMS = { teacher: inviteFormSchema(false), parent: inviteFormSchema(true) };

function shownResult(who: Who, result: ActionResult<unknown> | null): ShownError | null {
  if (!result || result.ok) return null;
  return shownFailure(result, WORDS[who].failures[result.code]);
}

interface InvitePersonProps {
  who: Who;
  action: InvitePersonAction;
  variant?: 'primary' | 'secondary';
  /** For the gallery: the dialog open, filled in, and the answer of a failed try. */
  initial?: { values: InvitePersonInput; failure?: ActionResult<never> };
}

function InvitePerson({ who, action, variant = 'primary', initial }: InvitePersonProps) {
  const [open, setOpen] = React.useState(Boolean(initial));
  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)}>
        {WORDS[who].open}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {open ? (
            <InviteForm who={who} action={action} initial={initial} onDone={() => setOpen(false)} />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

function InviteForm({
  who,
  action,
  initial,
  onDone,
}: Pick<InvitePersonProps, 'who' | 'action' | 'initial'> & { onDone: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const { run, pending, result } = useServerAction(action, failureOfThrow, { exclusive: true });
  const form = useForm<InviteValues>({
    resolver: zodResolver(FORMS[who]),
    mode: 'onTouched',
    defaultValues: { ...(initial?.values ?? EMPTY), repeatEmail: initial?.values.email ?? '' },
  });
  const { errors } = form.formState;
  const failure = shownResult(who, result ?? initial?.failure ?? null);

  const submit = async ({ email, displayName }: InviteValues) => {
    const answer = await run({ email, displayName });
    if (!answer?.ok) return;
    toast({ title: t.sent(email), tone: 'success' });
    router.refresh();
    onDone();
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)}>
      <DialogHeader>
        <DialogTitle>{WORDS[who].title}</DialogTitle>
        <DialogDescription>{WORDS[who].body}</DialogDescription>
      </DialogHeader>
      {failure ? <ErrorNotice error={failure} className="mt-6" /> : null}
      <div className="mt-6 flex flex-col gap-5">
        <TextField
          label={t.email}
          type="email"
          autoComplete="off"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.email?.message}
          {...form.register('email')}
        />
        {who === 'parent' ? (
          <TextField
            label={t.repeatEmail}
            type="email"
            autoComplete="off"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            error={errors.repeatEmail?.message}
            {...form.register('repeatEmail')}
          />
        ) : null}
        <TextField
          label={t.name}
          hint={WORDS[who].nameHint}
          autoComplete="off"
          error={errors.displayName?.message}
          {...form.register('displayName')}
        />
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            {t.cancel}
          </Button>
        </DialogClose>
        <Button type="submit" loading={pending}>
          {t.submit}
        </Button>
      </DialogFooter>
    </form>
  );
}

export { InvitePerson };
