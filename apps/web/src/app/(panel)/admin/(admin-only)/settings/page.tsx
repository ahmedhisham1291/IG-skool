import type { Metadata } from 'next';

import { SettingsScreen, getSettings, saveSettings } from '@/features/settings';
import { strings } from '@/strings';
import { PageHeader } from '@/ui/page-header';
import { RetryError } from '@/ui/retry-error';

export const metadata: Metadata = { title: strings.settings.title };

export default async function SettingsPage() {
  const settings = await getSettings().catch(() => null);
  if (!settings) {
    return (
      <>
        <PageHeader title={strings.settings.title} description={strings.settings.description} />
        <RetryError title={strings.settings.errorTitle} body={strings.settings.errorBody} />
      </>
    );
  }
  return <SettingsScreen settings={settings} save={saveSettings} />;
}
