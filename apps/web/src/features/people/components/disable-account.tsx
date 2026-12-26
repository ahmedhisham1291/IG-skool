'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ConfirmDialog } from '@/ui/confirm-dialog';
import { TextField } from '@/ui/field';
import { useAction } from '@/ui/use-action';
import { useAdminAction } from '../hooks/use-admin-action';
import type { PeopleActions } from '../model/actions';
import { PEOPLE_PATH } from '../model/filters';
import { personName, type PersonActions } from '../model/person';
import type { Person } from '../model/types';
import { ActionRow } from './action-row';

// Stopping an account that abuses the service, and starting it again (docs/adr/0129). Nothing is
// deleted. A disabled parent who asks for it by email can have the family deleted here.

const t = strings.people.disable;
type Asking = 'disable' | 'enable' | 'delete' | null;

function DisableAccount({
  person,
  allowed,
  actions,
  initialOpen = false,
}: {
  person: Person;
  allowed: PersonActions;
  actions: Pick<PeopleActions, 'setDeactivated' | 'deleteFamily'>;
  /** For the gallery: the question open. */
  initialOpen?: boolean;
}) {
  const router = useRouter();
  const [asking, setAsking] = React.useState<Asking>(initialOpen ? 'disable' : null);
  const [text, setText] = React.useState('');
  const [error, setError] = React.useState<string>();
  const name = personName(person);
  const userId = person.id;
  const disable = useAdminAction(actions.setDeactivated, t.disabled(name));
  const enable = useAdminAction(actions.setDeactivated, t.enabled(name));
  const remove = useAction(actions.deleteFamily, {
    success: t.familyDeleted,
    failure: strings.people.toasts.failed,
  });

  const ask = (next: Asking) => {
    setAsking(next);
    setText('');
    setError(undefined);
  };
  const close = (open: boolean) => {
    if (!open) ask(null);
  };
  const field = (label: string, hint: string) => (
    <div className="mt-6">
      <TextField
        label={label}
        hint={hint}
        maxLength={300}
        autoComplete="off"
        value={text}
        error={error}
        onChange={(event) => setText(event.target.value)}
      />
    </div>
  );

  return (
    <>
      {allowed.reactivate ? (
        <ActionRow hint={t.enableHint}>
          <Button variant="secondary" onClick={() => ask('enable')}>
            {t.enable}
          </Button>
        </ActionRow>
      ) : null}
      {allowed.deleteFamily ? (
        <ActionRow hint={t.deleteHint}>
          <Button variant="secondary" className="text-danger" onClick={() => ask('delete')}>
            {t.delete}
          </Button>
        </ActionRow>
      ) : null}
      {allowed.deactivate ? (
        <ActionRow hint={person.role === 'parent' ? t.disableHintParent : t.disableHint}>
          <Button variant="secondary" className="text-danger" onClick={() => ask('disable')}>
            {t.disable}
          </Button>
        </ActionRow>
      ) : null}

      <ConfirmDialog
        cancelLabel={strings.ui.dialog.cancel}
        open={asking === 'disable'}
        onOpenChange={close}
        title={t.disableTitle(name)}
        body={person.role === 'parent' ? t.disableBodyParent : t.disableBody}
        confirmLabel={t.disable}
        pending={disable.pending}
        onConfirm={async () => {
          if (text.trim().length < 3) {
            setError(t.reasonMissing);
            return false;
          }
          return (await disable.run({ userId, deactivated: true, reason: text }))?.ok === true;
        }}
      >
        {field(t.reason, t.reasonHint)}
      </ConfirmDialog>
      <ConfirmDialog
        cancelLabel={strings.ui.dialog.cancel}
        tone="primary"
        open={asking === 'enable'}
        onOpenChange={close}
        title={t.enableTitle(name)}
        body={person.role === 'kid' ? t.enableBodyKid : t.enableBody}
        confirmLabel={t.enable}
        pending={enable.pending}
        onConfirm={async () => (await enable.run({ userId, deactivated: false }))?.ok === true}
      />
      <ConfirmDialog
        cancelLabel={strings.ui.dialog.cancel}
        open={asking === 'delete'}
        onOpenChange={close}
        title={t.deleteTitle(name)}
        body={t.deleteBody(person.kidCount)}
        confirmLabel={t.delete}
        pending={remove.pending}
        onConfirm={async () => {
          if (text.trim() !== t.deleteWord) {
            setError(t.deleteWordMissing);
            return false;
          }
          const done = (await remove.run({ userId }))?.ok === true;
          if (done) router.push(PEOPLE_PATH);
          return done;
        }}
      >
        {field(t.deleteConfirm, t.deleteConfirmHint)}
      </ConfirmDialog>
    </>
  );
}

export { DisableAccount };
