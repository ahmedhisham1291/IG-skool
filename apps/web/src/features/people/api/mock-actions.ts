'use server';

// Stand-in for "Invite a teacher" in the gallery: it succeeds and changes nothing.

import { galleryPause, guardGallery } from '@/lib/gallery';
import type { ActionResult } from '@/lib/results';

export async function mockInviteTeacher(): Promise<ActionResult<{ userId: string }>> {
  guardGallery();
  await galleryPause(500);
  return { ok: true, data: { userId: '10000000-0000-4000-8000-000000000009' } };
}
