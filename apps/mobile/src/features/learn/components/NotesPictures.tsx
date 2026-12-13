// Notes with pictures: text through MathView, pictures of the lesson's own storage through
// signed links from image-url (renewed before they expire, and again when one fails to load).
// Only `![description](lesson-image:<name>)` lines become pictures (packages/shared, splitNotes);
// anything else, an outside address included, stays text.
import type { ImageUrlResponse, NoteSegment } from '@ig-skool/shared';
import { StyleSheet, View } from 'react-native';
import { useImageLinks, type ImageLinks } from '@/features/images';
import { MathView, RemoteImage, space } from '@/ui';

const noop = () => undefined;

/** Links that are already at hand and never renewed (the gallery). */
export function fixedLinks(given: ImageUrlResponse): ImageLinks {
  const byRef = new Map(given.images.map((i) => [i.ref, i.url]));
  return { url: (ref) => byRef.get(ref) ?? null, refresh: noop, loading: false, failed: false };
}

/** Notes with pictures whose links come from image-url. */
export function LiveNotesPictures({
  lessonId,
  segments,
}: {
  lessonId: string;
  segments: NoteSegment[];
}) {
  const links = useImageLinks({ kind: 'lesson', lesson_id: lessonId });
  return <NotesPictures segments={segments} links={links} />;
}

export function NotesPictures({ segments, links }: { segments: NoteSegment[]; links: ImageLinks }) {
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
