import { AppearanceSection } from '@/features/appearance';
import { AccountScreen } from '@/features/home';
import { NotificationSettingsSection } from '@/features/inbox';
import { ReplayTourRow } from '@/features/tour';
import { strings } from '@/strings';

export default function Account() {
  return (
    <AccountScreen title={strings.home.tabs.me} kid>
      <NotificationSettingsSection role="kid" />
      <AppearanceSection />
      <ReplayTourRow role="kid" />
    </AccountScreen>
  );
}
