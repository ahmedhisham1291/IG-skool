'use server';

// Stand-ins for the class actions, so the gallery works without Supabase. They refuse to run
// unless the gallery is switched on, and change nothing.

import { notFound } from 'next/navigation';

import { env } from '@/lib/env';
import { MOCK_CLASS_IDS, mockKidMatches } from '../model/mock-classes';

function guard() {
  if (!env.gallery) notFound();
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 500));

export async function mockClassCreate() {
  guard();
  await pause();
  return { ok: true as const, data: { id: MOCK_CLASS_IDS.blue } };
}

export async function mockClassChange() {
  guard();
  await pause();
  return { ok: true as const, data: undefined };
}

export async function mockFindKids() {
  guard();
  await pause();
  return { ok: true as const, data: mockKidMatches };
}

export async function mockRequestUpload() {
  guard();
  await pause();
  return {
    ok: true as const,
    data: { uploadUrl: 'https://storage.example.invalid/upload', storagePath: 'mock' },
  };
}
