import { useRouter } from 'expo-router';
import { LogOut, ShieldCheck, UserRound } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SECURITY_ROUTES, useCurrentName, useSignOut } from '@/features/auth';
import { strings } from '@/strings';
import { Button, Row, Screen, Sheet, Text, space } from '@/ui';

export interface AccountViewProps {
  title: string;
  name: string | null;
  onSignOut: () => void;
  signingOut: boolean;
  /** Parents and teachers: password, second step and sessions (W24). */
  onSecurity?: () => void;
  /** A kid: the confirmation says a new code from the parent is needed to come back. */
  kid?: boolean;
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
  onSecurity,
  kid = false,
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
        {onSecurity ? <Row title={words.security} icon={ShieldCheck} onPress={onSecurity} /> : null}
        <Row title={words.signOut} icon={LogOut} last onPress={() => setConfirm(true)} />
      </View>
      <Sheet
        visible={confirm}
        onClose={() => setConfirm(false)}
        title={kid ? words.kidSignOutConfirm : words.signOutConfirm}
        description={kid ? words.kidSignOutBody : undefined}
      >
        <View style={styles.actions}>
          <Button label={words.signOut} onPress={onSignOut} loading={signingOut} />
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

export function AccountScreen({
  title,
  security = false,
  kid = false,
  children,
}: {
  title: string;
  security?: boolean;
  kid?: boolean;
  children?: ReactNode;
}) {
  const router = useRouter();
  const name = useCurrentName();
  const signOut = useSignOut();
  return (
    <AccountView
      title={title}
      name={name}
      onSignOut={() => signOut.mutate()}
      signingOut={signOut.isPending}
      onSecurity={security ? () => router.push(SECURITY_ROUTES.security) : undefined}
      kid={kid}
    >
      {children}
    </AccountView>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: space(1) },
  actions: { gap: space(3) },
});
