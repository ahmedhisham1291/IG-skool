// "School exam" (docs/adr/0174): the days left and today's lessons, or the form that sets the exam.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { showError } from '@/lib/errors';
import { formatDay } from '@/lib/format';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Button,
  Calendar,
  ErrorState,
  Notice,
  Row,
  Screen,
  Segmented,
  Skeleton,
  SkeletonGroup,
  Text,
  space,
  toast,
  type ErrorWords,
} from '@/ui';
import { BookOpen } from '@/ui/icons';
import { todayLine } from '../components/ExamRow';
import { useExam, useExamPlan, useSaveExam } from '../hooks/useExamPlan';
import { useOutline } from '../hooks/useLearn';
import { examBooks, type ExamDate, type ExamPlan } from '../model/examPlan';
import { learnRoutes } from '../model/routes';

const words = strings.learn.exam;

export interface ExamPlanData {
  plan: ExamPlan | null;
  books: string[];
}

export interface ExamPlanViewProps {
  state: ViewState<ExamPlanData>;
  now: Date;
  saving: boolean;
  error: ErrorWords | null;
  onSave: (exam: ExamDate | null) => void;
  onOpenLesson: (lessonId: string) => void;
  onRetry: () => void;
  onBack: () => void;
}

const two = (n: number) => String(n).padStart(2, '0');
const key = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const later = (d: Date, days: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);

function ExamForm(props: ExamPlanViewProps & { books: string[] }) {
  const { books, now } = props;
  const [day, setDay] = useState<Date | null>(null);
  const [book, setBook] = useState(books[0] ?? '');
  return (
    <>
      <Text variant="body" tone="textMuted">
        {words.intro}
      </Text>
      {books.length > 1 ? (
        <View style={styles.group}>
          <Text variant="label">{words.book}</Text>
          <Segmented
            options={books.map((title) => ({ value: title, label: title }))}
            value={book}
            onChange={setBook}
            accessibilityLabel={words.book}
          />
        </View>
      ) : null}
      <View style={styles.group}>
        <Text variant="label">{day ? words.chosen(formatDay(day.toISOString())) : words.day}</Text>
        <Calendar value={day} min={later(now, 1)} max={later(now, 365)} onChange={setDay} />
      </View>
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      <Button
        label={words.save}
        disabled={!day || book === ''}
        loading={props.saving}
        onPress={() => day && props.onSave({ on: key(day), book })}
      />
    </>
  );
}

function Plan(props: ExamPlanViewProps & { plan: ExamPlan }) {
  const { plan } = props;
  return (
    <>
      <View style={styles.lead}>
        <Text variant="numeral" tabular>
          {String(plan.daysLeft)}
        </Text>
        <Text variant="heading" align="center">
          {words.left(plan.daysLeft, plan.book)}
        </Text>
        <Text variant="body" tone="textMuted" align="center">
          {plan.lessonsLeft > 0 ? words.pace(plan.lessonsLeft, plan.perDay) : words.allDone}
        </Text>
      </View>
      {plan.tight ? <Notice message={words.tight} /> : null}
      <View>
        <Text variant="label">{words.todayTitle}</Text>
        {plan.today.map((lesson, i) => (
          <Row
            key={lesson.id}
            icon={BookOpen}
            title={lesson.title}
            onPress={() => props.onOpenLesson(lesson.id)}
            last={i === plan.today.length - 1}
          />
        ))}
        {plan.today.length === 0 ? (
          <Text variant="body" style={styles.line}>
            {todayLine(plan)}
          </Text>
        ) : null}
      </View>
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      <Button
        label={words.remove}
        variant="secondary"
        loading={props.saving}
        onPress={() => props.onSave(null)}
      />
    </>
  );
}

export function ExamPlanView(props: ExamPlanViewProps) {
  const { state } = props;
  return (
    <Screen title={words.title} onBack={props.onBack} testID="exam-plan">
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <Skeleton height={120} />
          <Skeleton height={160} />
        </SkeletonGroup>
      ) : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.offline ? undefined : state.message}
          offline={state.offline}
          onRetry={props.onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {state.status === 'ready' && state.data.plan ? (
        <Plan {...props} plan={state.data.plan} />
      ) : null}
      {state.status === 'ready' && !state.data.plan ? (
        <ExamForm {...props} books={state.data.books} />
      ) : null}
    </Screen>
  );
}

export function ExamPlanScreen() {
  const router = useRouter();
  const outline = useOutline();
  const exam = useExam();
  const plan = useExamPlan(outline.data);
  const save = useSaveExam();
  const data =
    outline.data && plan !== undefined ? { plan, books: examBooks(outline.data) } : undefined;
  return (
    <ExamPlanView
      state={toViewState({
        data,
        error: outline.error ?? exam.error,
        isFetching: outline.isFetching || exam.isFetching,
      })}
      now={new Date()}
      saving={save.isPending}
      error={save.error ? showError(save.error) : null}
      onSave={(next) =>
        save.mutate(next, {
          onSuccess: () => toast.show(next ? words.saved : words.removed, 'success'),
        })
      }
      onOpenLesson={(id) => router.push(learnRoutes.lesson(id))}
      onRetry={() => {
        void outline.refetch();
        void exam.refetch();
      }}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(learnRoutes.home))}
    />
  );
}

const styles = StyleSheet.create({
  group: { gap: space(2) },
  lead: { alignItems: 'center', gap: space(2), paddingVertical: space(4) },
  line: { paddingVertical: space(3) },
});
