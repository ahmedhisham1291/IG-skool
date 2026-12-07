'use client';

import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/ui/dialog';

/** A destructive action that asks once, names the thing, and can be cancelled. */
function DeleteDialog({
  trigger,
  title,
  body,
  confirm,
  pending,
  onConfirm,
}: {
  trigger: string;
  title: string;
  body: string;
  confirm: string;
  pending: boolean;
  onConfirm: () => void;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="secondary">
          {trigger}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{body}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              {strings.questions.form.cancel}
            </Button>
          </DialogClose>
          <Button type="button" variant="danger" loading={pending} onClick={onConfirm}>
            {confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { DeleteDialog };
