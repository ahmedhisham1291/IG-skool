import { displayCode } from '@ig-skool/shared';
import { CircleAlert, WifiOff } from 'lucide-react-native';
import { strings } from '../../strings';
import { StateMessage } from './EmptyState';
import { ErrorDetails, wordsOf, type ErrorWords } from './ErrorDetails';

export interface ErrorStateProps {
  /** What happened and what to do, from strings.ts, with the code for support. */
  message?: ErrorWords;
  /** No connection is its own state. */
  offline?: boolean;
  onRetry: () => void;
  retrying?: boolean;
}

/** Something failed: what happened, what to do, and Retry. */
export function ErrorState({ message, offline = false, onRetry, retrying }: ErrorStateProps) {
  const words = strings.kit.errorState;
  const noConnection = { message: strings.errors.network, code: displayCode('network') };
  const shown = message ?? (offline ? noConnection : words.body);
  return (
    <StateMessage
      icon={offline ? WifiOff : CircleAlert}
      tone={offline ? 'textMuted' : 'danger'}
      title={offline ? words.offlineTitle : words.title}
      body={wordsOf(shown)}
      details={<ErrorDetails error={shown} tone="textMuted" />}
      actionLabel={words.retry}
      onAction={onRetry}
      loading={retrying}
    />
  );
}
