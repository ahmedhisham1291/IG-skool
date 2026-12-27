import * as React from 'react';
import { CircleExclamationPoint, WifiOff } from 'lucide-react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Arc } from './arc';
import { Button } from './button';
import { ErrorCode } from './error-notice';

// Empty and error states (docs/DESIGN.md, "States"): one sentence and one action; for an error,
// what happened, what to do, and Retry. No dead ends.

interface StateProps {
  title: string;
  body: string;
  /** The code of an error, for support (docs/ERROR_CODES.md). */
  code?: string | undefined;
  /** The one next step, usually a Button. */
  action?: React.ReactNode;
  className?: string;
}

function StateFrame({
  mark,
  title,
  body,
  code,
  action,
  className,
}: StateProps & { mark: React.ReactNode }) {
  return (
    <section
      className={cn(
        'flex flex-col items-start gap-6 rounded-card border border-line bg-surface p-8 sm:p-10',
        className,
      )}
    >
      {mark}
      <div className="flex max-w-[480px] flex-col gap-2">
        <h2 className="text-ink type-heading">{title}</h2>
        <p className="text-text-muted type-body-lg">{body}</p>
        {code ? <ErrorCode code={code} /> : null}
      </div>
      {action}
    </section>
  );
}

/** Nothing here yet. The open arc says "not started" without an illustration. */
function EmptyState(props: Omit<StateProps, 'code'>) {
  return <StateFrame mark={<Arc value={0} size={48} decorative />} {...props} />;
}

interface ErrorStateProps extends Omit<StateProps, 'action'> {
  onRetry?: () => void;
  /** No connection is its own state. */
  offline?: boolean;
  retryLabel?: string;
}

function ErrorState({ onRetry, offline = false, retryLabel, ...props }: ErrorStateProps) {
  const Icon = offline ? WifiOff : CircleExclamationPoint;
  return (
    <StateFrame
      mark={
        <span className="flex size-12 items-center justify-center rounded-full bg-danger-soft">
          <Icon className="size-6 text-danger" strokeWidth={1.5} aria-hidden />
        </span>
      }
      action={
        onRetry ? (
          <Button variant="secondary" onClick={onRetry}>
            {retryLabel ?? strings.ui.states.retry}
          </Button>
        ) : null
      }
      {...props}
    />
  );
}

export { EmptyState, ErrorState };
