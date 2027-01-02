import { Stack } from 'expo-router';
import { RoleGroupGuard } from '@/features/auth';
import { PushHost } from '@/features/inbox';
import { TourHost } from '@/features/tour';

export default function ParentLayout() {
  return (
    <RoleGroupGuard group="parent">
      <TourHost role="parent">
        <Stack screenOptions={{ headerShown: false }} />
      </TourHost>
      <PushHost role="parent" />
    </RoleGroupGuard>
  );
}
