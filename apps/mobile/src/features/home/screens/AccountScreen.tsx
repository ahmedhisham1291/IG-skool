import { LogOut, UserRound } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useCurrentName, useSignOut } from '@/features/auth';
import { strings } from '@/strings';
import { Button, Row, Screen, Sheet, Text, space } from '@/ui';

export interface AccountViewProps {
  title: string;
  name: string | null;
  onSignOut: () => void;
  signingOut: boolean;
  /** Open the confirmation at once (gallery). */
  confirmOpen?: boolean;
  /** Sections above the account, such as the notification preferences. */
  children?: ReactNode;
}

/** The Me and Settings tabs for now: who is signed in, and sign-out with one confirmation. */
export function AccountView({
  title,
  name,
  onSignOut,
  signingOut,
  confirmOpen,
  children,
}: AccountViewProps) {
  const words = strings.home;
  const [confirm, setConfirm] = useState(confirmOpen ?? false);
  return (
    <Screen title={title}>
      {children}
      <View>
        <Text variant="label" tone="textMuted" style={styles.section}>
          {words.account}
        </Text>
        <Row title={name ?? strings.appName} icon={UserRound} />
        <Row
          title={words.signOut}
          icon={LogOut}
          destructive
          last
          onPress={() => setConfirm(true)}
        />
      </View>
      <Sheet visible={confirm} onClose={() => setConfirm(false)} title={words.signOutConfirm}>
        <View style={styles.actions}>
          <Button label={words.signOut} destructive onPress={onSignOut} loading={signingOut} />
          <Button
            label={words.signOutCancel}
            variant="secondary"
            onPress={() => setConfirm(false)}
          />
        </View>
      </Sheet>
    </Screen>
  );
}

export function AccountScreen({ title, children }: { title: string; children?: ReactNode }) {
  const name = useCurrentName();
  const signOut = useSignOut();
  return (
    <AccountView
      title={title}
      name={name}
      onSignOut={() => signOut.mutate()}
      signingOut={signOut.isPending}
    >
      {children}
    </AccountView>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: space(1) },
  actions: { gap: space(3) },
});
