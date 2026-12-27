'use client';

import * as React from 'react';

import { AddChildDialog, type AddChildForm, type ChildInput } from '@/features/add-child';
import type { ActionResult } from '@/lib/results';
import { strings } from '@/strings';
import type { AddChildAction } from '../model/actions';
import type { GuardianConsentText } from '../model/types';

// "Add a child", under a parent or to the admin's own account (docs/adr/0130). Under a parent the
// admin states that the parent agreed to the consent text; on their own account they accept it
// themselves.

const t = strings.people.addChild;

interface AddChildProps {
  action: AddChildAction;
  /** The parent the child is added under; left out for the admin's own account. */
  parent?: { id: string; name: string; unconfirmedEmail?: string };
  /** Null when no consent text is published: then no child can be added. */
  consent: GuardianConsentText | null;
  /** For the gallery: the dialog open and filled in. */
  initial?: { values: AddChildForm; failure?: ActionResult<never> };
}

function AddChild({ action, parent, consent, initial }: AddChildProps) {
  const parentId = parent?.id ?? null;
  const add = React.useCallback(
    (child: ChildInput) => action({ ...child, parentId }),
    [action, parentId],
  );
  return (
    <AddChildDialog
      action={add}
      consent={consent}
      initial={initial}
      notice={parent?.unconfirmedEmail ? t.unconfirmed(parent.unconfirmedEmail) : undefined}
      words={{
        open: parent ? t.openForParent : t.openOwn,
        title: parent ? t.titleForParent(parent.name) : t.titleOwn,
        body: parent ? t.bodyForParent : t.bodyOwn,
        agreed: parent ? t.agreedForParent(parent.name) : t.agreedOwn,
        noConsent: t.noConsent,
        failures: t.failures,
      }}
    />
  );
}

export { AddChild };
