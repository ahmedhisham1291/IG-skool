// Notes with pictures: text through MathView, pictures of the lesson's own storage through
// signed links from image-url (renewed before they expire, and again when one fails to load).
// Only `![description](lesson-image:<name>)` lines become pictures (packages/shared, splitNotes);
// anything else, an outside address included, stays text.
import type { ImageUrlResponse, NoteSegment } from '@ig-skool/shared';
import { StyleSheet, View } from 'react-native';
import { useImageLinks } from '@/lib/images';
import { MathView, RemoteImage, space } from '@/ui';

export function NotesPictures({
  lessonId,
  segments,
  initial,
}: {
  lessonId: string;
  segments: NoteSegment[];
  /** Links already at hand (the gallery). */
  initial?: ImageUrlResponse;
}) {
  const links = useImageLinks({ kind: 'lesson', lesson_id: lessonId }, initial);
  return (
    <View style={styles.wrap} testID="lesson-notes">
      {segments.map((s, i) =>
        s.t === 'text' ? (
          <MathView key={i} content={s.v} />
        ) : (
          <RemoteImage
            key={i}
            uri={links.url(s.name)}
            failed={links.failed && !links.loading}
            description={s.alt}
            onRefresh={links.refresh}
            testID="lesson-notes-picture"
          />
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { gap: space(6) } });
