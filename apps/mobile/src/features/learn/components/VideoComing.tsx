// In place of a one-topic lesson's own video while it is being made (docs/adr/0112), or of the
// whole lesson while it is coming soon (docs/adr/0117): says so honestly and leads to the recap
// item that covers the lesson, when there is one.
import { Clapperboard } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Icon, Text, space } from '@/ui';
import { VideoFrame } from './VideoFrame';

export function VideoComing({
  recap,
  onOpenRecap,
  soon = false,
}: {
  recap: { id: string; title: string } | null;
  onOpenRecap: (recapId: string) => void;
  /** The whole lesson is coming soon, not only its video (docs/adr/0117). */
  soon?: boolean;
}) {
  const words = strings.learn.videoComing;
  const soonWords = strings.learn.comingSoon;
  const body = soon ? (recap ? soonWords.bodyRecap : null) : recap ? words.body : words.bodyNoRecap;
  return (
    <VideoFrame testID="video-coming">
      <View style={styles.center} accessibilityLiveRegion="polite">
        <Icon icon={Clapperboard} tone="onInkMuted" />
        <Text variant="heading" tone="onInk" align="center">
          {soon ? soonWords.title : words.title}
        </Text>
        {body ? (
          <Text variant="body" tone="onInkMuted" align="center">
            {body}
          </Text>
        ) : null}
        {recap ? (
          <Button
            label={words.watchRecap}
            variant="secondary"
            onInk
            onPress={() => onOpenRecap(recap.id)}
            accessibilityLabel={`${words.watchRecap}: ${recap.title}`}
          />
        ) : null}
      </View>
    </VideoFrame>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(2),
    padding: space(6),
  },
});
