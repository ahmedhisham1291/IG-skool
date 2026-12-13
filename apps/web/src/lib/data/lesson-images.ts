// Storing a picture of a lesson's notes (W23), the one copy (W45): the lesson editor's upload and
// the lesson pack import both go through here. The bytes are checked by their first bytes and
// size, and the bucket checks the type, the size, the editor's strong session and the
// `<lesson id>/<uuid>.<ext>` path again (supabase/migrations, lesson_images).

import 'server-only';
import {
  checkImage,
  imageObjectName,
  LESSON_IMAGES_BUCKET,
  lessonImagePath,
  type ImageKind,
} from '@ig-skool/shared';

import type { ServerSupabase } from '@/lib/supabase/server';

export type CheckedImage = { bytes: Uint8Array; kind: ImageKind };

/** The file's bytes when they are a PNG, JPEG or WebP within the size limit, otherwise null. */
export async function readLessonImage(file: File): Promise<CheckedImage | null> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const check = checkImage(bytes);
  return check.ok ? { bytes, kind: check.kind } : null;
}

/** Stores a checked picture under the lesson and answers its name, or null when refused. */
export async function storeLessonImage(
  supabase: ServerSupabase,
  lessonId: string,
  image: CheckedImage,
): Promise<string | null> {
  const name = imageObjectName(crypto.randomUUID(), image.kind);
  const upload = await supabase.storage
    .from(LESSON_IMAGES_BUCKET)
    .upload(lessonImagePath(lessonId, name), image.bytes, {
      contentType: image.kind.contentType,
      upsert: false,
    });
  return upload.error ? null : name;
}
