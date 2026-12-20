// The chapter lab (docs/adr/0112): every lesson lab of one chapter, in lesson order, on one
// screen. It holds nothing of its own: it lists the lessons' labs, so it follows as labs are added.
// A lab the app does not carry is left out, as on the lesson screen.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FlaskConical } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { idParam } from '@/lib/routeParams';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  EmptyState,
  ErrorState,
  Screen,
  SkeletonGroup,
  SkeletonRow,
  Slot,
  Text,
  slotShows,
  space,
} from '@/ui';
import { chapterLabs } from '../components/ChapterList';
import { useOutline } from '../hooks/useLearn';
import { findSection, type OutlineSection } from '../model/outline';
import { learnRoutes } from '../model/routes';

export interface ChapterLabViewProps {
  state: ViewState<OutlineSection | null>;
  onBack: () => void;
  onRetry: () => void;
  /** Whether the app carries a lab; the gallery fixes it. */
  carries?: (slug: string) => boolean;
}

export function ChapterLabView({
  state,
  onBack,
  onRetry,
  carries = (slug) => slotShows('lessonLab', { slug }),
}: ChapterLabViewProps) {
  const words = strings.learn;
  const section = state.status === 'ready' ? state.data : null;
  const labs = section ? chapterLabs(section).filter((l) => l.labSlug && carries(l.labSlug)) : [];
  return (
    <Screen
      onBack={onBack}
      title={words.chapterLab.title}
      subtitle={section ? words.chapter(section.number, section.title) : undefined}
      testID="chapter-lab-screen"
    >
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <SkeletonRow />
          <SkeletonRow last />
        </SkeletonGroup>
      ) : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.offline ? undefined : state.message}
          offline={state.offline}
          onRetry={onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {state.status === 'ready' && labs.length === 0 ? (
        <EmptyState
          icon={FlaskConical}
          title={words.chapterLab.empty.title}
          body={words.chapterLab.empty.body}
        />
      ) : null}
      {labs.length > 0 ? (
        <Text variant="body" tone="textMuted">
          {words.chapterLab.body}
        </Text>
      ) : null}
      {labs.map((lesson) => (
        <View key={lesson.id} style={styles.lab}>
          <Text variant="heading">{lesson.title}</Text>
          <Slot name="lessonLab" slug={lesson.labSlug ?? ''} />
        </View>
      ))}
    </Screen>
  );
}

export function ChapterLabScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const sectionId = idParam(params.id) ?? '';
  const outline = useOutline();
  const base = toViewState(outline);
  const state: ViewState<OutlineSection | null> =
    base.status === 'ready' ? { status: 'ready', data: findSection(base.data, sectionId) } : base;
  return (
    <ChapterLabView
      state={state}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(learnRoutes.home))}
      onRetry={() => void outline.refetch()}
    />
  );
}

const styles = StyleSheet.create({ lab: { gap: space(2) } });
