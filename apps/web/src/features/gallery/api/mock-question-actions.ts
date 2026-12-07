'use server';

// Stand-ins for the question bank actions, so its gallery screens work without Supabase. They
// refuse to run unless the gallery is switched on.

import { notFound } from 'next/navigation';

import { env } from '@/lib/env';
import { mockBankRows } from '../model/mock-questions';

const pause = () => new Promise((resolve) => setTimeout(resolve, 500));

function guard() {
  if (!env.gallery) notFound();
}

export async function mockSaveQuestion() {
  guard();
  await pause();
  return { ok: true as const, data: { id: mockBankRows[0]?.id ?? '' } };
}

export async function mockSaveAssessment() {
  guard();
  await pause();
  return { ok: true as const, data: { id: '40000000-0000-4000-8000-0000000000a1' } };
}

export async function mockDelete() {
  guard();
  await pause();
  return { ok: false as const, code: 'conflict' as const };
}

export async function mockFindQuestions() {
  guard();
  await pause();
  return { ok: true as const, data: mockBankRows };
}

export async function mockImportPack(input: { sectionId: string; text: string }) {
  guard();
  await pause();
  return { ok: true as const, data: { lessonId: input.sectionId, title: 'Imported lesson' } };
}
