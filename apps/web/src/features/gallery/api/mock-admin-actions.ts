'use server';

// Stand-ins for the people, settings and video actions, so their gallery screens work without
// Supabase or Mux. They refuse to run unless the gallery is switched on.

import type { AdminSettings, LessonVideoRow } from '@ig-skool/shared';
import { notFound } from 'next/navigation';

import type { ActionResult } from '@/lib/action-result';
import { env } from '@/lib/env';

function guard() {
  if (!env.gallery) notFound();
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 500));

export async function mockAdminAction(): Promise<ActionResult> {
  guard();
  await pause();
  return { ok: true, data: undefined };
}

export async function mockSaveSettings(input: AdminSettings): Promise<ActionResult<AdminSettings>> {
  guard();
  await pause();
  return { ok: true, data: input };
}

export async function mockVideoRow(): Promise<ActionResult<LessonVideoRow | null>> {
  guard();
  return { ok: false, code: 'not_configured' };
}

/** Mux is not set up in the gallery, as on a fresh install. */
export async function mockStartUpload(): Promise<
  ActionResult<{ uploadUrl: string; replacing: boolean }>
> {
  guard();
  await pause();
  return { ok: false, code: 'not_configured' };
}

export async function mockPlayback(): Promise<
  ActionResult<{ streamUrl: string; posterUrl: string; watermark: string; expiresAt: string }>
> {
  guard();
  await pause();
  return { ok: false, code: 'not_configured' };
}
