'use server';

import type { ActionResult } from '@/lib/results';
import { galleryPause, guardGallery } from '@/lib/gallery';

/** The gallery's Subscribe: no provider is set up, so it answers as the server would. */
export async function mockSubscribe(): Promise<ActionResult<{ url: string }>> {
  guardGallery();
  await galleryPause();
  return { ok: false, code: 'not_configured' };
}
