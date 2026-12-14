// One kid, as their teacher sees them: grade and lessons done, then their lessons, every quiz and
// exam attempt (each opens its review), and the files sent to them.
import type { AttemptHistoryRow } from '@ig-skool/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BookOpen, ListChecks, SearchX } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFeature } from '@/lib/featureSwitches';
import { unitTestLine, useOutline, type Outline } from '@/features/learn';
import { AttemptRow, summarize, useAttemptHistory } from '@/features/progress';
import { formatPercent } from '@/lib/format';
import { idParam } from '@/lib/routeParams';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Button,
  EmptyState,
  ErrorState,
  Row,
  Screen,
  Segmented,
  Skeleton,
  SkeletonGroup,
  SkeletonRow,
  Text,
  radius,
  space,
  Slot,
  hasSlot,
  slotAction,
} from '@/ui';
import type { KidProfile } from '../api/teaching';
import { SummaryPanel } from '../components/SummaryPanel';
import { useKidProfile } from '../hooks/useTeaching';
import { kidLessonLine, type KidTab } from '../model/kid';
import { teachingRoutes } from '../model/routes';

const words = strings.teaching.kid;

export interface KidViewProps {
  /** Ready with null: not a kid this teacher teaches. */
  profile: ViewState<KidProfile | null>;
  outline: ViewState<Outline>;
  history: ViewState<AttemptHistoryRow[]>;
  hasMore: boolean;
  loadingMore: boolean;
  onMore: () => void;
  tab: KidTab;
  onTab: (tab: KidTab) => void;
  onOpenAttempt: (attemptId: string) => void;
  onBack: () => void;
  onRetry: () => void;
  files?: ReactNode;
  onAddFile?: () => void;
}

function Failed({ state, onRetry }: { state: ViewState<unknown>; onRetry: () => void }) {
  if (state.status !== 'error') return null;
  return (
    <ErrorState
      message={state.offline ? undefined : state.message}
      offline={state.offline}
      onRetry={onRetry}
      retrying={state.retrying}
    />
  );
}

function Lessons({ outline }: { outline: Outline }) {
  const sections = outline.subjects.flatMap((s) => s.sections).filter((s) => s.lessons.length > 0);
  if (sections.length === 0) return <EmptyState icon={BookOpen} {...words.noLessons} />;
  return (
    <View style={styles.sections}>
      {sections.map((section) => (
        <View key={section.id}>
          <View style={styles.sectionHead}>
            <Text variant="heading" style={styles.flex}>
              {section.title}
            </Text>
            <Text variant="body" tone="textMuted" tabular>
              {strings.teaching.summary.of(section.lessonsCompleted, section.lessonsTotal)}
            </Text>
          </View>
          {section.lessons.map((lesson, i) => (
            <Row
              key={lesson.id}
              title={lesson.title}
              subtitle={kidLessonLine(lesson)}
              value={lesson.bestExamPct === null ? undefined : formatPercent(lesson.bestExamPct)}
              last={i === section.lessons.length - 1 && !section.unitTest}
            />
          ))}
          {section.unitTest ? (
            <Row
              title={section.unitTest.title}
              subtitle={unitTestLine(section.unitTest)}
              value={
                section.unitTest.bestPct === null
                  ? undefined
                  : formatPercent(section.unitTest.bestPct)
              }
              last
              testID={`kid-unit-test-${section.unitTest.id}`}
            />
          ) : null}
        </View>
      ))}
    </View>
  );
}

function Attempts(props: Omit<KidViewProps, 'outline'>) {
  const { history, hasMore, loadingMore, onMore, onOpenAttempt, onRetry } = props;
  if (history.status === 'loading') {
    return (
      <SkeletonGroup>
        <SkeletonRow />
        <SkeletonRow last />
      </SkeletonGroup>
    );
  }
  if (history.status === 'error') return <Failed state={history} onRetry={onRetry} />;
  if (history.data.length === 0) return <EmptyState icon={ListChecks} {...words.noAttempts} />;
  return (
    <View>
      {history.data.map((row, i) => (
        <AttemptRow
          key={row.attempt_id}
          row={row}
          onOpen={onOpenAttempt}
          last={i === history.data.length - 1}
        />
      ))}
      {hasMore ? (
        <Button
          label={strings.progress.showOlder}
          variant="text"
          onPress={onMore}
          loading={loadingMore}
          style={styles.more}
        />
      ) : null}
    </View>
  );
}

