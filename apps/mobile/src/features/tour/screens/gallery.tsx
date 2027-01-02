// The tours in the development gallery, over the real pages with mock data.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { familyGallery } from '@/features/family';
import { learnGallery } from '@/features/learn';
import type { GalleryEntry, TourTargetId } from '@/ui';
import { TourLayer } from '../components/TourLayer';
import { TOURS, stepsHere, type TourId } from '../model/tours';

const pages = [...learnGallery, ...familyGallery];

/** The tour over a page of the gallery, beginning at the step of `at`. */
function OnPage({ page, tour, at }: { page: string; tour: TourId; at?: TourTargetId }) {
  const found = TOURS.find((t) => t.id === tour)!;
  // The tabs are not on a gallery page.
  const [steps] = useState(() =>
    stepsHere(
      found,
      new Set(found.steps.flatMap((s) => (s.target?.startsWith('tab.') ? [] : (s.target ?? [])))),
    ),
  );
  const [open, setOpen] = useState(true);
  return (
    <View style={styles.flex}>
      {pages.find((entry) => entry.id === page)?.render()}
      {open ? (
        <TourLayer
          steps={steps}
          start={Math.max(
            0,
            steps.findIndex((s) => s.target === at),
          )}
          onEnd={() => setOpen(false)}
        />
      ) : null}
    </View>
  );
}

const entry = (
  id: string,
  title: string,
  page: string,
  tour: TourId,
  at?: TourTargetId,
): GalleryEntry => ({
  id: `tour-${id}`,
  group: 'Tour',
  title,
  render: () => <OnPage page={page} tour={tour} at={at} />,
});

export const tourGallery: GalleryEntry[] = [
  entry('kid-welcome', 'Kid, the first step', 'learn-home', 'kidHome'),
  entry('kid-continue', 'Kid, the next lesson', 'learn-home', 'kidHome', 'learn.continue'),
  entry('kid-books', 'Kid, the books', 'learn-home', 'kidHome', 'learn.books'),
  entry('kid-lesson', 'Kid, the parts of a lesson', 'lesson-notes', 'kidLesson', 'lesson.parts'),
  entry('parent-kid', 'Parent, a child', 'parent-home', 'parentHome', 'family.kid'),
  entry('parent-add', 'Parent, no children yet', 'parent-home-empty', 'parentHome', 'family.add'),
  entry('parent-code', 'Parent, the code for a child', 'parent-kid-weak', 'parentKid', 'kid.code'),
  entry('parent-weak', 'Parent, what needs practice', 'parent-kid-weak', 'parentKid', 'kid.weak'),
];

const styles = StyleSheet.create({ flex: { flex: 1 } });
