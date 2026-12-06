import { strings } from '@/strings';
import { Button } from '@/ui';

/** "Send a new code", or how long until it may be pressed. */
export function ResendButton({
  secondsLeft,
  onPress,
  loading,
  label = strings.auth.emailCode.resend,
}: {
  secondsLeft: number;
  onPress: () => void;
  loading?: boolean;
  label?: string;
}) {
  const waiting = secondsLeft > 0;
  return (
    <Button
      variant="text"
      label={waiting ? strings.auth.emailCode.resendIn(secondsLeft) : label}
      onPress={onPress}
      disabled={waiting}
      loading={loading}
    />
  );
}
