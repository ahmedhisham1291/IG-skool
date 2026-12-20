// A lesson's common mistakes (docs/adr/0112): two to four items, each the wrong working, why it is
// wrong and the right working, in Markdown with $...$ maths. One schema for the pack, the panel
// editor and the apps; the database checks the same shape (lesson_mistakes_ok()).
import { z } from 'zod';

const part = z.string().trim().min(1).max(2000);

export const LESSON_MISTAKES_MAX = 4;

export const lessonMistakeSchema = z.strictObject({ wrong_md: part, why_md: part, right_md: part });
export const lessonMistakesSchema = z.array(lessonMistakeSchema).max(LESSON_MISTAKES_MAX);

export type LessonMistake = z.output<typeof lessonMistakeSchema>;
