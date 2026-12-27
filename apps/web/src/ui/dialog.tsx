'use client';

import * as React from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';

// A floating layer (docs/DESIGN.md): the one elevation, no blur. A destructive dialog asks once,
// names the thing, and can be cancelled: put the thing's name in the title. A dialog taller than the
// screen scrolls inside its card, and the close button stays in its corner.

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

function DialogContent({
  className,
  children,
  hideClose = false,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { hideClose?: boolean }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn(
          'fixed inset-0 z-50 bg-ink/40',
          'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
          'duration-(--duration-screen)',
        )}
      />
      <DialogPrimitive.Content
        className={cn(
          'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-48px)] w-[calc(100%-48px)] max-w-[480px] -translate-x-1/2 -translate-y-1/2',
          'flex-col overflow-hidden rounded-card border border-line bg-surface shadow-float outline-none',
          'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98]',
          'data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
          'duration-(--duration-screen) ease-(--ease-out)',
          className,
        )}
        {...props}
      >
        <div className="min-h-0 overflow-y-auto overscroll-contain p-6 sm:p-8">{children}</div>
        {hideClose ? null : (
          <DialogPrimitive.Close
            aria-label={strings.ui.dialog.close}
            className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-[10px] bg-surface text-text-muted transition-colors hover:bg-fill hover:text-ink"
          >
            <X className="size-5" strokeWidth={1.5} aria-hidden />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('flex flex-col gap-2 pr-10', className)} {...props} />;
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn('text-ink type-heading', className)} {...props} />;
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn('text-text-muted type-body', className)}
      {...props}
    />
  );
}

/** Actions, right aligned: the secondary first, the primary last. Stacks on narrow screens. */
function DialogFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end', className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
};
