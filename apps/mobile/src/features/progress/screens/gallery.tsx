// "My progress" in the development gallery, with mock data only.
import type { AttemptHistoryRow } from '@ig-skool/shared';
import { learnSamples } from '@/features/learn';
import type { ViewState } from '@/lib/viewState';
import type { GalleryEntry } from '@/ui';
import { badgesOf } from '../model/badges';
import { sampleBadgeOutline } from '../model/samples';
import { BadgesView } from './BadgesScreen';
import { ProgressView } from './ProgressScreen';
import { ReportsView } from './ReportsScreen';

const noop = () => undefined;
const g = 'Progress';
const { sampleId, sampleOutline } = learnSamples;

function attempt(
  n: number,
  kind: 'quiz' | 'exam',
  lesson: string,
  status: AttemptHistoryRow['status'],
  at: string,
  percent: number | null,
  attemptNumber = 1,
): AttemptHistoryRow {
  return {
    attempt_id: sampleId(700 + n),
    kid_id: sampleId(900),
    assessment_id: sampleId(800 + n),
    kind,
    assessment_title: `${lesson} ${kind}`,
    lesson_id: sampleId(100 + n),
    lesson_title: lesson,
    section_id: sampleId(10),
    subject_id: sampleId(1),
    status,
    attempt_number: attemptNumber,
    max_attempts: kind === 'exam' ? 2 : null,
    started_at: at,
    deadline_at: null,
    submitted_at: status === 'in_progress' ? null : at,
    score: percent,
    max_score: percent === null ? null : 100,
    percent,
    counts_for_grade: status === 'submitted',
  };
}

const rows: AttemptHistoryRow[] = [
  attempt(1, 'quiz', 'Ratio and proportion', 'in_progress', '2026-12-06T18:20:00Z', null),
  attempt(2, 'exam', 'Standard form', 'submitted', '2026-12-03T18:05:00Z', 85),
  attempt(3, 'exam', 'Percentages', 'expired', '2026-12-02T17:02:00Z', 60, 2),
  attempt(4, 'exam', 'Percentages', 'submitted', '2026-12-02T16:40:00Z', 78),
  attempt(5, 'quiz', 'Percentages', 'submitted', '2026-12-02T16:20:00Z', 83, 2),
  attempt(6, 'exam', 'Fractions and decimals', 'submitted', '2026-12-01T17:10:00Z', 92),
];

function view(
  state: ViewState<ReturnType<typeof sampleOutline>>,
  history: ViewState<AttemptHistoryRow[]>,
  hasMore = false,
) {
  return (
    <ProgressView
      state={state}
      history={history}
      hasMore={hasMore}
      loadingMore={false}
      onMore={noop}
      onRetry={noop}
      onRetryHistory={noop}
      onOpenSection={noop}
      onGoLearn={noop}
      onReports={noop}
      onOpenAttempt={noop}
    />
  );
}

function reports(state: ViewState<AttemptHistoryRow[]>, name?: string) {
  return (
    <ReportsView
      state={state}
      name={name}
      hasMore={false}
      loadingMore={false}
      onMore={noop}
      onRetry={noop}
      onOpen={noop}
      onBack={noop}
    />
  );
}

export const progressGallery: GalleryEntry[] = [
  {
    id: 'exam-reports',
    title: 'Exam reports',
    group: g,
    render: () => reports({ status: 'ready', data: rows.filter((r) => r.kind === 'exam') }, 'Omar'),
  },
  {
    id: 'exam-reports-empty',
    title: 'Exam reports, none yet',
    group: g,
    render: () => reports({ status: 'ready', data: [] }),
  },
  {
    id: 'progress',
    title: 'My progress',
    group: g,
    render: () =>
      view({ status: 'ready', data: sampleOutline() }, { status: 'ready', data: rows }, true),
  },
  {
    id: 'progress-loading',
    title: 'My progress, loading',
    group: g,
    render: () => view({ status: 'loading' }, { status: 'loading' }),
  },
  {
    id: 'progress-no-attempts',
    title: 'My progress, no attempts yet',
    group: g,
    render: () => view({ status: 'ready', data: sampleOutline() }, { status: 'ready', data: [] }),
  },
  {
    id: 'progress-offline',
    title: 'My progress, offline',
    group: g,
    render: () =>
      view({ status: 'error', message: '', offline: true, retrying: false }, { status: 'loading' }),
  },
  {
    id: 'badges',
    title: 'Badges',
    group: g,
    render: () => (
      <BadgesView
        state={{ status: 'ready', data: badgesOf(sampleBadgeOutline(), 12) }}
        name="Omar"
        onRetry={noop}
        onBack={noop}
      />
    ),
  },
  {
    id: 'badges-loading',
    title: 'Badges loading',
    group: g,
    render: () => (
      <BadgesView state={{ status: 'loading' }} name="Omar" onRetry={noop} onBack={noop} />
    ),
  },
];
