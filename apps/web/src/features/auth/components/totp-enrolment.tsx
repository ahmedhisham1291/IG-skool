'use client';

import { Check, Copy } from 'lucide-react';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Skeleton } from '@/ui/skeleton';
import type { TotpEnrolment as Enrolment } from '../model/enrolment';

// The QR code to scan, and the key to type in by hand for those who cannot scan.

function TotpEnrolment({ enrolment }: { enrolment: Enrolment | null }) {
  const t = strings.auth.setup;
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    if (!enrolment) return;
    try {
      await navigator.clipboard.writeText(enrolment.secret.replace(/\s/g, ''));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-5 rounded-card border border-line bg-surface p-5 sm:flex-row sm:items-center">
      <div className="flex size-44 shrink-0 items-center justify-center rounded-control border border-line bg-surface p-2">
        {enrolment ? (
          // A data URL of the SVG made by two-step-app; next/image adds nothing here.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={enrolment.qrCode} alt={t.qrAlt} width={160} height={160} className="size-40" />
        ) : (
          <Skeleton className="size-40" />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <span className="text-text-muted type-label">{t.secretLabel}</span>
        {enrolment ? (
          <code className="font-mono text-ink type-body break-all tabular-nums select-all">
            {enrolment.secret}
          </code>
        ) : (
          <Skeleton className="h-10 w-full" />
        )}
        <Button
          type="button"
          variant="tertiary"
          onClick={copy}
          disabled={!enrolment}
          className="justify-start"
          aria-live="polite"
        >
          {copied ? (
            <Check className="size-4" strokeWidth={1.5} aria-hidden />
          ) : (
            <Copy className="size-4" strokeWidth={1.5} aria-hidden />
          )}
          {copied ? t.copied : t.copy}
        </Button>
      </div>
    </div>
  );
}

export { TotpEnrolment };
