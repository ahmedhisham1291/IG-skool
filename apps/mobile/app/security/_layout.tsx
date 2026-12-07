import { Stack } from 'expo-router';
import { SecurityGuard } from '@/features/auth';

export default function SecurityLayout() {
  return (
    <SecurityGuard>
      <Stack screenOptions={{ headerShown: false }} />
    </SecurityGuard>
  );
}
