import * as React from 'react';
import { Slot } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';

// docs/DESIGN.md: one primary action per screen (ink with a white label, or white with an ink
// label on ink surfaces); secondary actions are outlined; third-level actions are text in sky-deep.
const buttonVariants = cva(
  [
    'relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control type-button',
    'transition-[background-color,border-color,color,box-shadow] duration-(--duration-press) ease-(--ease-out)',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep',
    'disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-progress',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ],
  {
    variants: {
      variant: {
        primary: 'bg-ink text-on-ink hover:bg-ink-deep active:bg-ink-deep',
        secondary: 'border border-line bg-surface text-ink hover:border-ink/40 hover:bg-paper',
        tertiary: 'px-0 text-sky-deep underline-offset-4 hover:underline',
        danger: 'bg-danger text-on-ink hover:bg-danger/90',
        onInk: 'bg-on-ink text-ink hover:bg-paper',
        ghostOnInk: 'text-on-ink-muted hover:bg-on-ink-fill hover:text-on-ink',
        ghost: 'text-ink hover:bg-fill',
      },
      size: {
        md: 'h-11 px-5',
        lg: 'h-13 px-6',
        icon: 'size-11',
      },
      block: {
        true: 'w-full',
        false: '',
      },
    },
    compoundVariants: [{ variant: 'tertiary', className: 'h-auto min-h-11 px-0' }],
    defaultVariants: { variant: 'primary', size: 'md', block: false },
  },
);

type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Shows a spinner in place of the icon and keeps the label; the only place a spinner appears. */
    loading?: boolean;
  };

function Button({
  className,
  variant,
  size,
  block,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, block, className }));
  if (asChild) {
    return (
      <Slot.Root data-slot="button" className={classes} {...props}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <button
      data-slot="button"
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <>
          <LoaderCircle className="animate-spin" strokeWidth={1.5} aria-hidden />
          <span className="sr-only">{strings.ui.working}</span>
        </>
      ) : null}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
export type { ButtonProps };
