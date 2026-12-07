import type { AdminSettings } from '@ig-skool/shared';

import type { ActionResult } from '@/lib/action-result';

export type SaveSettings = (input: AdminSettings) => Promise<ActionResult<AdminSettings>>;
