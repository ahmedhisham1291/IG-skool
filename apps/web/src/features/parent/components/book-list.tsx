import { chapterNumber } from '@ig-skool/shared';
import { ChevronDown } from 'lucide-react';

import { strings } from '@/strings';
import { Arc } from '@/ui/arc';
import { EmptyState } from '@/ui/empty-state';
import { lessonGradeText, lessonStatusText, percentText } from '../model/progress';
import type { Book, Chapter } from '../model/types';

const t = strings.parent;

/** A chapter that opens to its lessons; it works without a script. */
function ChapterRow({ chapter }: { chapter: Chapter }) {
  const { section, lessons } = chapter;
  const soon = section.lessons_total === 0;
  return (
    <details className="group">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-4 px-5 py-3 [&::-webkit-details-marker]:hidden">
        <Arc value={section.completed_pct / 100} size={32} decorative />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-ink type-body-lg">
            {t.chapter(chapterNumber(section.section_position), section.section_title)}
          </span>
          <span className="text-text-muted tabular-nums type-caption">
            {soon
              ? t.lesson.comingSoon
              : t.chapterFacts(
                  t.of(section.lessons_completed, section.lessons_total),
                  section.avg_best_exam_pct === null
                    ? null
                    : percentText(section.avg_best_exam_pct),
                )}
          </span>
        </span>
        <ChevronDown
          className="size-5 shrink-0 text-text-muted transition-transform duration-(--duration-press) group-open:rotate-180"
          strokeWidth={1.5}
          aria-hidden
        />
      </summary>
      <ul className="divide-y divide-line border-t border-line bg-paper">
        {lessons.map((lesson) => (
          <li
            key={lesson.lesson_id}
            className="flex flex-col gap-x-6 gap-y-0.5 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:pl-[68px]"
          >
            <span className="text-ink type-body">{lesson.lesson_title}</span>
            <span className="flex shrink-0 gap-4 text-text-muted tabular-nums type-body">
              <span className={lesson.status === 'completed' ? 'text-success' : undefined}>
                {lessonStatusText(lesson)}
              </span>
              {lessonGradeText(lesson) ? <span>{lessonGradeText(lesson)}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Every chapter of a child, under one heading per book. */
function BookList({ books }: { books: Book[] }) {
  if (books.length === 0) return <EmptyState title={t.noLessons.title} body={t.noLessons.body} />;
  return (
    <div className="flex flex-col gap-8">
      {books.map((book) => (
        <section key={book.title} aria-label={book.title} className="flex flex-col gap-3">
          <h2 className="text-ink type-heading">{book.title}</h2>
          <div className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {book.chapters.map((chapter) => (
              <ChapterRow key={chapter.section.section_id} chapter={chapter} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export { BookList };
