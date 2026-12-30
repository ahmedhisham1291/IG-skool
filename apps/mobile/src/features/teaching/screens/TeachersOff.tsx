// What a teacher's account that still exists sees while `feature.teachers` is off
// (docs/adr/0124): nothing about classes, and the way to sign out.
import { UserRound } from '@/ui/icons';
import { AccountScreen } from '@/features/home';
import { strings } from '@/strings';
import { EmptyState } from '@/ui';

export function TeachersOffNotice() {
  return <EmptyState icon={UserRound} {...strings.teaching.classes.hidden} />;
}

export function TeachersOff() {
  return (
    <AccountScreen title={strings.home.account}>
      <TeachersOffNotice />
    </AccountScreen>
  );
}
