import * as React from 'react';
import { CircleCheck, CircleExclamationPoint, Info } from 'lucide-react';

import { cn } from '@/lib/utils';

// A short message inside a page or form: what happened and what to do. Tinted, with a hairline.

export type NoticeTone = 'info' | 'success' | 'error';

const TONES: Record<NoticeTone, { icon: typeof Info; box: string; icon_: string }> = {
  info: { icon: Info, box: 'border-line bg-surface', icon_: 'text-sky-deep' },
  success: { icon: CircleCheck, box: 'border-success/25 bg-success-soft', icon_: 'text-success' },
  error: {
    icon: CircleExclamationPoint,
    box: 'border-danger/25 bg-danger-soft',
    icon_: 'text-danger',
  },
};

function Notice({
  tone = 'info',
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & { tone?: NoticeTone }) {
  const { icon: Icon, box, icon_ } = TONES[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-control border px-4 py-3 text-ink type-body',
        box,
        className,
      )}
      {...props}
    >
      <Icon className={cn('mt-0.5 size-5 shrink-0', icon_)} strokeWidth={1.5} aria-hidden />
      <div>{children}</div>
    </div>
  );
}

export { Notice };
