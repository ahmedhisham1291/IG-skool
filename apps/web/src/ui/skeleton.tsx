import * as React from 'react';

import { cn } from '@/lib/utils';

// Loading placeholders in the shape of the content (docs/DESIGN.md, "States"). They do not
// pulse: nothing on screen moves by itself.

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn('rounded-[10px] bg-fill', className)}
      {...props}
    />
  );
}

export { Skeleton };
