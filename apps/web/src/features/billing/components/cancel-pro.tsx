'use client';

import type { WebCancelResponse } from '@ig-skool/shared';
import * as React from 'react';

import { formatDate } from '@/lib/dates';
import { fail, type ActionResult } from '@/lib/results';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ConfirmDialog } from '@/ui/confirm-dialog';
import { CheckRow } from '@/ui/controls';
import { Notice } from '@/ui/notice';
import { useToast } from '@/ui/toast';

const t = strings.billing.cancel;

export interface CancelProProps {
  cancelPlan: (input: { refund: boolean }) => Promise<ActionResult<WebCancelResponse>>;
}

/** Stops the renewals; within 14 days of paying, the parent may ask for the money back too. */
function CancelPro({ cancelPlan, endsAt }: CancelProProps & { endsAt: string }) {
  const [open, setOpen] = React.useState(false);
  const [refund, setRefund] = React.useState(false);
  const toast = useToast();
  const { run, pending, result } = useServerAction(cancelPlan, () => fail('network'), {
    exclusive: true,
  });
  return (
    <>
      <Button variant="tertiary" className="text-danger" onClick={() => setOpen(true)}>
        {t.open}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={t.title}
        body={refund ? t.refundBody : open ? t.body(formatDate(endsAt)) : ''}
        confirmLabel={refund ? t.refundConfirm : t.confirm}
        cancelLabel={t.keep}
        pending={pending}
        onConfirm={async () => {
          const done = await run({ refund });
          if (!done?.ok) return false;
          toast({ title: t.done[done.data.status], tone: 'success' });
          return true;
        }}
      >
        <CheckRow
          label={t.refund}
          hint={t.refundHint}
          checked={refund}
          onChange={(event) => setRefund(event.target.checked)}
        />
        {result && !result.ok ? <Notice tone="error">{strings.errors[result.code]}</Notice> : null}
      </ConfirmDialog>
    </>
  );
}

export { CancelPro };
