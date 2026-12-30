import { AppearanceSection } from '@/features/appearance';
import { AccountScreen } from '@/features/home';
import { NotificationSettingsSection } from '@/features/inbox';
import { strings } from '@/strings';

export default function Account() {
  return (
    <AccountScreen title={strings.home.tabs.me} security>
      <NotificationSettingsSection role="teacher" />
      <AppearanceSection />
    </AccountScreen>
  );
}
