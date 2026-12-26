'use server';

// Stand-ins for the gallery: they succeed and change nothing.

import { galleryPause, guardGallery } from '@/lib/gallery';
import type { ActionResult } from '@/lib/results';

/** A made-up code, eight equal pairs: never a real one. */
export async function mockChildCode(): Promise<ActionResult<{ code: string; expiresAt: string }>> {
  guardGallery();
  await galleryPause(500);
  return { ok: true, data: { code: '12121212', expiresAt: '2026-12-07T09:10:00Z' } };
}

export async function mockInvitePerson(): Promise<ActionResult<{ userId: string }>> {
  guardGallery();
  await galleryPause(500);
  return { ok: true, data: { userId: '10000000-0000-4000-8000-000000000009' } };
}
