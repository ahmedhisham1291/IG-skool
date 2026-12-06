import { CircleAlert, WifiOff } from 'lucide-react-native';
import { strings } from '../../strings';
import { StateMessage } from './EmptyState';

export interface ErrorStateProps {
  /** What happened and what to do, from strings.ts. Never a raw code. */
  message?: string;
  /** No connection is its own state. */
  offline?: boolean;
  onRetry: () => void;
  retrying?: boolean;
}

/** Something failed: what happened, what to do, and Retry. */
export function ErrorState({ message, offline = false, onRetry, retrying }: ErrorStateProps) {
  const words = strings.kit.errorState;
  return (
    <StateMessage
      icon={offline ? WifiOff : CircleAlert}
      tone={offline ? 'textMuted' : 'danger'}
      title={offline ? words.offlineTitle : words.title}
      body={message ?? (offline ? strings.errors.network : words.body)}
      actionLabel={words.retry}
      onAction={onRetry}
      loading={retrying}
    />
  );
}
