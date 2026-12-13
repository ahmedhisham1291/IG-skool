'use server';

// Stand-ins for the panel's sign-out and a generic action that succeeds, for every gallery.

import { redirect } from 'next/navigation';

import type { ActionResult } from '@/lib/results';
import { galleryPause, guardGallery } from '@/lib/gallery';

const PAUSE_MS = 500;

export async function mockSignOut(): Promise<void> {
  guardGallery();
  redirect('/gallery');
}

/** Any action that succeeds and changes nothing. */
export async function mockDone(): Promise<ActionResult> {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true, data: undefined };
}
