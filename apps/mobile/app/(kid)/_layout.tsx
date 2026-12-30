import { Stack } from 'expo-router';
import { SubmitOutboxHost } from '@/features/assessments';
import { RoleGroupGuard } from '@/features/auth';
import { PushHost } from '@/features/inbox';
import { ProgressOutboxHost } from '@/features/learn';
import { ReminderHost } from '@/features/reminder';

export default function KidLayout() {
  return (
    <RoleGroupGuard group="kid">
      <Stack screenOptions={{ headerShown: false }} />
      <PushHost role="kid" />
      <SubmitOutboxHost />
      <ProgressOutboxHost />
      <ReminderHost />
    </RoleGroupGuard>
  );
}
