// The Learn tab and a lesson as the store pictures show them (apps/mobile/scripts/screenshots.mjs,
// --store). The picture is a frame of the lesson's own video, drawn from its video-rich/ page.
import { Image, StyleSheet } from 'react-native';
import { formatClock } from '@/lib/format';
import { bookKey, chapterKey } from '@/lib/openParts';
import { strings } from '@/strings';
import { Slot, type GalleryEntry } from '@/ui';
import { PlayerToolbar } from '../components/PlayerToolbar';
import { VideoFrame } from '../components/VideoFrame';
import { Watermark } from '../components/Watermark';
import { STORE_LESSON_CHAPTER, storeLesson, storeOutline } from '../model/storeSamples';
import { sampleId } from '../model/samples';
import { LearnView } from './LearnScreen';
import { LessonView } from './LessonScreen';
import videoFrame from '../../../../assets/gallery/frequency-diagrams-frame.jpg';

const noop = () => undefined;
const group = 'Store pictures';

function Playing() {
  return (
    <>
      <VideoFrame>
        <Image source={videoFrame} style={styles.picture} accessibilityIgnoresInvertColors />
        <Watermark text="omar.k" corner="topLeft" moving={false} />
      </VideoFrame>
      <PlayerToolbar
        speed="1×"
        onSpeed={noop}
        captions={strings.learn.video.captionsOff}
        captionsOn={false}
        onCaptions={noop}
        onFullScreen={noop}
        length={strings.learn.video.duration(formatClock(storeLesson.video?.durationS ?? 0))}
      />
    </>
  );
}

export const storeLearnGallery: GalleryEntry[] = [
  {
    id: 'store-learn',
    title: 'Store: Learn',
    group,
    render: () => (
      <LearnView
        title={strings.home.greeting('Omar', 19)}
        state={{ status: 'ready', data: storeOutline() }}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenSection={noop}
        onOpenChapterLab={noop}
        onOpenUnitTest={noop}
        openParts={{
          [bookKey(sampleId(1), 0)]: true,
          [chapterKey(STORE_LESSON_CHAPTER)]: true,
        }}
        onToggle={noop}
      />
    ),
  },
  {
    id: 'store-lesson',
    title: 'Store: lesson',
    group,
    render: () => (
      <LessonView
        state={{ status: 'ready', data: storeLesson }}
        stats={null}
        context="Interpreting and discussing results"
        video={<Playing />}
        tab="notes"
        onTab={noop}
        onBack={noop}
        onRetry={noop}
        onStartQuiz={noop}
        freshQuiz
        onOpenLesson={noop}
        lab={<Slot name="lessonLab" slug={storeLesson.labSlug ?? ''} sample="ready" />}
        files={<Slot name="lessonFiles" lessonId={storeLesson.id} sample="ready" />}
      />
    ),
  },
];

const styles = StyleSheet.create({ picture: { width: '100%', height: '100%' } });
