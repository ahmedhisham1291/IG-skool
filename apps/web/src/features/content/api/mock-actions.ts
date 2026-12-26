'use server';

// Stand-ins for the content tools: every action succeeds after a pause and changes nothing.

import { MOCK_PICTURE_NAME, MOCK_PICTURE_URI } from '../model/gallery-mocks';

const ok = { ok: true as const, data: undefined };
const MOCK_NEW_ID = 'c0ffee00-1234-4abc-9def-0123456789ab';

import { galleryPause, guardGallery } from '@/lib/gallery';

const PAUSE_MS = 600;

export async function mockContentCreate() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: { id: MOCK_NEW_ID } };
}

export async function mockContentChange() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return ok;
}

export async function mockSaveLesson() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: { updatedAt: new Date().toISOString() } };
}

export async function mockUploadLessonImage() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: { name: MOCK_PICTURE_NAME, url: MOCK_PICTURE_URI } };
}

export async function mockSignLessonImages(input: { names: string[] }) {
  guardGallery();
  return {
    ok: true as const,
    data: input.names.map((name) => ({ name, url: MOCK_PICTURE_URI })),
  };
}

export async function mockSetLessonsFree() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: { changed: 1 } };
}
