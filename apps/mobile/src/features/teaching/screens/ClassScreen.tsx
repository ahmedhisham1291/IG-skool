// One class: a short summary, then its kids, its lessons or its files.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BookOpen, SearchX, Users } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { useFeature } from '@/lib/featureSwitches';
import { formatPercent } from '@/lib/format';
import { idParam } from '@/lib/routeParams';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Arc,
  Button,
  EmptyState,
  ErrorState,
  Row,
  Screen,
  Segmented,
  Skeleton,
  SkeletonGroup,
  SkeletonRow,
  radius,
  Slot,
  hasSlot,
  slotAction,
} from '@/ui';
import { SummaryPanel } from '../components/SummaryPanel';
import { useClassDetail } from '../hooks/useTeaching';
import type { ClassDetail } from '../model/classes';
import type { ClassTab } from '../model/kid';
import { teachingRoutes } from '../model/routes';

const words = strings.teaching.class;

export interface ClassViewProps {
  /** Ready with null: no such class for this teacher. */
  state: ViewState<ClassDetail | null>;
  tab: ClassTab;
  onTab: (tab: ClassTab) => void;
  onBack: () => void;
  onRetry: () => void;
  onOpenKid: (kidId: string) => void;
  /** The Files view and its action; absent while attachments are switched off. */
  files?: ReactNode;
  onAddFile?: () => void;
}

function Kids({ detail, onOpenKid }: { detail: ClassDetail; onOpenKid: (id: string) => void }) {
  if (detail.kids.length === 0) return <EmptyState icon={Users} {...words.noKids} />;
  return (
    <View>
      {detail.kids.map((k, i) => (
        <Row
          key={k.id}
          title={k.name}
          subtitle={words.kidSubtitle(
            k.done,
            k.total,
            k.gradePct === null ? null : formatPercent(k.gradePct),
          )}
          trailing={
            <Arc progress={k.donePct / 100} size={32} accessibilityLabel={words.kidArc(k.name)} />
          }
          onPress={() => onOpenKid(k.id)}
          last={i === detail.kids.length - 1}
          testID={`kid-${k.id}`}
        />
      ))}
    </View>
  );
}

function Lessons({ detail }: { detail: ClassDetail }) {
  if (detail.lessons.length === 0) return <EmptyState icon={BookOpen} {...words.noLessons} />;
  return (
    <View>
      {detail.lessons.map((l, i) => (
        <Row
          key={l.id}
          title={l.title}
          subtitle={words.lessonSubtitle(
            l.done,
            l.kids,
            l.gradePct === null ? null : formatPercent(l.gradePct),
          )}
          trailing={
            <Arc
              progress={l.kids === 0 ? 0 : l.done / l.kids}
              size={32}
              accessibilityLabel={words.lessonArc(l.title)}
            />
          }
          last={i === detail.lessons.length - 1}
        />
      ))}
    </View>
  );
}

function Loaded(props: ClassViewProps & { detail: ClassDetail }) {
  const { detail, tab, onTab, files } = props;
  const s = detail.summary;
  const tabs = (['kids', 'lessons', 'files'] as const)
    .filter((t) => t !== 'files' || files)
    .map((value) => ({ value, label: words.tabs[value] }));
  return (
    <>
      <SummaryPanel
        gradePct={s.gradePct}
        stats={[
          {
            label: strings.teaching.summary.lessonsDone,
            value: s.donePct === null ? '–' : formatPercent(s.donePct),
          },
          {
            label: strings.teaching.summary.active,
            value: strings.teaching.summary.of(s.active, s.kids),
          },
        ]}
      />
      <Segmented options={tabs} value={tab} onChange={onTab} accessibilityLabel={words.views} />
      {tab === 'kids' ? <Kids detail={detail} onOpenKid={props.onOpenKid} /> : null}
      {tab === 'lessons' ? <Lessons detail={detail} /> : null}
      {tab === 'files' ? files : null}
    </>
  );
}

export function ClassView(props: ClassViewProps) {
  const { state, onBack, onRetry, onAddFile } = props;
  const detail = state.status === 'ready' ? state.data : null;
  return (
    <Screen
      title={detail?.name}
      subtitle={detail ? words.kidCount(detail.kids.length) : undefined}
      onBack={onBack}
      testID="teacher-class"
      footer={
        detail && onAddFile ? (
          <Button label={words.addFile} onPress={onAddFile} testID="class-add-file" />
        ) : undefined
      }
    >
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <Skeleton width="55%" height={32} />
          <Skeleton height={172} radius={radius.card} />
          <Skeleton height={44} radius={radius.control} />
          <View>
            <SkeletonRow />
            <SkeletonRow last />
          </View>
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
      {state.status === 'ready' && !detail ? (
        <EmptyState icon={SearchX} {...words.notFound} actionLabel={words.back} onAction={onBack} />
      ) : null}
      {detail ? <Loaded {...props} detail={detail} /> : null}
    </Screen>
  );
}

export function ClassScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const classId = idParam(params.id) ?? '';
  const detail = useClassDetail(classId);
  const filesOn = useFeature('attachments');
  const [tab, setTab] = useState<ClassTab>('kids');
  const state: ViewState<ClassDetail | null> = classId
    ? toViewState(detail)
    : { status: 'ready', data: null };
  const filesShown = filesOn && classId !== '' && hasSlot('classFiles');
  const addHref = slotAction('classFiles', { classId });
  const addFile = addHref ? () => router.push(addHref) : undefined;
  return (
    <ClassView
      state={state}
      tab={tab}
      onTab={setTab}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(teachingRoutes.home))}
      onRetry={() => void detail.refetch()}
      onOpenKid={(id) => router.push(teachingRoutes.kid(id))}
      files={filesShown ? <Slot name="classFiles" classId={classId} /> : undefined}
      onAddFile={filesShown ? addFile : undefined}
    />
  );
}
