'use client';

import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ConfirmDialog } from '@/ui/confirm-dialog';
import { useAdminAction } from '../hooks/use-admin-action';
import type { ChildCode, PeopleActions } from '../model/actions';
import { personActions, personName, type PeopleSwitches } from '../model/person';
import type { Person, ProGrant } from '../model/types';
import { ActionRow } from './action-row';
import { ChildActions } from './child-actions';
import { ChildPro } from './child-pro';

const t = strings.people;
// Someone who opened the link (or whose mail scanner did) can no longer be invited again: Auth
// refuses a confirmed user. "Forgot password?" is their way in (review E-2).
const RESEND_MESSAGES = { conflict: t.actions.resendInviteUsed };
type Open = 'deactivate' | 'reactivate' | 'twoStep' | null;

/** What an admin can change about one account, each with its own confirmation. */
function PersonActionsPanel({
  person,
  viewerId,
  switches,
  actions,
  grant = null,
  freePeriod = false,
  initialCode,
  initialPro,
}: {
  person: Person;
  viewerId: string;
  /** An invite is sent again only while its switch is on. */
  switches?: PeopleSwitches;
  actions: PeopleActions;
  /** For a child: the Pro an admin gave, and whether every lesson is open to everyone now. */
  grant?: ProGrant | null;
  freePeriod?: boolean;
  /** For the gallery: a child's sign-in code, shown, or the question about Pro. */
  initialCode?: ChildCode;
  initialPro?: boolean;
}) {
  const [open, setOpen] = React.useState<Open>(null);
  const allowed = personActions(person, viewerId, switches);
  const name = personName(person);
  const userId = person.id;

  const deactivate = useAdminAction(actions.setDeactivated, t.toasts.deactivated);
  const reactivate = useAdminAction(actions.setDeactivated, t.toasts.reactivated);
  const invite = useAdminAction(actions.resendInvite, t.toasts.inviteSent, RESEND_MESSAGES);
  const twoStep = useAdminAction(actions.resetTwoStep, t.toasts.twoStepReset);

  const close = (next: boolean) => {
    if (!next) setOpen(null);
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
        {person.role === 'kid' ? (
          <ChildActions
            person={person}
            allowed={allowed}
            actions={actions}
            initialCode={initialCode}
          />
        ) : null}
        {allowed.setPro ? (
          <ChildPro
            person={person}
            grant={grant}
            freePeriod={freePeriod}
            action={actions.setPro}
            initialOpen={initialPro}
          />
        ) : null}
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
    </section>
  );
}

export { PersonActionsPanel };
