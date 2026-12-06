import { Monitor } from 'lucide-react-native';
import { strings } from '@/strings';
import { EmptyState, Screen } from '@/ui';
import { useSignOut } from '../hooks/useAuthActions';

export function WebOnlyView({ onSignOut }: { onSignOut: () => void }) {
  const words = strings.auth.webOnly;
  return (
    <Screen testID="web-only">
      <EmptyState
        icon={Monitor}
        title={words.title}
        body={words.body}
        actionLabel={words.signOut}
        onAction={onSignOut}
      />
    </Screen>
  );
}

export function WebOnlyScreen() {
  const signOut = useSignOut();
  return <WebOnlyView onSignOut={() => signOut.mutate()} />;
}
