import { strings } from '@/strings';
import { LinkTabs } from '@/ui/link-tabs';
import { contentPaths } from '../model/paths';
import type { SubjectBook } from '../model/types';

const t = strings.content.subject;
const WHOLE = 'whole';

interface BookTabsProps {
  subjectId: string;
  books: SubjectBook[];
  /** The book on screen, or null for the whole subject. */
  current: string | null;
}

/** The books of a subject as links under its title, then the whole subject. */
function BookTabs({ subjectId, books, current }: BookTabsProps) {
  const idOf = (book: string) => `book:${book}`;
  const tabs = [
    ...books.map(({ title }) => ({
      id: idOf(title),
      href: contentPaths.subject(subjectId, title),
      label: title,
    })),
    { id: WHOLE, href: contentPaths.subject(subjectId), label: t.whole },
  ];
  return <LinkTabs tabs={tabs} current={current ? idOf(current) : WHOLE} label={t.booksLabel} />;
}

export { BookTabs };
