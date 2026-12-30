import { useRouter } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { ChartLine, PenLine, PlayCircle } from '@/ui/icons';
import { StyleSheet, View } from 'react-native';
import { env } from '@/lib/env';
import { strings } from '@/strings';
import { Button, Hero, Icon, Notice, Screen, Text, colors, layout, radius, space } from '@/ui';
import { BrandMark } from '../components/BrandMark';
import { ROUTES } from '../model/route';

const POINT_ICONS: readonly LucideIcon[] = [PlayCircle, PenLine, ChartLine];

export interface WelcomeViewProps {
  configured: boolean;
  onCreateAccount: () => void;
  onSignIn: () => void;
}

export function WelcomeView({ configured, onCreateAccount, onSignIn }: WelcomeViewProps) {
  const words = strings.auth.welcome;
  return (
    <Screen
      testID="welcome"
      hero={
        <Hero>
          <BrandMark />
          <Text variant="display" tone="onInk" style={styles.tagline}>
            {words.tagline}
          </Text>
        </Hero>
      }
      footer={
        <>
          <Button label={words.createAccount} onPress={onCreateAccount} />
          <Button label={words.signIn} variant="secondary" onPress={onSignIn} />
        </>
      }
    >
      <View>
        {words.points.map((point, index) => (
          <View
            key={point}
            style={[styles.point, index < words.points.length - 1 && styles.divider]}
          >
            <View style={styles.iconRing}>
              <Icon icon={POINT_ICONS[index] ?? PlayCircle} size={20} />
            </View>
            <Text variant="bodyLarge" style={styles.pointText}>
              {point}
            </Text>
          </View>
        ))}
      </View>
      {configured ? null : <Notice message={words.notConfigured} />}
    </Screen>
  );
}

export function WelcomeScreen() {
  const router = useRouter();
  return (
    <WelcomeView
      configured={env.supabase !== null}
      onCreateAccount={() => router.push(ROUTES.signUp)}
      onSignIn={() => router.push(ROUTES.signIn)}
    />
  );
}

const styles = StyleSheet.create({
  tagline: { marginTop: space(10) },
  point: { flexDirection: 'row', alignItems: 'center', gap: space(4), paddingVertical: space(4) },
  divider: { borderBottomWidth: layout.hairline, borderBottomColor: colors.line },
  iconRing: {
    width: 40,
    height: 40,
    borderRadius: radius.round,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointText: { flex: 1 },
});
