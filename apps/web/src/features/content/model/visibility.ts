// Why students do not see a published lesson, in the words of the panel. The rule itself is the
// server's (lesson_is_live, docs/adr/0137): the panel reads what the lesson still misses.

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
