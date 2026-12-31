// content-publish, kind "import": a lesson folder's pack onto the project (W48).
// The pack is read by parseLessonPack and its pictures by matchPackPictures, the same checks as the
// panel's Lesson packs page, before anything is written. A folder seen for the first time goes
// through import_content_lesson (the panel's import, with the folder's content_sources row in the
// same transaction, so a lesson of the pipeline always has its row); a known folder through
// sync_lesson_pack, which keeps the lesson, its questions (by ref), its quiz and exam and so every
// attempt. Pictures are stored under the lesson as by the panel and the notes point at them.
// The pack hash is saved after every other step of the pack: an import cut off anywhere before it
// (A-42) is an update of the same lesson on the next run.
import {
  AppError,
  type Json,
  type LessonPack,
  matchPackPictures,
  type PackPicture,
  parseLessonPack,
  rewritePackPictures,
  withStoredFigures,
} from '@ig-skool/shared';
import type { z } from 'zod';
import { cryptoRandom } from '../_shared/attempt_questions.ts';
import type { SourceRow } from '../_shared/content_ports.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import type { PublishDeps } from './deps.ts';
import { requireFiguresOn } from './figures.ts';
import type { input } from './schema.ts';

type ImportInput = Extract<z.infer<typeof input>, { kind: 'import' }>;

function decodePictures(pictures: ImportInput['pictures']) {
  try {
    return pictures.map((p) => ({
      name: p.file,
      bytes: Uint8Array.from(atob(p.data_base64), (c) => c.charCodeAt(0)),
    }));
  } catch {
    throw new AppError('bad_request', 'A picture is not valid base64.');
  }
}

function checkedPack(body: ImportInput): { pack: LessonPack; pictures: PackPicture[] } {
  const parsed = parseLessonPack(body.pack_text);
  if (!parsed.ok) throw new AppError('bad_request', 'The pack does not pass the schema.');
  if (parsed.pack.lesson.withdrawn)
    throw new AppError('bad_request', 'A withdrawn pack is withdrawn, not imported (adr 0129).');
  const match = matchPackPictures(parsed.pack.lesson.notes_md ?? '', decodePictures(body.pictures));
  if (!match.ok) throw new AppError('bad_request', 'A picture of the notes is missing or wrong.');
  return { pack: parsed.pack, pictures: match.pictures };
}

/** Stores every picture; the file -> name map. On a refusal the stored ones are removed. */
async function storePictures(
  deps: PublishDeps,
  lessonId: string,
  pictures: PackPicture[],
): Promise<Record<string, string>> {
  const names: Record<string, string> = {};
  for (const picture of pictures) {
    const name = await deps.content.storePicture(lessonId, picture);
    if (!name) {
      await removeQuietly(deps, lessonId, Object.values(names));
      throw new AppError('internal', 'A picture could not be stored.');
    }
    names[picture.file] = name;
  }
  return names;
}

async function removeQuietly(deps: PublishDeps, lessonId: string, names: string[]) {
  if (names.length === 0) return;
  try {
    await deps.content.removePictures(lessonId, names);
  } catch (error) {
    deps.log.error('content-publish.pictures_not_removed', { ...safeFailure(error) });
  }
}

/** The section of a lesson or unit test: its subject (made when missing) and its unit. */
export async function sectionFor(
  deps: PublishDeps,
  body: Pick<ImportInput, 'school_year' | 'subject' | 'section'>,
): Promise<string> {
  const subjectId = await deps.content.ensureSubject(
    body.school_year,
    body.subject.slug,
    body.subject.title,
    body.subject.position,
  );
  if (!subjectId) throw new AppError('conflict', 'The subject slug belongs to another year.');
  return deps.content.ensureSection(
    subjectId,
    body.section.title,
    body.section.position,
    body.section.book,
    body.section.adopt,
    body.section.exams_only,
  );
}

async function placement(deps: PublishDeps, body: ImportInput) {
  return { sectionId: await sectionFor(deps, body), position: body.position };
}

/** The other units the lesson is also shown in (W181): made when missing, then set exactly. */
async function placeAlso(deps: PublishDeps, body: ImportInput, lessonId: string) {
  const places: { sectionId: string; position: number }[] = [];
  for (const also of body.also ?? [])
    places.push({
      sectionId: await sectionFor(deps, { ...body, section: also.section }),
      position: also.position,
    });
  await deps.content.setPlacements(lessonId, places);
}

