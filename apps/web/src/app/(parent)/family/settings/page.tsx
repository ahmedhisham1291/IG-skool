import type { Metadata } from 'next';

import { ParentSettingsScreen, getMySettings, setWeeklyEmail } from '@/features/parent';
import { shownCode } from '@/lib/errors';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.parent.settings.title };

export default async function ParentSettingsPage() {
  const state = await getMySettings().catch((error: unknown) => ({
    kind: 'error' as const,
    code: shownCode(error),
  }));
  return <ParentSettingsScreen state={state} setWeeklyEmail={setWeeklyEmail} />;
}
