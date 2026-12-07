'use server';

// Stand-ins for the sign-in actions, so the gallery works without Supabase. They refuse to run
// unless the gallery is switched on.

import { notFound, redirect } from 'next/navigation';

import { MOCK_PICTURE_NAME, MOCK_PICTURE_URI } from '../model/mock-picture';

import { env } from '@/lib/env';
import { MOCK_IDS, mockPhoneEnrolment, mockTotpEnrolment } from '../model/mock-data';

type Failure = { ok: false; failure: 'invalid_credentials' | 'code_wrong' };

function guard() {
  if (!env.gallery) notFound();
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 600));

export async function mockSignIn(): Promise<Failure> {
  guard();
  await pause();
  return { ok: false, failure: 'invalid_credentials' };
}

export async function mockSendCode() {
  guard();
  await pause();
  return { ok: true as const, data: mockPhoneEnrolment };
}

export async function mockVerify(): Promise<Failure> {
  guard();
  await pause();
  return { ok: false, failure: 'code_wrong' };
}

export async function mockStartTotp() {
  guard();
  await pause();
  return { ok: true as const, data: mockTotpEnrolment };
}

export async function mockStartPhone() {
  guard();
  await pause();
  return { ok: true as const, data: mockPhoneEnrolment };
}

export async function mockSetPassword(): Promise<Failure | { ok: true; data: undefined }> {
  guard();
  await pause();
  return { ok: true, data: undefined };
}

export async function mockSignOut(): Promise<void> {
  guard();
  redirect('/gallery');
}

export async function mockKeepAlive(): Promise<void> {
  guard();
}

// Content tools: every action succeeds after a pause, and changes nothing.
const ok = { ok: true as const, data: undefined };

export async function mockContentCreate() {
  guard();
  await pause();
  return { ok: true as const, data: { id: MOCK_IDS.challenge } };
}

export async function mockContentChange() {
  guard();
  await pause();
  return ok;
}

export async function mockSaveLesson() {
  guard();
  await pause();
  return { ok: true as const, data: { updatedAt: new Date().toISOString() } };
}

export async function mockChangePassword(): Promise<{ ok: false; failure: 'current_wrong' }> {
  guard();
  await pause();
  return { ok: false, failure: 'current_wrong' };
}

export async function mockRemoveMethod(): Promise<{ ok: true; data: undefined }> {
  guard();
  await pause();
  return { ok: true, data: undefined };
}

export async function mockUploadLessonImage() {
  guard();
  await pause();
  return { ok: true as const, data: { name: MOCK_PICTURE_NAME, url: MOCK_PICTURE_URI } };
}

export async function mockSignLessonImages(input: { names: string[] }) {
  guard();
  return {
    ok: true as const,
    data: Object.fromEntries(input.names.map((name) => [name, MOCK_PICTURE_URI])),
  };
}
