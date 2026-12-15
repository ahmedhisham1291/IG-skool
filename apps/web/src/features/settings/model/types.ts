import type { AdminSettings } from '@ig-skool/shared';

import type { ActionResult } from '@/lib/results';

/** A save: the settings the page loaded, and the settings it wants (docs/adr/0093). */
export interface SettingsSave {
  loaded: AdminSettings;
  wanted: AdminSettings;
}

/** Answers the settings as stored after the save, other admins' changes included. */
export type SaveSettings = (input: SettingsSave) => Promise<ActionResult<AdminSettings>>;
