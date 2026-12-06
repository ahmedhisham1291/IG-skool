import { Redirect, useRouter } from 'expo-router';
import { View } from 'react-native';
import { gallery } from '@/gallery';
import { env } from '@/lib/env';
import { strings } from '@/strings';
import { Row, Screen, Text } from '@/ui';

/** Development only: every kit page and screen state, one row each. */
export default function GalleryIndex() {
  const router = useRouter();
  if (!env.gallery) return <Redirect href="/" />;
  const groups = [...new Set(gallery.map((entry) => entry.group))];
  return (
    <Screen title={strings.gallery.title} subtitle={strings.gallery.subtitle}>
      {groups.map((group) => {
        const entries = gallery.filter((entry) => entry.group === group);
        return (
          <View key={group}>
            <Text variant="heading">{group}</Text>
            {entries.map((entry, index) => (
              <Row
                key={entry.id}
                testID={`gallery-${entry.id}`}
                title={entry.title}
                subtitle={entry.id}
                last={index === entries.length - 1}
                onPress={() => router.push(`/dev/gallery/${entry.id}`)}
              />
            ))}
          </View>
        );
      })}
    </Screen>
  );
}
