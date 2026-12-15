'use server';

// A stand-in for saving the settings, for the gallery.

import type { AdminSettings } from '@ig-skool/shared';

import type { ActionResult } from '@/lib/results';
import { galleryPause, guardGallery } from '@/lib/gallery';
import type { SettingsSave } from '../model/types';

const PAUSE_MS = 500;

export async function mockSaveSettings(input: SettingsSave): Promise<ActionResult<AdminSettings>> {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true, data: input.wanted };
}
