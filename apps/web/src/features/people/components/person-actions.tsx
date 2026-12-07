'use client';

import { passwordStrength } from '@ig-skool/shared';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ConfirmDialog } from '@/ui/confirm-dialog';
import { PasswordInput } from '@/ui/password-input';
import { useAdminAction } from '../hooks/use-admin-action';
import type { PeopleActions } from '../model/actions';
import { personActions, personName } from '../model/person';
import type { Person } from '../model/types';

const t = strings.people;
type Open = 'deactivate' | 'reactivate' | 'twoStep' | 'password' | null;

function ActionRow({ hint, children }: { hint: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-col gap-3 border-b border-line py-4 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <p className="max-w-[440px] text-text-muted type-body">{hint}</p>
      {children}
    </li>
  );
}

/** What an admin can change about one account, each with its own confirmation. */
function PersonActionsPanel({
  person,
  viewerId,
  actions,
}: {
  person: Person;
  viewerId: string;
  actions: PeopleActions;
}) {
  const [open, setOpen] = React.useState<Open>(null);
  const [password, setPassword] = React.useState('');
  const allowed = personActions(person, viewerId);
  const name = personName(person);
  const userId = person.id;

  const deactivate = useAdminAction(actions.setDeactivated, t.toasts.deactivated);
  const reactivate = useAdminAction(actions.setDeactivated, t.toasts.reactivated);
  const invite = useAdminAction(actions.resendInvite, t.toasts.inviteSent);
  const twoStep = useAdminAction(actions.resetTwoStep, t.toasts.twoStepReset);
  const reset = useAdminAction(actions.resetKidPassword, t.toasts.passwordReset);

  const close = (next: boolean) => {
    if (!next) {
      setOpen(null);
      setPassword('');
    }
  };
  const any = Object.values(allowed).some(Boolean);

  return (
    <section
      aria-labelledby="person-actions-heading"
      className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6"
    >
      <h2 id="person-actions-heading" className="text-ink type-heading">
        {t.actions.title}
      </h2>
      {!any ? <p className="text-text-muted type-body">{t.actions.none}</p> : null}
      <ul className="flex flex-col">
        {allowed.resendInvite ? (
          <ActionRow hint={t.actions.resendInviteHint}>
            <Button
              variant="secondary"
              loading={invite.pending}
              onClick={() => void invite.run({ userId })}
            >
              {t.actions.resendInvite}
            </Button>
          </ActionRow>
        ) : null}
        {allowed.resetPassword ? (
          <ActionRow hint={t.actions.resetPasswordHint}>
            <Button variant="secondary" onClick={() => setOpen('password')}>
              {t.actions.resetPassword}
            </Button>
          </ActionRow>
        ) : null}
        {allowed.resetTwoStep ? (
          <ActionRow hint={t.actions.resetTwoStepHint}>
            <Button variant="secondary" onClick={() => setOpen('twoStep')}>
              {t.actions.resetTwoStep}
            </Button>
          </ActionRow>
        ) : null}
        {allowed.reactivate ? (
          <ActionRow hint={t.actions.reactivateHint}>
            <Button variant="secondary" onClick={() => setOpen('reactivate')}>
              {t.actions.reactivate}
            </Button>
          </ActionRow>
        ) : null}
        {allowed.deactivate ? (
          <ActionRow hint={t.actions.deactivateHint}>
            <Button
              variant="secondary"
              className="text-danger"
              onClick={() => setOpen('deactivate')}
            >
              {t.actions.deactivate}
            </Button>
          </ActionRow>
        ) : null}
      </ul>

      <ConfirmDialog
        cancelLabel={strings.ui.dialog.cancel}
        open={open === 'deactivate'}
        onOpenChange={close}
        title={t.dialogs.deactivateTitle(name)}
        body={t.dialogs.deactivateBody}
        confirmLabel={t.actions.deactivate}
        pending={deactivate.pending}
        onConfirm={async () => (await deactivate.run({ userId, deactivated: true }))?.ok === true}
      />
      <ConfirmDialog
        cancelLabel={strings.ui.dialog.cancel}
        tone="primary"
        open={open === 'reactivate'}
        onOpenChange={close}
        title={t.dialogs.reactivateTitle(name)}
        body={t.dialogs.reactivateBody}
        confirmLabel={t.actions.reactivate}
        pending={reactivate.pending}
        onConfirm={async () => (await reactivate.run({ userId, deactivated: false }))?.ok === true}
      />
      <ConfirmDialog
        cancelLabel={strings.ui.dialog.cancel}
        open={open === 'twoStep'}
        onOpenChange={close}
        title={t.dialogs.resetTwoStepTitle(name)}
        body={t.dialogs.resetTwoStepBody}
        confirmLabel={t.actions.resetTwoStep}
        pending={twoStep.pending}
        onConfirm={async () => (await twoStep.run({ userId }))?.ok === true}
      />
      <ConfirmDialog
        cancelLabel={strings.ui.dialog.cancel}
        tone="primary"
        open={open === 'password'}
        onOpenChange={close}
        title={t.dialogs.resetPasswordTitle(name)}
        body={t.dialogs.resetPasswordBody}
        confirmLabel={t.actions.resetPassword}
        pending={reset.pending}
        onConfirm={async () => (await reset.run({ kidId: userId, password }))?.ok === true}
      >
        <PasswordInput
          label={t.dialogs.newPassword}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={10}
          strength={passwordStrength(password, {
            username: person.username,
            firstName: person.displayName,
          })}
        />
      </ConfirmDialog>
    </section>
  );
}

export { PersonActionsPanel };
