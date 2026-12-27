'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/ui/dialog';
import { Arc } from '@/ui/arc';
import { ROUTES } from '@/lib/access/routes';
import { useIdleSignOut } from '../hooks/use-idle-sign-out';
import { useLeaveWhenIdle } from '../hooks/use-leave-when-idle';
import { formatCountdown } from '../model/idle-timer';

interface IdleGuardProps {
  timeoutMs: number;
  warningMs: number;
  pingMs: number;
  keepAlive: () => Promise<void>;
  signOut: (reason?: unknown) => Promise<void>;
}

/** Warns two minutes before the idle limit; at the limit hides the page and signs out. */
function IdleGuard({ timeoutMs, warningMs, pingMs, keepAlive, signOut }: IdleGuardProps) {
  const ping = React.useCallback(() => {
    keepAlive().catch(() => undefined);
  }, [keepAlive]);
  const leave = React.useCallback(() => signOut('idle'), [signOut]);
  const { phase, remainingMs, stay } = useIdleSignOut({
    timeoutMs,
    warningMs,
    pingMs,
    onPing: ping,
  });
  const expired = phase === 'expired';
  useLeaveWhenIdle(expired, leave);
  if (expired) return createPortal(<IdleCover />, document.body);
  return (
    <IdleWarning
      open={phase === 'warning'}
      remainingMs={remainingMs}
      warningMs={warningMs}
      onStay={stay}
      onSignOut={() => void leave()}
    />
  );
}

/**
 * All that is left of the page at the limit: globals.css hides everything else in the body. The
 * link is a full page load, a way on that does not need this page's sign-out to go through.
 */
function IdleCover() {
  const t = strings.idle;
  return (
    <div
      data-idle-cover
      role="alertdialog"
      aria-modal
      aria-labelledby="idle-cover-title"
      aria-describedby="idle-cover-body"
      className="pointer-events-auto fixed inset-0 z-[70] flex flex-col items-center justify-center bg-paper p-6"
    >
      <div className="flex w-full max-w-[400px] flex-col items-start gap-3">
        <h1 id="idle-cover-title" className="text-ink type-title">
          {t.expiredTitle}
        </h1>
        <p id="idle-cover-body" className="text-text-muted type-body-lg">
          {t.expiredBody}
        </p>
        <Button asChild size="lg" className="mt-5">
          <a href={`${ROUTES.signIn}?reason=idle`}>{t.toSignIn}</a>
        </Button>
      </div>
    </div>
  );
}

/** The dialog itself, separate so the gallery can show it. */
function IdleWarning({
  open,
  remainingMs,
  warningMs,
  onStay,
  onSignOut,
}: {
  open: boolean;
  remainingMs: number;
  warningMs: number;
  onStay?: () => void;
  onSignOut?: () => void;
}) {
  const t = strings.idle;
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onStay?.())}>
      <DialogContent hideClose>
        <div className="mb-6">
          <Arc
            value={remainingMs / warningMs}
            size={56}
            tone={remainingMs <= 60_000 ? 'danger' : 'sky'}
            decorative
          >
            <span className="font-display text-sm font-medium text-ink tabular-nums">
              {formatCountdown(remainingMs)}
            </span>
          </Arc>
        </div>
        <DialogHeader className="pr-0">
          <DialogTitle>{t.title}</DialogTitle>
          <DialogDescription>{t.body(formatCountdown(remainingMs))}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" onClick={onSignOut}>
            {t.signOut}
          </Button>
          <Button onClick={onStay} autoFocus>
            {t.stay}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { IdleCover, IdleGuard, IdleWarning };
