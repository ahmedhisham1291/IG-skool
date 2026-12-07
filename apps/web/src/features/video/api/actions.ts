'use server';

// Server actions of the video panel, for editors and admins. The Mux calls are made by the
// mux-upload-url and playback-token functions (docs/adr/0011), which check the role again; the
// Mux keys never reach the panel.

import {
  CAPTIONS_BUCKET,
  MAX_CAPTIONS_BYTES,
  captionsPath,
  captionsUploadResponse,
  playbackTokenResponse,
  removeCaptionsResponse,
  videoUploadResponse,
  type LessonVideoRow,
} from '@ig-skool/shared';
import { z } from 'zod';

import { staffClient } from '@/features/access';
import { failWith, succeed, type ActionResult } from '@/lib/action-result';
import { dbError } from '@/lib/db-errors';
import { invokeFunction } from '@/lib/supabase/functions';
import { isCaptionFile } from '../model/status';
import type { Playback, StartedUpload } from '../model/types';
import { readLessonVideo } from './queries';

const lessonId = z.uuid();
const removeInput = z.strictObject({
  lessonId: z.uuid(),
  trackId: z.string().regex(/^[A-Za-z0-9]{1,100}$/),
});
const badRequest = { ok: false as const, code: 'bad_request' as const };
const editors = ['editor', 'admin'] as const;

export async function refreshVideo(id: string): Promise<ActionResult<LessonVideoRow | null>> {
  if (!lessonId.safeParse(id).success) return badRequest;
  try {
    const { supabase } = await staffClient(editors);
    return succeed(await readLessonVideo(supabase, id));
  } catch (error) {
    return failWith(error, 'video: refresh');
  }
}

/** A Mux direct upload URL for a new or replacement video. */
export async function startUpload(id: string): Promise<ActionResult<StartedUpload>> {
  if (!lessonId.safeParse(id).success) return badRequest;
  try {
    const { supabase } = await staffClient(editors);
    const upload = await invokeFunction(
      supabase,
      'mux-upload-url',
      { kind: 'video', lesson_id: id },
      videoUploadResponse,
    );
    return succeed({ uploadUrl: upload.upload_url, replacing: upload.replacing });
  } catch (error) {
    return failWith(error, 'video: startUpload');
  }
}

/** Store a .vtt in the private captions bucket, then add it to the ready video as English. */
export async function addCaptions(form: FormData): Promise<ActionResult<LessonVideoRow | null>> {
  const id = form.get('lessonId');
  const file = form.get('file');
  if (typeof id !== 'string' || !lessonId.safeParse(id).success) return badRequest;
  if (!(file instanceof File) || !isCaptionFile(file, MAX_CAPTIONS_BYTES)) return badRequest;
  try {
    const { supabase } = await staffClient(editors);
    const path = captionsPath(id, file.name);
    const stored = await supabase.storage
      .from(CAPTIONS_BUCKET)
      .upload(path, file, { contentType: 'text/vtt', upsert: false });
    if (stored.error) throw dbError('video: captions upload', { code: 'storage' });
    try {
      await invokeFunction(
        supabase,
        'mux-upload-url',
        {
          kind: 'captions',
          lesson_id: id,
          storage_path: path,
          language_code: 'en',
          name: 'English',
          closed_captions: false,
        },
        captionsUploadResponse,
      );
    } catch (error) {
      await supabase.storage.from(CAPTIONS_BUCKET).remove([path]);
      throw error;
    }
    return succeed(await readLessonVideo(supabase, id));
  } catch (error) {
    return failWith(error, 'video: addCaptions');
  }
}

export async function removeCaptions(input: {
  lessonId: string;
  trackId: string;
}): Promise<ActionResult<LessonVideoRow | null>> {
  const parsed = removeInput.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(editors);
    await invokeFunction(
      supabase,
      'mux-upload-url',
      { kind: 'remove_captions', lesson_id: parsed.data.lessonId, track_id: parsed.data.trackId },
      removeCaptionsResponse,
    );
    return succeed(await readLessonVideo(supabase, parsed.data.lessonId));
  } catch (error) {
    return failWith(error, 'video: removeCaptions');
  }
}

/** A signed stream for the editor's preview, valid for 2 hours. */
export async function getPlayback(id: string): Promise<ActionResult<Playback>> {
  if (!lessonId.safeParse(id).success) return badRequest;
  try {
    const { supabase } = await staffClient(editors);
    const token = await invokeFunction(
      supabase,
      'playback-token',
      { lesson_id: id },
      playbackTokenResponse,
    );
    return succeed({
      streamUrl: token.stream_url,
      posterUrl: token.thumbnail_url,
      watermark: token.watermark,
      expiresAt: token.expires_at,
    });
  } catch (error) {
    return failWith(error, 'video: playback');
  }
}
