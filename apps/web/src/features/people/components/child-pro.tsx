'use client';

import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ConfirmDialog } from '@/ui/confirm-dialog';
import { TextField } from '@/ui/field';
import { LocalTime } from '@/ui/local-time';
import { useAdminAction } from '../hooks/use-admin-action';
import type { SetProAction } from '../model/actions';
import { personName } from '../model/person';
import { endOfDay } from '../model/pro';
import type { Person, ProGrant } from '../model/types';
import { ActionRow } from './action-row';

// An admin makes one child Pro, or takes that back (docs/adr/0127). It never touches a paid plan.

const t = strings.people.pro;

/** Who gave the grant, when and why, for admins only. */
function GrantNote({ grant }: { grant: ProGrant }) {
  return (
    <p className="mt-1 text-text-muted type-caption">
      {t.givenBy(grant.by)} <LocalTime iso={grant.at} />
      {grant.reason ? `. ${t.reasonWas(grant.reason)}` : null}
    </p>
  );
}

function ChildPro({
  person,
  grant,
  freePeriod,
  action,
  initialOpen = false,
}: {
  person: Person;
  /** The record of the grant this child has now. */
  grant: ProGrant | null;
  freePeriod: boolean;
  action: SetProAction;
  /** For the gallery: the question open. */
  initialOpen?: boolean;
}) {
  const [open, setOpen] = React.useState(initialOpen);
  const [reason, setReason] = React.useState('');
  const [lastDay, setLastDay] = React.useState('');
  const [error, setError] = React.useState<{ reason?: string; lastDay?: string }>({});
  const name = personName(person);
  const granted = person.access === 'grant';
  const save = useAdminAction(action, granted ? t.removed(name) : t.given(name));

  const change = (next: boolean) => {
    setOpen(next);
    if (next) return;
    setReason('');
    setLastDay('');
    setError({});
  };
  const submit = async () => {
    const endsAt = lastDay ? endOfDay(lastDay) : null;
    const problems = {
      reason: reason.trim().length < 3 ? t.reasonMissing : undefined,
      lastDay: endsAt && Date.parse(endsAt) <= Date.now() ? t.lastDayPast : undefined,
    };
    setError(problems);
    if (problems.reason || problems.lastDay) return false;
    const answer = await save.run({ childId: person.id, pro: !granted, reason, endsAt });
    return answer?.ok === true;
  };

  return (
    <>
      <ActionRow hint={granted ? t.removeHint : t.giveHint}>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          {granted ? t.remove : t.give}
        </Button>
      </ActionRow>
      <ConfirmDialog
        cancelLabel={strings.ui.dialog.cancel}
        tone={granted ? 'danger' : 'primary'}
        open={open}
        onOpenChange={change}
        title={granted ? t.removeTitle(name) : t.giveTitle(name)}
        body={granted ? (person.paid ? t.removeBodyPaid : t.removeBody) : t.giveBody}
        confirmLabel={granted ? t.remove : t.give}
        pending={save.pending}
        onConfirm={submit}
      >
        <div className="mt-6 flex flex-col gap-5">
          {granted && grant ? <GrantNote grant={grant} /> : null}
          {granted ? null : (
            <TextField
              label={t.lastDay}
              hint={t.lastDayHint}
              type="date"
              value={lastDay}
              error={error.lastDay}
              onChange={(event) => setLastDay(event.target.value)}
            />
          )}
          <TextField
            label={t.reason}
            hint={t.reasonHint}
            maxLength={300}
            autoComplete="off"
            value={reason}
            error={error.reason}
            onChange={(event) => setReason(event.target.value)}
          />
          {freePeriod ? <p className="text-text-muted type-body">{t.freeNow}</p> : null}
        </div>
      </ConfirmDialog>
    </>
  );
}

/** What a child can open once payments are on: the words of the person page. */
function ChildAccess({
  person,
  grant,
  freePeriod,
}: {
  person: Person;
  grant: ProGrant | null;
  freePeriod: boolean;
}) {
  const access = person.access ?? 'none';
  return (
    <>
      {t.access[access]}
      {access !== 'none' && person.accessEndsAt ? (
        <>
          {' '}
          {t.until} <LocalTime iso={person.accessEndsAt} mode="date" />
        </>
      ) : null}
      {access === 'grant' && person.paid ? `. ${t.alsoPaid}` : null}
      {access === 'grant' && grant ? <GrantNote grant={grant} /> : null}
      {freePeriod ? <p className="mt-1 text-text-muted type-caption">{t.freeNow}</p> : null}
    </>
  );
}

export { ChildAccess, ChildPro };
