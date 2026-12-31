// The school exam as a line of the kid's home, and for a parent on the child's page (docs/adr/0174).
import { strings } from '@/strings';
import { Row } from '@/ui';
import { CalendarClock } from '@/ui/icons';
import { useExam } from '../hooks/useExamPlan';
import { daysUntil, type ExamPlan } from '../model/examPlan';

const words = strings.learn.exam;

/** What today asks for, in one line. */
export function todayLine(plan: ExamPlan): string {
  if (plan.today.length > 0) return words.today(plan.today.length);
  if (plan.lessonsLeft === 0) return words.allDone;
  return plan.doneToday > 0 ? words.todayDone : words.revise;
}

export function ExamRow({ plan, onOpen }: { plan: ExamPlan | null; onOpen: () => void }) {
  return (
    <Row
      icon={CalendarClock}
      title={plan ? words.countdown(plan.daysLeft) : words.start}
      subtitle={plan ? todayLine(plan) : words.startHint}
      onPress={onOpen}
      last
      testID="exam-row"
    />
  );
}

/** For a parent: the exam of a child, while it is ahead. */
export function KidExamRow({ kidId }: { kidId: string }) {
  const { data: exam } = useExam(kidId);
  const days = exam ? daysUntil(exam.on, new Date()) : -1;
  if (!exam || days < 0) return null;
  return (
    <Row
      icon={CalendarClock}
      title={words.countdown(days)}
      subtitle={exam.book}
      last
      testID="kid-exam"
    />
  );
}
