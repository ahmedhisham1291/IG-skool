// The answer of kid_outline (docs/adr/0153): everything the phone's lesson list of one kid is made of,
// called with PROGRESS_RPC.kidOutline. The rows are those of the kid_* progress functions.
import { z } from 'zod';
import { lessonPlacementRow } from './placements.ts';
import { lessonProgressRow, sectionProgressRow, subjectProgressRow } from './progress.ts';
import { unitTestProgressRow } from './unit-test-progress.ts';

export const kidOutlineAnswer = z.object({
  subjects: z.array(subjectProgressRow),
  sections: z.array(sectionProgressRow),
  lessons: z.array(lessonProgressRow),
  placements: z.array(lessonPlacementRow),
  unit_tests: z.array(unitTestProgressRow),
  labs: z.array(z.object({ id: z.string(), lab_slug: z.string() })),
  /** Every lab of each chapter, hidden lessons included (docs/adr/0157); a kept or older answer has none. */
  chapter_labs: z
    .array(
      z.object({
        section_id: z.string(),
        lab_position: z.number(),
        title: z.string(),
        lab_slug: z.string(),
      }),
    )
    .optional(),
  covers: z.array(z.object({ recap_id: z.string(), lesson_id: z.string() })),
  /** The lessons open to every kid (docs/adr/0127). */
  free_lessons: z.array(z.string()),
  /** The `free_period` setting as stored; null when there is none. */
  free_period: z.unknown(),
  /** The kid's year, 7 to 12 (docs/adr/0203); a kept or older answer has none. */
  school_year: z.number().nullish(),
});
export type KidOutlineAnswer = z.infer<typeof kidOutlineAnswer>;
