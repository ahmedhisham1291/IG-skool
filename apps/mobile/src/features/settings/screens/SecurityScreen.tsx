// A place for the Security screen of W24 (password, WhatsApp number, authenticator app), so
// the Settings row leads somewhere until it is built. W24 replaces this file's use.
import { useRouter } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
import { strings } from '@/strings';
import { EmptyState, Screen } from '@/ui';

export function SecurityPlaceholderView({ onBack }: { onBack: () => void }) {
  const words = strings.settings;
  return (
    <Screen testID="security-soon" title={words.security} onBack={onBack}>
      <EmptyState
        icon={ShieldCheck}
        title={words.securitySoon.title}
        body={words.securitySoon.body}
        actionLabel={strings.kit.back}
        onAction={onBack}
      />
    </Screen>
  );
}

export function SecurityPlaceholderScreen() {
  const router = useRouter();
  return <SecurityPlaceholderView onBack={() => router.back()} />;
}
