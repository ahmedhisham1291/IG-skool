// Lessons outside their chapter's list, each with its book and chapter: what a search found
// (docs/adr/0161) and what the kid saved (docs/adr/0162).
import { strings } from '@/strings';
import { Row } from '@/ui';
import { PlayCircle } from '@/ui/icons';
import type { LessonHit } from '../model/search';
import { lessonLine } from './OutlineRows';

const words = strings.learn;

function HitRow({
  hit,
  last,
  onOpen,
}: {
  hit: LessonHit;
  last: boolean;
  onOpen: (lessonId: string) => void;
}) {
  const { lesson, section, book } = hit;
  const closed = lesson.state === 'locked' || lesson.comingSoon;
  const place = words.chapterInBook(book, section.number, section.title);
  return (
    <Row
      icon={lesson.kind === 'recap' ? PlayCircle : undefined}
      title={lesson.title}
      subtitle={lesson.kind === 'recap' ? place : [place, lessonLine(lesson)]}
      quiet={lesson.comingSoon}
      onPress={closed ? undefined : () => onOpen(lesson.id)}
      last={last}
      testID={`hit-${lesson.id}`}
    />
  );
}

export function LessonHits({
  hits,
  onOpen,
}: {
  hits: readonly LessonHit[];
  onOpen: (lessonId: string) => void;
}) {
  return hits.map((hit, i) => (
    <HitRow key={hit.lesson.id} hit={hit} last={i === hits.length - 1} onOpen={onOpen} />
  ));
}
