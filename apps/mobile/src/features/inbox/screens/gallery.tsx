// Screen states of the inbox and the push offer for the development gallery, with mock data.
import { AccountView } from '@/features/home';
import { strings } from '@/strings';
import type { GalleryEntry } from '@/ui';
import { NotificationSettingsView } from '../components/NotificationSettings';
import { PushOfferSheet } from '../components/PushOfferSheet';
import { SAMPLE_INBOX_NOW, sampleKidInbox, sampleParentInbox } from '../model/samples';
import { InboxView, type InboxViewProps } from './InboxScreen';

const noop = () => undefined;
const g = 'Inbox';

function inbox(overrides: Partial<InboxViewProps>) {
  return (
    <InboxView
      role="parent"
      state={{ status: 'ready', data: sampleParentInbox }}
      unread={2}
      now={SAMPLE_INBOX_NOW}
      permission="granted"
      onOpen={noop}
      onMarkAll={noop}
      hasMore={false}
      loadingMore={false}
      onMore={noop}
      onRetry={noop}
      onTurnOn={noop}
      onOpenSettings={noop}
      turningOn={false}
      {...overrides}
    />
  );
}

export const inboxGallery: GalleryEntry[] = [
  { id: 'inbox-parent', title: 'Inbox, parent', group: g, render: () => inbox({}) },
  {
    id: 'inbox-kid-push-off',
    title: 'Inbox, kid, push not on yet',
    group: g,
    render: () =>
      inbox({
        role: 'kid',
        state: { status: 'ready', data: sampleKidInbox },
        unread: 1,
        permission: 'undetermined',
      }),
  },
  {
    id: 'inbox-empty',
    title: 'Inbox, empty, push blocked',
    group: g,
    render: () => inbox({ state: { status: 'ready', data: [] }, unread: 0, permission: 'blocked' }),
  },
  {
    id: 'inbox-loading',
    title: 'Inbox, loading',
    group: g,
    render: () => inbox({ state: { status: 'loading' } }),
  },
  {
    id: 'inbox-error',
    title: 'Inbox, failed',
    group: g,
    render: () =>
      inbox({
        state: {
          status: 'error',
          message: strings.errors.internal,
          offline: false,
          retrying: false,
        },
      }),
  },
  {
    id: 'push-offer',
    title: 'Push offer after adding a child',
    group: g,
    render: () => (
      <>
        {inbox({ state: { status: 'ready', data: [] }, unread: 0, permission: 'undetermined' })}
        <PushOfferSheet
          role="parent"
          reason={{ kind: 'kid_added', name: 'Nour' }}
          onTurnOn={noop}
          onNotNow={noop}
          turningOn={false}
        />
      </>
    ),
  },
  {
    id: 'kid-me-notifications',
    title: 'Kid, Me with notifications',
    group: g,
    render: () => (
      <AccountView title={strings.home.tabs.me} name="Laila" onSignOut={noop} signingOut={false}>
        <NotificationSettingsView
          permission="granted"
          prefs={{ status: 'ready', data: { push: true, weekly_email: true } }}
          showWeeklyEmail={false}
          onPush={noop}
          onWeeklyEmail={noop}
          onOpenSettings={noop}
          onRetry={noop}
          error={null}
        />
      </AccountView>
    ),
  },
];
