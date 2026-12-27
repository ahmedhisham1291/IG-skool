'use client';

import type { GuardianConsent } from '@ig-skool/shared';

import { AddChildDialog, type AddChildForm, type ChildInput } from '@/features/add-child';
import type { ActionResult } from '@/lib/results';
import { strings } from '@/strings';

interface AddMyChildProps {
  action: (child: ChildInput) => Promise<ActionResult>;
  consent: GuardianConsent | null;
  /** For the gallery: the dialog open and filled in. */
  initial?: { values: AddChildForm; failure?: ActionResult<never> };
}

/** "Add a child" to the parent's own family: they accept the consent text themselves. */
function AddMyChild(props: AddMyChildProps) {
  return <AddChildDialog variant="primary" words={strings.parent.addChild} {...props} />;
}

export { AddMyChild };
