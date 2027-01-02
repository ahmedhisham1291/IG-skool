import { Stack } from 'expo-router';
import { SubmitOutboxHost } from '@/features/assessments';
import { RoleGroupGuard } from '@/features/auth';
import { PushHost } from '@/features/inbox';
import { ProgressOutboxHost } from '@/features/learn';
import { ReminderHost } from '@/features/reminder';
import { TourHost } from '@/features/tour';

export default function KidLayout() {
  return (
    <RoleGroupGuard group="kid">
      <TourHost role="kid">
        <Stack screenOptions={{ headerShown: false }} />
      </TourHost>
      <PushHost role="kid" />
      <SubmitOutboxHost />
      <ProgressOutboxHost />
      <ReminderHost />
    </RoleGroupGuard>
  );
}
