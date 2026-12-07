'use server';

// Pictures in lesson notes (W23). The file's bytes are checked here, the bucket checks the type,
// the size and the `<lesson id>/<name>` path again, and only editors and admins with a strong
// session reach it (supabase/migrations, lesson_images). The panel shows the pictures through
// signed links of IMAGE_LINK_SECONDS; kids get theirs from the image-url function.

import {
  checkImage,
  IMAGE_LINK_SECONDS,
  imageObjectName,
  isImageObjectName,
  LESSON_IMAGES_BUCKET,
  lessonImagePath,
  MAX_NOTE_IMAGES,
} from '@ig-skool/shared';
import { z } from 'zod';

import type { ServerSupabase } from '@/lib/supabase/server';
import { done, failed, type ContentResult } from '../model/result';
import { editorSession } from './session';

export interface LessonPicture {
  name: string;
  url: string;
}

/** Uploads one picture for a lesson's notes. The notes point at it by the name returned. */
export async function uploadLessonImage(form: FormData): Promise<ContentResult<LessonPicture>> {
  const lessonId = z.uuid().safeParse(form.get('lessonId'));
  const file = form.get('file');
  if (!lessonId.success || !(file instanceof File)) return failed('bad_request');
  const session = await editorSession();
  if (!session.ok) return session;
  const { supabase } = session;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const check = checkImage(bytes);
  if (!check.ok) return failed('bad_request');
  const name = imageObjectName(crypto.randomUUID(), check.kind);
  const upload = await supabase.storage
    .from(LESSON_IMAGES_BUCKET)
    .upload(lessonImagePath(lessonId.data, name), bytes, {
      contentType: check.kind.contentType,
      upsert: false,
    });
  if (upload.error) return failed('bad_request');
  const links = await signed(supabase, lessonId.data, [name]);
  const url = links[name];
  return url ? done({ name, url }) : failed('internal');
}

const signSchema = z.strictObject({
  lessonId: z.uuid(),
  names: z.array(z.string().refine(isImageObjectName)).max(MAX_NOTE_IMAGES),
});

/** Fresh signed links for pictures of a lesson's notes, by name. */
export async function signLessonImages(
  input: z.input<typeof signSchema>,
): Promise<ContentResult<Record<string, string>>> {
  const parsed = signSchema.safeParse(input);
  if (!parsed.success) return failed('bad_request');
  const session = await editorSession();
  if (!session.ok) return session;
  return done(await signed(session.supabase, parsed.data.lessonId, parsed.data.names));
}

async function signed(
  supabase: ServerSupabase,
  lessonId: string,
  names: string[],
): Promise<Record<string, string>> {
  if (names.length === 0) return {};
  const paths = names.map((n) => lessonImagePath(lessonId, n));
  const { data, error } = await supabase.storage
    .from(LESSON_IMAGES_BUCKET)
    .createSignedUrls(paths, IMAGE_LINK_SECONDS);
  if (error || !data) return {};
  const out: Record<string, string> = {};
  data.forEach((row, i) => {
    const name = names[i];
    if (name && row.signedUrl && !row.error) out[name] = row.signedUrl;
  });
  return out;
}
