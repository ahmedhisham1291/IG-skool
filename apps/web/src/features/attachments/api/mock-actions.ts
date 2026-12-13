'use server';

// A stand-in for the upload link of an attachment, for the gallery.

import { galleryPause, guardGallery } from '@/lib/gallery';

const PAUSE_MS = 500;

export async function mockRequestUpload() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return {
    ok: true as const,
    data: { uploadUrl: 'https://storage.example.invalid/upload', storagePath: 'mock' },
  };
}

export async function mockAttachmentChange() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: undefined };
}