function Loaded(props: Omit<KidViewProps, 'outline'> & { outline: Outline }) {
  const { outline, tab, onTab, files } = props;
  const summary = summarize(outline.subjects);
  const tabs = (['lessons', 'attempts', 'files'] as const)
    .filter((t) => t !== 'files' || files)
    .map((value) => ({ value, label: words.tabs[value] }));
  return (
    <>
      <SummaryPanel
        gradePct={summary.gradePct}
        stats={[
          {
            label: strings.teaching.summary.lessonsDone,
            value: strings.teaching.summary.of(summary.lessonsCompleted, summary.lessonsTotal),
          },
        ]}
      />
      <Segmented options={tabs} value={tab} onChange={onTab} accessibilityLabel={words.views} />
      {tab === 'lessons' ? <Lessons outline={outline} /> : null}
      {tab === 'attempts' ? <Attempts {...props} /> : null}
      {tab === 'files' ? files : null}
    </>
  );
}

export function KidView(props: KidViewProps) {
  const { profile, outline, onBack, onRetry, onAddFile } = props;
  const kid = profile.status === 'ready' ? profile.data : null;
  const failed = profile.status === 'error' ? profile : outline.status === 'error' ? outline : null;
  const ready = kid && outline.status === 'ready' ? outline.data : null;
  return (
    <Screen
      title={kid ? kid.display_name?.trim() || kid.username : undefined}
      subtitle={kid ? `@${kid.username}` : undefined}
      onBack={onBack}
      testID="teacher-kid"
      footer={
        ready && onAddFile ? (
          <Button
            label={words.addFile}
            variant="secondary"
            onPress={onAddFile}
            testID="kid-add-file"
          />
        ) : undefined
      }
    >
      {failed ? <Failed state={failed} onRetry={onRetry} /> : null}
      {profile.status === 'ready' && !kid ? (
        <EmptyState
          icon={SearchX}
          {...words.notFound}
          actionLabel={strings.teaching.class.back}
          onAction={onBack}
        />
      ) : null}
      {!failed && !(profile.status === 'ready' && !kid) && !ready ? (
        <SkeletonGroup>
          <Skeleton width="45%" height={32} />
          <Skeleton height={172} radius={radius.card} />
          <Skeleton height={44} radius={radius.control} />
          <View>
            <SkeletonRow />
            <SkeletonRow last />
          </View>
        </SkeletonGroup>
      ) : null}
      {ready ? <Loaded {...props} outline={ready} /> : null}
    </Screen>
  );
}

export function KidScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const kidId = idParam(params.id) ?? '';
  const profile = useKidProfile(kidId);
  const known = profile.data != null;
  const outline = useOutline(known ? kidId : '');
  const history = useAttemptHistory(known ? kidId : '');
  const filesOn = useFeature('attachments');
  const [tab, setTab] = useState<KidTab>('lessons');
  const rows = history.data ? history.data.pages.flat() : undefined;
  const filesShown = filesOn && known && hasSlot('kidFiles');
  const addHref = slotAction('kidFiles', { kidId, canAdd: true });
  const addFile = addHref ? () => router.push(addHref) : undefined;
  return (
    <KidView
      profile={kidId ? toViewState(profile) : { status: 'ready', data: null }}
      outline={toViewState(outline)}
      history={toViewState({ data: rows, error: history.error, isFetching: history.isFetching })}
      hasMore={history.hasNextPage}
      loadingMore={history.isFetchingNextPage}
      onMore={() => void history.fetchNextPage()}
      tab={tab}
      onTab={setTab}
      onOpenAttempt={(id) => router.push(teachingRoutes.review(id))}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(teachingRoutes.home))}
      onRetry={() => {
        void profile.refetch();
        void outline.refetch();
        void history.refetch();
      }}
      files={filesShown ? <Slot name="kidFiles" kidId={kidId} canAdd /> : undefined}
      onAddFile={filesShown ? addFile : undefined}
    />
  );
}

const styles = StyleSheet.create({
  sections: { gap: space(8) },
  sectionHead: { flexDirection: 'row', alignItems: 'baseline', gap: space(3) },
  flex: { flex: 1 },
  more: { alignSelf: 'flex-start', marginTop: space(3) },
});
