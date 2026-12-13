'use server';

// Stand-ins for the video panel's actions: Mux is not set up in the gallery, as on a fresh install.

import type { LessonVideoRow } from '@ig-skool/shared';

import type { ActionResult } from '@/lib/results';
import { galleryPause, guardGallery } from '@/lib/gallery';

const PAUSE_MS = 500;

export async function mockVideoRow(): Promise<ActionResult<LessonVideoRow | null>> {
  guardGallery();
  return { ok: false, code: 'not_configured' };
}

/** Mux is not set up in the gallery, as on a fresh install. */
export async function mockStartUpload(): Promise<
  ActionResult<{ uploadUrl: string; replacing: boolean }>
> {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: false, code: 'not_configured' };
}

export async function mockPlayback(): Promise<
  ActionResult<{ streamUrl: string; posterUrl: string; watermark: string; expiresAt: string }>
> {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: false, code: 'not_configured' };
}
