'use server';

// Importing a lesson pack with its pictures (W10, W45; docs/LESSON_PACK.md). Everything is checked
// before anything is written: the pack by its schema, every picture the notes link by its bytes.
// Then import_lesson_pack makes the lesson, its questions, quiz and exam in one transaction, the
// pictures are stored under the new lesson the same way as the lesson editor's upload, and the
// notes are pointed at them. If a picture or the notes cannot be saved, the stored pictures are
// removed and discard_lesson_import takes the whole import back (docs/adr/0048).

import {
  AppError,
  isFeatureOn,
  LESSON_IMAGES_BUCKET,
  lessonImagePath,
  parseLessonPack,
  carriesFigure,
  rewritePackPictures,
  withStoredFigures,
  type ErrorCode,
  type Json,
} from '@ig-skool/shared';
import { z } from 'zod';

import { getFeatureSwitches } from '@/lib/feature-switches';
import { storeLessonImage } from '@/lib/data/lesson-images';
import { logger } from '@/lib/logger';
import { failureOf, fromDbError } from '@/lib/results';
import type { ServerSupabase } from '@/lib/supabase/server';
import { matchPackPictures, PACK_FILES_MAX, type PackPicture } from '../model/pack-pictures';
import type { ActionResult } from '../model/types';
import { editorClient } from './client';

type Imported = { lessonId: string; title: string };

/** A cryptographic number in [0, 1): how a sketch is out of scale must not be guessable. */
const cryptoRandom = () => (crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) / 2 ** 32;

const fail = (code: ErrorCode, field?: string) =>
  ({ ok: false, code, ...(field ? { field } : {}) }) as const;

/** The supplied files, or null when a `pictures` entry is not a file or there are too many. */
async function suppliedFiles(form: FormData) {
  const entries = form.getAll('pictures');
  if (entries.length > PACK_FILES_MAX) return null;
  const files: { name: string; bytes: Uint8Array }[] = [];
  for (const entry of entries) {
    if (!(entry instanceof File)) return null;
    files.push({ name: entry.name, bytes: new Uint8Array(await entry.arrayBuffer()) });
  }
  return files;
}

/** Stores each picture under the lesson; the file -> name map, or null at the first refusal. */
async function storePictures(
  supabase: ServerSupabase,
  lessonId: string,
  pictures: PackPicture[],
  stored: string[],
): Promise<Record<string, string> | null> {
  const names: Record<string, string> = {};
  for (const picture of pictures) {
    const name = await storeLessonImage(supabase, lessonId, picture);
    if (!name) return null;
    stored.push(name);
    names[picture.file] = name;
  }
  return names;
}

/** Takes a failed import back: its stored pictures, then the lesson with everything it made. */
async function discard(supabase: ServerSupabase, lessonId: string, stored: string[]) {
  if (stored.length > 0) {
    const removed = await supabase.storage
      .from(LESSON_IMAGES_BUCKET)
      .remove(stored.map((name) => lessonImagePath(lessonId, name)));
    if (removed.error) logger.error('packs: stored pictures not removed', { reason: 'storage' });
  }
  const { error } = await supabase.rpc('discard_lesson_import', { p_lesson_id: lessonId });
  if (error) logger.error('packs: import not discarded', { reason: error.code ?? 'unknown' });
}

/**
 * Imports a lesson pack into a section as a new draft lesson, with the pictures its notes link.
 * FormData fields: `sectionId`, `pack` (the pack's text) and `pictures` (files, by file name).
 */
export async function importLessonPack(form: FormData): Promise<ActionResult<Imported>> {
  try {
    const supabase = await editorClient();
    const sectionId = z.uuid().safeParse(form.get('sectionId'));
    if (!sectionId.success) return fail('bad_request', 'section');
    const text = form.get('pack');
    if (typeof text !== 'string') return fail('bad_request', 'file');
    const pack = parseLessonPack(text);
    if (!pack.ok) return fail('bad_request', 'file');
    // A withdrawn pack belongs to the publishing pipeline alone (docs/adr/0129).
    if (pack.pack.lesson.withdrawn) return fail('bad_request', 'file');
    // A figure waits for the switch (docs/adr/0135): the phone app may not draw it yet.
    if (carriesFigure(pack.pack.questions)) {
      const switches = await getFeatureSwitches(supabase);
      if (!isFeatureOn(switches, 'question_figures')) return fail('feature_off', 'figures');
    }
    const supplied = await suppliedFiles(form);
    if (!supplied) return fail('bad_request', 'pictures');
    const notes = pack.pack.lesson.notes_md ?? '';
    const match = matchPackPictures(notes, supplied);
    if (!match.ok) return fail('bad_request', 'pictures');

    const { data: lessonId, error } = await supabase.rpc('import_lesson_pack', {
      p_section_id: sectionId.data,
      p_pack: withStoredFigures(pack.pack, cryptoRandom) as Json,
    });
    if (error) throw fromDbError('importLessonPack', error);
    const done = { ok: true as const, data: { lessonId, title: pack.pack.lesson.title } };
    if (match.pictures.length === 0) return done;

    const stored: string[] = [];
    const names = await storePictures(supabase, lessonId, match.pictures, stored);
    const saved = names
      ? await supabase
          .from('lessons')
          .update({ notes_md: rewritePackPictures(notes, names) })
          .eq('id', lessonId)
          .select('id')
          .maybeSingle()
      : null;
    if (!saved || saved.error || !saved.data) {
      await discard(supabase, lessonId, stored);
      return { ...failureOf(new AppError('internal')), field: 'pictureStore' };
    }
    return done;
  } catch (error) {
    return failureOf(error);
  }
}
