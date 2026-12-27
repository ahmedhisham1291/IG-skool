import type { ShownError } from '@ig-skool/shared';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Notice } from './notice';

/** The small line under an error that a person can read out to support (docs/ERROR_CODES.md). */
function ErrorCode({ code, className }: { code: string; className?: string }) {
  return (
    <p className={cn('text-ink type-caption tabular-nums', className)}>
      {strings.errorNotes.code(code)}
    </p>
  );
}

/** A failed try: what happened and what to do, where to write when it is our fault, the code. */
function ErrorNotice({ error, className }: { error: ShownError; className?: string }) {
  return (
    <Notice tone="error" className={className}>
      <p>{error.message}</p>
      {error.help ? <p className="mt-2 whitespace-pre-line">{error.help}</p> : null}
      <ErrorCode code={error.code} className="mt-2" />
    </Notice>
  );
}

export { ErrorCode, ErrorNotice };
