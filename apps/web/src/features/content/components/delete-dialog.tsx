'use client';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Notice } from '@/ui/notice';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/ui/dialog';

// A destructive action asks once, names the thing, and can be cancelled (docs/DESIGN.md).

interface DeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  body: string;
  /** What else goes with it, such as the other units a lesson is shown in (adr 0108). */
  note?: string;
  confirmLabel: string;
  onConfirm: () => Promise<boolean>;
  pending?: boolean;
}

function DeleteDialog({
  open,
  onOpenChange,
  title,
  body,
  note,
  confirmLabel,
  onConfirm,
  pending,
}: DeleteDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent role="alertdialog">
        <DialogHeader>
          <DialogTitle>{strings.content.dialogs.deleteTitle(title)}</DialogTitle>
          <DialogDescription>{body}</DialogDescription>
        </DialogHeader>
        {note ? <Notice>{note}</Notice> : null}
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              {strings.content.forms.cancel}
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant="danger"
            loading={pending}
            onClick={async () => {
              if (await onConfirm()) onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { DeleteDialog };
