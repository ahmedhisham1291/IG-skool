import type { Metadata } from 'next';

import { SettingsScreen, getSettings, saveSettings } from '@/features/settings';
import { shownCode } from '@/lib/errors';
import { strings } from '@/strings';
import { PageHeader } from '@/ui/page-header';
import { RetryError } from '@/ui/retry-error';

export const metadata: Metadata = { title: strings.settings.title };

export default async function SettingsPage() {
  const loaded = await getSettings().then(
    (settings) => ({ settings }),
    (error: unknown) => ({ settings: null, code: shownCode(error) }),
  );
  if (!loaded.settings) {
    return (
      <>
        <PageHeader title={strings.settings.title} description={strings.settings.description} />
        <RetryError
          title={strings.settings.errorTitle}
          body={strings.settings.errorBody}
          code={loaded.code}
        />
      </>
    );
  }
  return <SettingsScreen settings={loaded.settings} save={saveSettings} />;
}
