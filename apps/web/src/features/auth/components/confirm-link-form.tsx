'use client';

import { useCallback } from 'react';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import type { EmailLink } from '../model/email-link';

export type ConfirmLinkAction = (input: EmailLink) => Promise<unknown>;

// One button: it spends the link's one-time token on the server and then moves on (the action
// redirects). A second press while the first runs is dropped.

function ConfirmLinkForm({ link, action }: { link: EmailLink; action: ConfirmLinkAction }) {
  const onThrow = useCallback(() => null, []);
  const { run, pending } = useServerAction(action, onThrow, { exclusive: true });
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
