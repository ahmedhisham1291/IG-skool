'use client';

import * as React from 'react';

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
import { useIdleSignOut } from '../hooks/use-idle-sign-out';
import { formatCountdown } from '../model/idle-timer';

interface IdleGuardProps {
  timeoutMs: number;
  warningMs: number;
  pingMs: number;
  keepAlive: () => Promise<void>;
  signOut: (reason?: unknown) => Promise<void>;
}

/** Warns two minutes before the idle limit and signs out when it is reached. */
function IdleGuard({ timeoutMs, warningMs, pingMs, keepAlive, signOut }: IdleGuardProps) {
  const ping = React.useCallback(() => {
    keepAlive().catch(() => undefined);
  }, [keepAlive]);
  const expire = React.useCallback(() => {
    void signOut('idle');
  }, [signOut]);
  const { phase, remainingMs, stay } = useIdleSignOut({
    timeoutMs,
    warningMs,
    pingMs,
    onPing: ping,
    onExpire: expire,
  });
  return (
    <IdleWarning
      open={phase === 'warning'}
      remainingMs={remainingMs}
      warningMs={warningMs}
      onStay={stay}
      onSignOut={expire}
    />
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

export { IdleGuard, IdleWarning };
