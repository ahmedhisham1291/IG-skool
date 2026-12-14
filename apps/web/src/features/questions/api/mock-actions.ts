'use server';

// Stand-ins for the question bank actions, so its gallery screens work without Supabase. They
// refuse to run unless the gallery is switched on.

import { mockBankRows } from '../model/gallery-mocks';
import { galleryPause, guardGallery } from '@/lib/gallery';

const pause = () => galleryPause();

export async function mockSaveQuestion() {
  guardGallery();
  await pause();
  return {
    ok: true as const,
    data: { id: mockBankRows[0]?.id ?? '', updatedAt: new Date().toISOString() },
  };
}

export async function mockSaveAssessment() {
  guardGallery();
  await pause();
  return {
    ok: true as const,
    data: { id: '40000000-0000-4000-8000-0000000000a1', updatedAt: new Date().toISOString() },
  };
}

export async function mockDelete() {
  guardGallery();
  await pause();
  return { ok: false as const, code: 'conflict' as const };
}

export async function mockFindQuestions() {
  guardGallery();
  await pause();
  return { ok: true as const, data: mockBankRows };
}

export async function mockImportPack(form: FormData) {
  guardGallery();
  await pause();
  const sectionId = String(form.get('sectionId') ?? '');
  return { ok: true as const, data: { lessonId: sectionId, title: 'Imported lesson' } };
}
