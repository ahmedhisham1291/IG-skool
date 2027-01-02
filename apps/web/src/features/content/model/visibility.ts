// What the panel says about a lesson that students do not see or that has nothing in it yet. The
// rules are the server's (lesson_is_live, lesson_missing_parts, docs/adr/0137): the panel reads
// what the lesson still misses.

import { strings } from '@/strings';
import type { LessonDetail } from './types';

const t = strings.content;

/** The sentence, or null when students see the lesson. The missing parts read as in the list. */
export function hiddenNote(
  lesson: Pick<LessonDetail, 'parentsPublished' | 'missingParts'>,
): string | null {
  const notes = [
    ...(lesson.parentsPublished ? [] : [t.editor.hiddenParentNote]),
    ...(lesson.missingParts?.length ? [`${t.lessonRow.hiddenFromKids(lesson.missingParts)}.`] : []),
  ];
  return notes.length > 0 ? notes.join(' ') : null;
}

/**
 * A one-topic lesson with nothing to complete yet: no ready video and no published quiz
 * (docs/adr/0117). The missing parts name the quiz, for a draft too, and never the video of a
 * one-topic lesson (docs/adr/0202); `completable`, which is false for
 * every draft since docs/adr/0137, answers only while that rule is off and names no parts.
 */
export function isComingSoon(lesson: {
  kind: string;
  completable: boolean | null;
  missing_parts: string[] | null;
  lesson_videos: { status: string } | null;
}): boolean {
  if (lesson.kind !== 'lesson') return false;
  const missing = lesson.missing_parts;
  return missing
    ? missing.includes('quiz') && lesson.lesson_videos?.status !== 'ready'
    : lesson.completable === false;
}
