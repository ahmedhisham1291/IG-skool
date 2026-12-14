'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { useForm } from 'react-hook-form';

import { fail, type ActionResult } from '@/lib/results';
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
import { Notice } from '@/ui/notice';
import { useToast } from '@/ui/toast';
import type { InviteTeacherAction } from '../model/actions';
import { inviteTeacherSchema, type InviteTeacherInput } from '../model/schemas';

// "Invite a teacher" on the People screen (review E-5): the address and the name, sent to
// invite-teacher. Only the teacher role is given here; set-role has no screen (the owner's call).

const t = strings.people.invite;
const EMPTY: InviteTeacherInput = { email: '', displayName: '' };

function failureText(result: ActionResult<unknown> | null): string | null {
  if (!result || result.ok) return null;
  return t.failures[result.code] ?? strings.errors[result.code];
}

interface InviteTeacherProps {
  action: InviteTeacherAction;
  variant?: 'primary' | 'secondary';
  /** For the gallery: the dialog open, filled in, and the answer of a failed try. */
  initial?: { values: InviteTeacherInput; failure?: ActionResult<never> };
}

function InviteTeacher({ action, variant = 'primary', initial }: InviteTeacherProps) {
  const [open, setOpen] = React.useState(Boolean(initial));
  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)}>
        {t.open}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {open ? (
            <InviteForm action={action} initial={initial} onDone={() => setOpen(false)} />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

function InviteForm({
  action,
  initial,
  onDone,
}: Pick<InviteTeacherProps, 'action' | 'initial'> & { onDone: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const onThrow = React.useCallback(() => fail('network'), []);
  const { run, pending, result } = useServerAction(action, onThrow, { exclusive: true });
  const form = useForm<InviteTeacherInput>({
    resolver: zodResolver(inviteTeacherSchema),
    mode: 'onTouched',
    defaultValues: initial?.values ?? EMPTY,
  });
  const { errors } = form.formState;
  const message = failureText(result ?? initial?.failure ?? null);

  const submit = async (values: InviteTeacherInput) => {
    const answer = await run(values);
    if (!answer?.ok) return;
    toast({ title: t.sent(values.email), tone: 'success' });
    router.refresh();
    onDone();
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)}>
      <DialogHeader>
        <DialogTitle>{t.title}</DialogTitle>
        <DialogDescription>{t.body}</DialogDescription>
      </DialogHeader>
      {message ? (
        <Notice tone="error" className="mt-6">
          {message}
        </Notice>
      ) : null}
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
        <TextField
          label={t.name}
          hint={t.nameHint}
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

export { InviteTeacher };
