// The parent's Settings tab: profile and security, children, notifications, legal pages,
// sign-out, and deleting the family.
import { useRouter, type Href } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { FileText, LogOut, ShieldCheck, Trash2, UserRound, Users } from '@/ui/icons';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useCurrentName, useHasSecondStep, useSignOut, useWhatsappNamed } from '@/features/auth';
import { familyRoutes } from '@/features/family';
import { AppearanceSection } from '@/features/appearance';
import { NotificationSettingsSection } from '@/features/inbox';
import { ReplayTourRow } from '@/features/tour';
import { strings } from '@/strings';
import { Button, Row, Screen, Sheet, Text, space } from '@/ui';
import { useLegalLinks } from '../hooks/useSettings';
import type { LegalPage } from '@/lib/legal';

const words = strings.settings;

export const settingsRoutes = {
  security: '/parent/security' as Href,
  deleteFamily: '/parent/delete-family' as Href,
};

export interface SettingsViewProps {
  name: string | null;
  /** WhatsApp is named only while it is offered or the parent has a number (W170). */
  whatsapp: boolean;
  /** False for a parent while parents have no second step; default true. */
  secondStep?: boolean;
  notifications: ReactNode;
  appearance?: ReactNode;
  /** The line that brings the tour back. */
  tour?: ReactNode;
  legalPages: readonly LegalPage[];
  onLegal: (page: LegalPage) => void;
  onSecurity: () => void;
  onChildren: () => void;
  onSignOut: () => void;
  signingOut: boolean;
  onDeleteFamily: () => void;
  /** Open the sign-out confirmation at once (gallery). */
  confirmOpen?: boolean;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="label" tone="textMuted">
        {title}
      </Text>
      <View>{children}</View>
    </View>
  );
}

const LEGAL: Record<LegalPage, { label: string; icon: LucideIcon }> = {
  privacy: { label: words.privacy, icon: FileText },
  terms: { label: words.terms, icon: FileText },
};

export function SettingsView(props: SettingsViewProps) {
  const [confirm, setConfirm] = useState(props.confirmOpen ?? false);
  const home = strings.home;
  return (
    <Screen testID="settings" title={words.title}>
      <Section title={words.profile}>
        <Row title={props.name ?? strings.appName} icon={UserRound} />
        <Row
          title={words.security}
          subtitle={words.securityHint(props.whatsapp, props.secondStep ?? true)}
          icon={ShieldCheck}
          onPress={props.onSecurity}
        />
        <Row title={words.children} icon={Users} onPress={props.onChildren} last />
      </Section>
      {props.notifications}
      {props.appearance}
      {props.tour}
      {props.legalPages.length > 0 ? (
        <Section title={words.legal}>
          {props.legalPages.map((page, i) => (
            <Row
              key={page}
              title={LEGAL[page].label}
              icon={LEGAL[page].icon}
              onPress={() => props.onLegal(page)}
              last={i === props.legalPages.length - 1}
            />
          ))}
        </Section>
      ) : null}
      <Section title={words.account}>
        <Row title={home.signOut} icon={LogOut} onPress={() => setConfirm(true)} />
        <Row
          title={words.deleteFamily}
          icon={Trash2}
          destructive
          last
          onPress={props.onDeleteFamily}
        />
      </Section>
      <Sheet visible={confirm} onClose={() => setConfirm(false)} title={home.signOutConfirm}>
        <View style={styles.actions}>
          <Button label={home.signOut} onPress={props.onSignOut} loading={props.signingOut} />
          <Button
            label={home.signOutCancel}
            variant="secondary"
            onPress={() => setConfirm(false)}
          />
        </View>
      </Sheet>
    </Screen>
  );
}

export function SettingsScreen() {
  const router = useRouter();
  const name = useCurrentName();
  const whatsapp = useWhatsappNamed();
  const secondStep = useHasSecondStep();
  const signOut = useSignOut();
  const legal = useLegalLinks();
  return (
    <SettingsView
      name={name}
      whatsapp={whatsapp}
      secondStep={secondStep}
      appearance={<AppearanceSection />}
      tour={<ReplayTourRow role="parent" />}
      notifications={<NotificationSettingsSection role="parent" />}
      legalPages={legal.pages}
      onLegal={legal.open}
      onSecurity={() => router.push(settingsRoutes.security)}
      onChildren={() => router.push(familyRoutes.kids)}
      onSignOut={() => signOut.mutate()}
      signingOut={signOut.isPending}
      onDeleteFamily={() => router.push(settingsRoutes.deleteFamily)}
    />
  );
}

const styles = StyleSheet.create({
  section: { gap: space(1) },
  actions: { gap: space(3) },
});
