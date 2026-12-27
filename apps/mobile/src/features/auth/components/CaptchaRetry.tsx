import type { ShownError } from '@ig-skool/shared';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Notice, space } from '@/ui';

/** In place of the robot check when it did not load, after the tries of its own (useCaptcha). */
export function CaptchaRetry({ error, onRetry }: { error: ShownError; onRetry: () => void }) {
  const words = strings.auth.captcha;
  return (
    <View style={styles.box}>
      <Notice tone="danger" message={error} />
      <Button label={words.retry} variant="secondary" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({ box: { gap: space(3) } });
