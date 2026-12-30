// A private picture behind a short-lived signed link: a still skeleton while there is no link,
// the picture in a hairline frame at its own proportions, and a one-line failure with a retry.
// A failed load asks the owner for one fresh link (it may simply have expired); until a load
// succeeds it asks no more, so a picture that downloads but cannot be decoded shows its retry
// instead of asking for new links in a loop. The person may always press Retry.
import { ImageOff } from '@/ui/icons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { strings } from '../../strings';
import { colors, layout, radius, space } from '../theme';
import { Icon } from './Icon';
import { Skeleton } from './Skeleton';
import { Text } from './Text';

const words = strings.kit.picture;
const PLACEHOLDER_HEIGHT = 180;

export interface RemoteImageProps {
  /** The signed link; null while it is being asked for. */
  uri: string | null;
  /** What the picture shows, for screen readers. */
  description: string;
  /** True when no link could be had. */
  failed?: boolean;
  /** Asks for a fresh link. */
  onRefresh: () => void;
  testID?: string;
}

export function RemoteImage({ uri, description, failed, onRefresh, testID }: RemoteImageProps) {
  const [ratio, setRatio] = useState<number | null>(null);
  const [brokenUri, setBrokenUri] = useState<string | null>(null);
  /** Whether a fresh link was asked for by itself since the last load that worked. */
  const [askedAgain, setAskedAgain] = useState(false);
  const broken = failed || (uri !== null && brokenUri === uri);
  const fitTo = (width: number, height: number) => {
    if (width > 0 && height > 0) setRatio(width / height);
  };

  if (broken) {
    return (
      <Pressable
        testID={testID}
        onPress={onRefresh}
        accessibilityRole="button"
        accessibilityLabel={words.retry}
        style={styles.failed}
      >
        <Icon icon={ImageOff} tone="textMuted" size={20} />
        <Text variant="body" tone="textMuted" style={styles.flex}>
          {words.failed}
        </Text>
      </Pressable>
    );
  }
  if (!uri) {
    return (
      <View testID={testID} accessibilityLabel={strings.kit.loading}>
        <Skeleton height={PLACEHOLDER_HEIGHT} radius={radius.control} />
      </View>
    );
  }
  return (
    <View testID={testID} style={styles.frame}>
      <Image
        source={{ uri, cache: 'reload' }}
        accessible
        accessibilityRole="image"
        accessibilityLabel={words.label(description)}
        resizeMode="contain"
        style={[styles.image, ratio ? { aspectRatio: ratio } : { height: PLACEHOLDER_HEIGHT }]}
        onLoad={(e) => {
          setAskedAgain(false);
          // The web build has no source size on the event: ask for it instead.
          const size = e.nativeEvent?.source;
          if (size) fitTo(size.width, size.height);
          else Image.getSize(uri, fitTo, () => undefined);
        }}
        onError={() => {
          setBrokenUri(uri);
          if (askedAgain) return;
          setAskedAgain(true);
          onRefresh();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderWidth: layout.hairline,
    borderColor: colors.line,
    borderRadius: radius.control,
    backgroundColor: colors.light,
    overflow: 'hidden',
  },
  image: { width: '100%' },
  failed: {
    backgroundColor: colors.surface,
    minHeight: layout.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    paddingHorizontal: space(4),
    paddingVertical: space(3),
    borderWidth: layout.hairline,
    borderColor: colors.line,
    borderRadius: radius.control,
  },
  flex: { flex: 1 },
});
