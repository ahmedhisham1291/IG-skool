import type { AdminSettings } from '@ig-skool/shared';

import type { ActionResult } from '@/lib/results';

export type SaveSettings = (input: AdminSettings) => Promise<ActionResult<AdminSettings>>;
