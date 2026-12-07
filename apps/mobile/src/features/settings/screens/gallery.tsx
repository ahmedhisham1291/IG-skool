// Screen states of the parent's Settings for the development gallery, with mock data only.
import { NotificationSettingsView, type PushPermission } from '@/features/inbox';
import type { GalleryEntry } from '@/ui';
import { DELETE_WORD } from '../model/legal';
import { DeleteFamilyView } from './DeleteFamilyScreen';
import { SecurityPlaceholderView } from './SecurityScreen';
import { SettingsView } from './SettingsScreen';

const noop = () => undefined;
const g = 'Settings';

function settings(permission: PushPermission, confirmOpen = false) {
  return (
    <SettingsView
      name="Mona"
      notifications={
        <NotificationSettingsView
          permission={permission}
          prefs={{ status: 'ready', data: { push: true, weekly_email: true } }}
          showWeeklyEmail
          onPush={noop}
          onWeeklyEmail={noop}
          onOpenSettings={noop}
          onRetry={noop}
          error={null}
        />
      }
      legalPages={['privacy', 'terms']}
      onLegal={noop}
      onSecurity={noop}
      onChildren={noop}
      onSignOut={noop}
      signingOut={false}
      onDeleteFamily={noop}
      confirmOpen={confirmOpen}
    />
  );
}

export const settingsGallery: GalleryEntry[] = [
  { id: 'settings', title: 'Settings', group: g, render: () => settings('granted') },
  {
    id: 'settings-push-blocked',
    title: 'Settings, push off in the phone',
    group: g,
    render: () => settings('blocked'),
  },
  {
    id: 'settings-sign-out',
    title: 'Settings, sign out',
    group: g,
    render: () => settings('granted', true),
  },
  {
    id: 'delete-family',
    title: 'Delete family',
    group: g,
    render: () => <DeleteFamilyView onDelete={noop} deleting={false} error={null} onBack={noop} />,
  },
  {
    id: 'delete-family-ready',
    title: 'Delete family, confirmed',
    group: g,
    render: () => (
      <DeleteFamilyView
        onDelete={noop}
        deleting={false}
        error={null}
        onBack={noop}
        initialTyped={DELETE_WORD}
      />
    ),
  },
  {
    id: 'security-soon',
    title: 'Security, coming',
    group: g,
    render: () => <SecurityPlaceholderView onBack={noop} />,
  },
];
