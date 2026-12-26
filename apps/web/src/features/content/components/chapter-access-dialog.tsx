'use client';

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
} from '@/ui/dialog';

const t = strings.content.access;

interface ChapterAccessDialogProps {
  onClose: () => void;
  /** The chapter as the page names it, with its book. */
  chapter: string;
  free: boolean;
  lessons: number;
  /** How many of them are not in the asked state yet. */
  changes: number;
  onConfirm: () => Promise<boolean>;
  pending: boolean;
}

/** Making a whole chapter Free or Pro asks once, with the chapter's name and the count. */
function ChapterAccessDialog(props: ChapterAccessDialogProps) {
  const { onClose, chapter, free, lessons, changes, onConfirm, pending } = props;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.chapterTitle(free, chapter)}</DialogTitle>
          <DialogDescription>{t.chapterBody(free, lessons, changes)}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              {strings.content.forms.cancel}
            </Button>
          </DialogClose>
          <Button
            type="button"
            loading={pending}
            onClick={async () => {
              if (await onConfirm()) onClose();
            }}
          >
            {t.chapterConfirm(free, lessons)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { ChapterAccessDialog };
