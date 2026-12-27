// image-url: fresh signed links of IMAGE_LINK_SECONDS to pictures a caller may see, for when the
// links that came with start-attempt, get-attempt-review or an earlier call have expired.
// - attempt: the pictures of the attempt's questions, for whoever may see the attempt (the kid,
//   their parent, a teacher of the kid, an admin). A question outside the attempt is not_found.
//   A closed attempt follows get-attempt-review: a kid and a parent need its lesson to be open.
// - lesson: the pictures the lesson's notes point at, for whoever can_access_lesson() lets in.
//   Only `<lesson id>/<name>` in the private lesson-images bucket is ever signed, so the notes
//   cannot point at another lesson's file or anywhere outside our storage.
import type { z } from 'zod';
import {
  AppError,
  IMAGE_LINK_SECONDS,
  LESSON_IMAGES_BUCKET,
  lessonImagePath,
  noteImageNames,
} from '@ig-skool/shared';
import { mayReadClosed, maySeeAttempt, questionImageLinks } from '../_shared/attempts.ts';
import { attemptQuestions } from '../_shared/attempt_questions.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;
type Images = Output['images'];

async function attemptImages(ctx: Ctx, body: Extract<Input, { kind: 'attempt' }>): Promise<Images> {
  const attempt = await ctx.learning.getAttempt(body.attempt_id);
  if (!attempt || !(await maySeeAttempt(ctx, attempt))) throw new AppError('not_found');
  if (attempt.status !== 'in_progress') {
    const assessment = await ctx.learning.getAssessment(attempt.assessment_id);
    if (!assessment || !(await mayReadClosed(ctx, assessment))) throw new AppError('not_found');
  }
  const questions = await attemptQuestions(ctx.learning, attempt);
  const byId = new Map(questions.map((q) => [q.question_id, q]));
  const wanted = body.question_ids ? [...new Set(body.question_ids)] : [...byId.keys()];
  const picked = wanted.map((id) => {
    const q = byId.get(id);
    if (!q) throw new AppError('not_found', 'No such question in this attempt.');
    return q;
  });
  const links = await questionImageLinks(ctx.learning, picked);
  return [...links].map(([ref, url]) => ({ ref, url }));
}

async function lessonImages(ctx: Ctx, body: Extract<Input, { kind: 'lesson' }>): Promise<Images> {
  if (!(await ctx.learning.canAccessLesson(ctx.caller.id, body.lesson_id)))
    throw new AppError('not_found');
  const notes = await ctx.learning.getLessonNotes(body.lesson_id);
  if (notes === null) throw new AppError('not_found');
  const names = noteImageNames(notes);
  const paths = names.map((n) => lessonImagePath(body.lesson_id, n));
  const signed = await ctx.learning.signImages(LESSON_IMAGES_BUCKET, paths, IMAGE_LINK_SECONDS);
  return names.flatMap((ref, i) => {
    const url = signed.get(paths[i] ?? '');
    return url ? [{ ref, url }] : [];
  });
}

export const spec: FunctionSpec<typeof input, Output> = {
  name: 'image-url',
  guard: { roles: ['kid', 'parent', 'teacher', 'editor', 'admin'] },
  input,
  rateLimit: [
    { max: 60, windowS: 60 },
    { max: 600, windowS: 3600 },
  ],
  async run(ctx, body) {
    const images =
      body.kind === 'attempt' ? await attemptImages(ctx, body) : await lessonImages(ctx, body);
    return {
      images,
      expires_at: new Date(ctx.now().getTime() + IMAGE_LINK_SECONDS * 1000).toISOString(),
    };
  },
};
