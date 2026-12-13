'use server';

// Stand-ins for the class actions, so the gallery works without Supabase. They change nothing.

import { MOCK_CLASS_IDS, mockKidMatches } from '../model/gallery-mocks';
import { galleryPause, guardGallery } from '@/lib/gallery';

const PAUSE_MS = 500;

export async function mockClassCreate() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: { id: MOCK_CLASS_IDS.blue } };
}

export async function mockClassChange() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: undefined };
}

export async function mockFindKids() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: mockKidMatches };
}
