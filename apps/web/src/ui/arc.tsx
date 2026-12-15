import { wholePercent } from '@ig-skool/shared';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';

// The signature (docs/DESIGN.md, "The signature: the arc"): a thin arc drawn the way a compass
// draws, a 3-point stroke on a 1-point track, starting at 12 o'clock, with a dot at its end.

export type ArcTone = 'brass' | 'sky' | 'danger';

const TONE_STROKE: Record<ArcTone, string> = {
  brass: 'stroke-brass',
  sky: 'stroke-sky',
  danger: 'stroke-danger',
};
const TONE_FILL: Record<ArcTone, string> = {
  brass: 'fill-brass',
  sky: 'fill-sky',
  danger: 'fill-danger',
};

/** Clamp to 0..1; anything that is not a number counts as 0. */
export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/** The point at the end of an arc of `progress` on a circle centred at (c, c). */
export function arcEnd(progress: number, radius: number, centre: number) {
  const angle = clampProgress(progress) * 2 * Math.PI;
  return { x: centre + radius * Math.sin(angle), y: centre - radius * Math.cos(angle) };
}

interface ArcProps {
  /** 0 to 1. */
  value: number;
  size?: number;
  tone?: ArcTone;
  /** On an ink surface the track turns to a faint white line. */
  onInk?: boolean;
  /** Read by screen readers; defaults to "42% complete". */
  label?: string;
  /** Hide from screen readers when the arc only decorates (an empty state, a logo next to its name). */
  decorative?: boolean;
  /** Content in the middle, such as a grade in the Numeral style. */
  children?: React.ReactNode;
  className?: string;
}

function Arc({
  value,
  size = 48,
  tone = 'brass',
  onInk = false,
  label,
  decorative = false,
  children,
  className,
}: ArcProps) {
  const progress = clampProgress(value);
  const stroke = 3;
  const dot = size >= 40 ? 3.5 : 2.5;
  const radius = (size - Math.max(stroke, dot * 2)) / 2 - 1;
  const centre = size / 2;
  const circumference = 2 * Math.PI * radius;
  const end = arcEnd(progress, radius, centre);
  const percent = wholePercent(progress * 100);

  return (
    <div
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : (label ?? strings.ui.arc.progress(percent))}
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="block">
        <circle
          cx={centre}
          cy={centre}
          r={radius}
          fill="none"
          strokeWidth={1}
          className={onInk ? 'stroke-on-ink-line' : 'stroke-line'}
        />
        {progress > 0 ? (
          <circle
            cx={centre}
            cy={centre}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            transform={`rotate(-90 ${centre} ${centre})`}
            className={cn(
              TONE_STROKE[tone],
              'transition-[stroke-dashoffset] duration-[600ms] ease-(--ease-out)',
            )}
          />
        ) : null}
        <circle cx={end.x} cy={end.y} r={dot} className={TONE_FILL[tone]} />
      </svg>
      {children ? (
        <span className="absolute inset-0 flex items-center justify-center">{children}</span>
      ) : null}
    </div>
  );
}

export { Arc };
