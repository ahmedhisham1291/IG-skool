'use client';

import { useCallback } from 'react';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import type { EmailLink } from '../model/email-link';
import type { FailedAuth } from '../model/failures';
import { FailureNotice } from './failure-notice';

export type ConfirmLinkAction = (input: EmailLink) => Promise<FailedAuth | null>;

// One button: it spends the link's one-time token on the server and then moves on (the action
// redirects). A second press while the first runs is dropped. An answer means that the link is spent
// but the account could not be read: the notice leads on, and the button would only fail.

interface ConfirmLinkFormProps {
  link: EmailLink;
  action: ConfirmLinkAction;
  /** For the gallery. */
  initialFailure?: FailedAuth;
}

function ConfirmLinkForm({ link, action, initialFailure }: ConfirmLinkFormProps) {
  const onThrow = useCallback(() => null, []);
  const { run, pending, result } = useServerAction(action, onThrow, { exclusive: true });
  const failure = result ?? initialFailure;
  if (failure) return <FailureNotice failure={failure} />;
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void run(link);
      }}
    >
      <Button type="submit" size="lg" block loading={pending}>
        {strings.auth.confirm.submit}
      </Button>
    </form>
  );
}

export { ConfirmLinkForm };
