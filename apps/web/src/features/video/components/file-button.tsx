'use client';

import * as React from 'react';

import { Button, type ButtonProps } from '@/ui/button';

/** A button that opens the file picker; the input itself stays hidden but labelled. */
function FileButton({
  accept,
  inputLabel,
  onFile,
  children,
  ...buttonProps
}: Omit<ButtonProps, 'onClick' | 'type'> & {
  accept: string;
  inputLabel: string;
  onFile: (file: File) => void;
}) {
  const input = React.useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={accept}
        aria-label={inputLabel}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
      <Button type="button" onClick={() => input.current?.click()} {...buttonProps}>
        {children}
      </Button>
    </>
  );
}

export { FileButton };
