import Link from 'next/link';
import type { ComponentProps } from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { FormSection } from '@/ui/controls';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { RetryError } from '@/ui/retry-error';
import { WeeklyEmailSwitch } from '../components/weekly-email-switch';
import { PARENT_ROUTES } from '../model/routes';
import type { ParentSettingsState } from '../model/types';

const t = strings.parent.settings;

interface ParentSettingsScreenProps {
  state: ParentSettingsState;
  setWeeklyEmail: ComponentProps<typeof WeeklyEmailSwitch>['action'];
}

/** The parent's Settings: the weekly progress email, the same preference as in the phone app. */
function ParentSettingsScreen({ state, setWeeklyEmail }: ParentSettingsScreenProps) {
  return (
    <>
      <PageHeader title={t.title} description={state.kind === 'ready' ? t.body : undefined} />
      {state.kind === 'ready' ? (
        <FormSection title={t.emails}>
          <WeeklyEmailSwitch on={state.weeklyEmail} action={setWeeklyEmail} />
        </FormSection>
      ) : null}
      {state.kind === 'off' ? (
        <EmptyState
          title={t.off.title}
          body={t.off.body}
          action={
            <Button asChild variant="secondary">
              <Link href={PARENT_ROUTES.home}>{t.off.action}</Link>
            </Button>
          }
        />
      ) : null}
      {state.kind === 'error' ? (
        <RetryError title={t.error.title} body={t.error.body} code={state.code} />
      ) : null}
    </>
  );
}

export { ParentSettingsScreen };