async function firstImport(
  deps: PublishDeps,
  body: ImportInput,
  pack: LessonPack,
  pictures: PackPicture[],
): Promise<string> {
  const place = await placement(deps, body);
  // A lesson of the same title that no folder owns was made by hand: it is never adopted or
  // changed, and no second copy is made beside it (docs/CONTENT_PIPELINE.md, duplicates).
  if (await deps.content.sectionHasTitle(place.sectionId, pack.lesson.title))
    throw new AppError(
      'conflict',
      'The section already has a lesson with this title that the pipeline did not make.',
    );
  const { lessonId, refs } = await deps.content.importPack(
    body.source_key,
    place.sectionId,
    withStoredFigures(pack, cryptoRandom) as unknown as Json,
  );
  const names = await storePictures(deps, lessonId, pictures);
  const notes = rewritePackPictures(pack.lesson.notes_md ?? '', names);
  await deps.content.placeLesson(lessonId, { ...place, notesMd: notes });
  await placeAlso(deps, body, lessonId);
  await setCovers(deps, lessonId, pack);
  await deps.content.saveSource({
    source_key: body.source_key,
    lesson_id: lessonId,
    pack_hash: body.pack_hash,
    question_refs: refs,
    video_hash: null,
    video_upload_id: null,
    captions_hash: null,
  });
  return lessonId;
}

async function update(
  deps: PublishDeps,
  body: ImportInput,
  known: SourceRow,
  pack: LessonPack,
  pictures: PackPicture[],
): Promise<void> {
  const lessonId = known.lesson_id;
  const before = await deps.content.listPictures(lessonId);
  const names = await storePictures(deps, lessonId, pictures);
  const notes = rewritePackPictures(pack.lesson.notes_md ?? '', names);
  let refs: Record<string, string> | null = null;
  try {
    const place = await placement(deps, body);
    const lesson = { ...pack.lesson, notes_md: notes };
    const rewritten = { ...withStoredFigures(pack, cryptoRandom), lesson };
    refs = await deps.content.syncPack(lessonId, rewritten as unknown as Json, known.question_refs);
    await deps.content.placeLesson(lessonId, place);
    await placeAlso(deps, body, lessonId);
    await setCovers(deps, lessonId, pack);
  } catch (error) {
    // Once the sync has committed, the stored notes point at the new pictures: they stay, and the
    // next run (the pack hash is not saved) removes the old ones through its `before` list.
    if (refs === null) await removeQuietly(deps, lessonId, Object.values(names));
    throw error;
  }
  await deps.content.saveSource({ ...known, question_refs: refs, pack_hash: body.pack_hash });
  const kept = new Set(Object.values(names));
  await removeQuietly(
    deps,
    lessonId,
    before.filter((name) => !kept.has(name)),
  );
}

/**
 * A recap item's covers (adr 0112): the lessons named by their content keys. A key not imported
 * yet is left out; the next run, after that lesson's import, adds it. A one-topic lesson has none.
 */
async function setCovers(deps: PublishDeps, lessonId: string, pack: LessonPack): Promise<void> {
  if (pack.lesson.kind !== 'recap') return;
  const keys = pack.lesson.covers ?? [];
  const known = keys.length > 0 ? await deps.content.sources(keys) : [];
  await deps.content.setRecapCovers(
    lessonId,
    known.map((row) => row.lesson_id),
  );
}

export async function importLesson(
  deps: PublishDeps,
  body: ImportInput,
): Promise<{ kind: 'import'; lesson_id: string; created: boolean }> {
  const { pack, pictures } = checkedPack(body);
  await requireFiguresOn(deps, pack.questions);
  // A deleted lesson takes its content_sources row with it (on delete cascade): imported anew.
  const [known] = await deps.content.sources([body.source_key]);
  let lessonId: string;
  if (known) {
    await update(deps, body, known, pack, pictures);
    lessonId = known.lesson_id;
  } else {
    lessonId = await firstImport(deps, body, pack, pictures);
  }
  // The pack no longer carries the marker: the normal publishing rules hold again (adr 0129).
  await deps.content.endWithdrawal(lessonId);
  await deps.store.audit({
    actor_id: null,
    action: 'content.pack_published',
    entity: 'lesson',
    entity_id: lessonId,
    data: { source: body.source_key, created: !known },
  });
  return { kind: 'import', lesson_id: lessonId, created: !known };
}
