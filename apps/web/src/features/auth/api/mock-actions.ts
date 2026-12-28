'use server';

// Stand-ins for the sign-in and security actions, so the gallery works without Supabase.

import { mockPhoneEnrolment, mockTotpEnrolment } from '../model/gallery-mocks';

type Failure = { ok: false; failure: 'invalid_credentials' | 'code_wrong' };

import { galleryPause, guardGallery } from '@/lib/gallery';

const PAUSE_MS = 600;

export async function mockSignIn(): Promise<Failure> {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: false, failure: 'invalid_credentials' };
}

export async function mockSendCode() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: mockPhoneEnrolment };
}

export async function mockVerify(): Promise<Failure> {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: false, failure: 'code_wrong' };
}

export async function mockStartTotp() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: mockTotpEnrolment };
}

export async function mockStartPhone() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: mockPhoneEnrolment };
}

export async function mockSetPassword(): Promise<Failure | { ok: true; data: undefined }> {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true, data: undefined };
}

export async function mockChangePassword(): Promise<{ ok: false; failure: 'current_wrong' }> {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: false, failure: 'current_wrong' };
}

export async function mockRemoveMethod(): Promise<{ ok: true; data: undefined }> {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true, data: undefined };
}

export async function mockConfirmLink(): Promise<null> {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return null;
}

export async function mockProvePhone(): Promise<{ ok: true; data: { ticket: string } }> {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true, data: { ticket: '' } };
}
