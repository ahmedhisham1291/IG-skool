// The teacher's home: a short summary of every kid they teach, then one row per class.
import { useRouter } from 'expo-router';
import { Presentation } from 'lucide-react-native';
import { View } from 'react-native';
import { useCurrentName } from '@/features/auth';
import { useFeature } from '@/lib/featureSwitches';
import { formatPercent } from '@/lib/format';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Arc,
  EmptyState,
  ErrorState,
  Row,
  Screen,
  Skeleton,
  SkeletonGroup,
  SkeletonRow,
  Text,
  radius,
} from '@/ui';
import { SummaryPanel } from '../components/SummaryPanel';
import { useClassList } from '../hooks/useTeaching';
import type { ClassItem, ClassList } from '../model/classes';
import { teachingRoutes } from '../model/routes';

export interface ClassesViewProps {
  title: string;
  /** Null when teacher mode is switched off. */
  state: ViewState<ClassList> | null;
  onRetry: () => void;
  onOpen: (classId: string) => void;
}

function ClassRow({ item, onOpen, last }: { item: ClassItem; onOpen: () => void; last: boolean }) {
  const words = strings.teaching.classes;
  return (
    <Row
      title={item.name}
      subtitle={words.classSubtitle(
        item.kids,
        item.gradePct === null ? null : formatPercent(item.gradePct),
      )}
      trailing={
        <Arc
          progress={(item.donePct ?? 0) / 100}
          size={32}
          accessibilityLabel={words.arc(item.name)}
        />
      }
      onPress={onOpen}
      last={last}
      testID={`class-${item.id}`}
    />
  );
}

function Body({ state, onRetry, onOpen }: Omit<ClassesViewProps, 'title'>) {
  const words = strings.teaching;
  if (state === null) return <EmptyState icon={Presentation} {...words.classes.off} />;
  if (state.status === 'loading') {
    return (
      <SkeletonGroup>
        <Skeleton height={172} radius={radius.card} />
        <View>
          <SkeletonRow />
          <SkeletonRow last />
        </View>
      </SkeletonGroup>
    );
  }
  if (state.status === 'error') {
    return (
      <ErrorState
        message={state.offline ? undefined : state.message}
        offline={state.offline}
        onRetry={onRetry}
        retrying={state.retrying}
      />
    );
  }
  const { classes, summary } = state.data;
  if (classes.length === 0) {
    return (
      <EmptyState
        icon={Presentation}
        {...words.classes.empty}
        actionLabel={strings.kit.checkAgain}
        onAction={onRetry}
      />
    );
  }
  return (
    <>
      <SummaryPanel
        gradePct={summary.gradePct}
        stats={[
          { label: words.summary.kids, value: String(summary.kids) },
          { label: words.summary.active, value: words.summary.of(summary.active, summary.kids) },
        ]}
      />
      <View>
        <Text variant="heading">{words.classes.heading}</Text>
        {classes.map((c, i) => (
          <ClassRow
            key={c.id}
            item={c}
            onOpen={() => onOpen(c.id)}
            last={i === classes.length - 1}
          />
        ))}
      </View>
    </>
  );
}

export function ClassesView({ title, ...rest }: ClassesViewProps) {
  return (
    <Screen title={title} testID="teacher-classes">
      <Body {...rest} />
    </Screen>
  );
}

export function ClassesScreen() {
  const router = useRouter();
  useRefreshOnFocus();
  const name = useCurrentName();
  const on = useFeature('teacher_mode');
  const list = useClassList();
  return (
    <ClassesView
      title={strings.home.greeting(name, new Date().getHours())}
      state={on ? toViewState(list) : null}
      onRetry={() => void list.refetch()}
      onOpen={(id) => router.push(teachingRoutes.class(id))}
    />
  );
}
