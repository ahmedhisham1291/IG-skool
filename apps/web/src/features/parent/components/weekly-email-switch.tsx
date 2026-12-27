'use client';

import * as React from 'react';

import type { ActionResult } from '@/lib/results';
import { strings } from '@/strings';
import { CheckRow } from '@/ui/controls';
import { useToast } from '@/ui/toast';
import { useAction } from '@/ui/use-action';
import type { WeeklyEmailInput } from '../model/schemas';

const t = strings.parent.settings;

interface WeeklyEmailSwitchProps {
  on: boolean;
  action: (input: WeeklyEmailInput) => Promise<ActionResult>;
}

/** Saves as soon as it is changed; a refused save puts it back where it was. */
function WeeklyEmailSwitch({ on, action }: WeeklyEmailSwitchProps) {
  const [checked, setChecked] = React.useState(on);
  const toast = useToast();
  const { run, pending } = useAction(action, { failure: t.failed, exclusive: true });

  const change = async (next: boolean) => {
    if (pending) return;
    setChecked(next);
    const answer = await run({ on: next });
    if (answer?.ok) toast({ title: t.saved(next), tone: 'success' });
    else setChecked(!next);
  };

  return (
    <CheckRow
      role="switch"
      label={t.weeklyEmail}
      hint={t.weeklyEmailHint}
      checked={checked}
      aria-busy={pending}
      onChange={(event) => void change(event.target.checked)}
    />
  );
}

export { WeeklyEmailSwitch };
