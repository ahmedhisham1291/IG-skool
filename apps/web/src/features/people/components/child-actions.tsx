'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ConfirmDialog } from '@/ui/confirm-dialog';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/ui/dialog';
import { LocalTime } from '@/ui/local-time';
import { useAction } from '@/ui/use-action';
import { useAdminAction } from '../hooks/use-admin-action';
import type { ChildCode, PeopleActions } from '../model/actions';
import { PEOPLE_PATH } from '../model/filters';
import { personName, type PersonActions } from '../model/person';
import type { Person } from '../model/types';
import { ActionRow } from './action-row';

const t = strings.people.child;

/** The code, large enough to read out, in two groups of four. */
function CodeDialog({
  name,
  code,
  onClose,
}: {
  name: string;
  code: ChildCode | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={code !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.codeTitle(name)}</DialogTitle>
          <DialogDescription>{t.codeBody}</DialogDescription>
        </DialogHeader>
        {code ? (
          <div className="mt-6 flex flex-col gap-2">
            <p className="font-display text-ink tabular-nums type-title" aria-label={t.codeLabel}>
              {code.code.slice(0, 4)} {code.code.slice(4)}
            </p>
            <p className="text-text-muted type-body">
              {t.codeUntil} <LocalTime iso={code.expiresAt} />
            </p>
          </div>
        ) : null}
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button">{t.codeClose}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * What an admin can do with a child: a sign-in code for any child; the device and the account
 * itself only for a child of the admin's own account (docs/adr/0128).
 */
function ChildActions({
  person,
  allowed,
  actions,
  initialCode = null,
}: {
  person: Person;
  allowed: PersonActions;
  actions: PeopleActions;
  /** For the gallery: the code shown. */
  initialCode?: ChildCode | null;
}) {
  const router = useRouter();
  const [code, setCode] = React.useState<ChildCode | null>(initialCode);
  const [asking, setAsking] = React.useState<'signOut' | 'remove' | null>(null);
  const name = personName(person);
  const childId = person.id;
  const makeCode = useAction(actions.makeChildCode, { failure: t.codeFailed, exclusive: true });
  const signOut = useAdminAction(actions.signOutChild, t.signedOut);
  const remove = useAction(actions.deleteChild, {
    success: t.removed(name),
    failure: strings.people.toasts.failed,
  });
  const close = (open: boolean) => {
    if (!open) setAsking(null);
  };

  return (
    <>
      {allowed.signInCode ? (
        <ActionRow hint={allowed.ownChild ? t.codeHintOwn : t.codeHint}>
          <Button
            variant="secondary"
            loading={makeCode.pending}
            onClick={async () => {
              const answer = await makeCode.run({ childId });
              if (answer?.ok) setCode(answer.data);
            }}
          >
            {t.code}
          </Button>
        </ActionRow>
      ) : null}
      {allowed.ownChild ? (
        <>
          <ActionRow hint={t.signOutHint}>
            <Button variant="secondary" onClick={() => setAsking('signOut')}>
              {t.signOut}
            </Button>
          </ActionRow>
          <ActionRow hint={t.removeHint}>
            <Button variant="secondary" className="text-danger" onClick={() => setAsking('remove')}>
              {t.remove}
            </Button>
          </ActionRow>
        </>
      ) : null}
      <CodeDialog name={name} code={code} onClose={() => setCode(null)} />
      <ConfirmDialog
        cancelLabel={strings.ui.dialog.cancel}
        open={asking === 'signOut'}
        onOpenChange={close}
        title={t.signOutTitle(name)}
        body={t.signOutBody}
        confirmLabel={t.signOut}
        pending={signOut.pending}
        onConfirm={async () => (await signOut.run({ childId }))?.ok === true}
      />
      <ConfirmDialog
        cancelLabel={strings.ui.dialog.cancel}
        open={asking === 'remove'}
        onOpenChange={close}
        title={t.removeTitle(name)}
        body={t.removeBody}
        confirmLabel={t.remove}
        pending={remove.pending}
        onConfirm={async () => {
          const done = (await remove.run({ childId }))?.ok === true;
          if (done) router.push(PEOPLE_PATH);
          return done;
        }}
      />
    </>
  );
}

export { ChildActions };
