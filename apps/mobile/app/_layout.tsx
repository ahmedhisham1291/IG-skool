import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/features/auth';
import { OutlineAheadHost } from '@/features/learn';
import { useDeviceIntegrityWarning } from '@/lib/deviceIntegrity';
import { logger } from '@/lib/logger';
import { startMonitoring } from '@/lib/monitoring';
import { ObserveInteractiveMarker, ObserveRoot, startObserve } from '@/lib/observe';
import { queryClient } from '@/lib/queryClient';
import { useScreenProtection } from '@/lib/screenProtection';
import '@/slots';
import { useFollowPhone } from '@/features/appearance';
import { strings } from '@/strings';
import { CircleAlert } from '@/ui/icons';
import { EmptyState, Screen, ToastHost, colors, fontAssets, isDark } from '@/ui';

startMonitoring();
startObserve();

/** What the navigator draws behind and between screens. */
const navigation = {
  ...DefaultTheme,
  dark: isDark,
  colors: {
    ...DefaultTheme.colors,
    background: colors.paper,
    card: colors.surface,
    text: colors.text,
    border: colors.line,
  },
};

function RootLayout() {
  useFollowPhone();
  useScreenProtection();
  useDeviceIntegrityWarning();
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: colors.ink }} />;
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <OutlineAheadHost />
          <ThemeProvider value={navigation}>
            <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
          </ThemeProvider>
          <ToastHost />
          <ObserveInteractiveMarker />
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

export default ObserveRoot.wrap(RootLayout);

/** The global error boundary: what happened and Try again. Never a stack trace. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    logger.error('Unhandled render error', { name: error.name });
  }, [error]);
  return (
    <SafeAreaProvider>
      <Screen>
        <EmptyState
          icon={CircleAlert}
          title={strings.boundary.title}
          body={strings.boundary.body}
          actionLabel={strings.boundary.retry}
          onAction={() => void retry()}
          primary
        />
      </Screen>
    </SafeAreaProvider>
  );
}
