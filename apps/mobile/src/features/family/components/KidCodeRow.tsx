// The code on show for a child, on the child's page: the time it has left, then how it ended.
import { KeyRound } from '@/ui/icons';
import { formatClock } from '@/lib/format';
import { strings } from '@/strings';
import { Notice, Row } from '@/ui';
import { useKidCode, type KidCode } from '../hooks/useKidCode';
import { secondsLeft } from '../model/deviceCode';

const words = strings.family.device;

export function KidCodeRowView({
  name,
  code: { issued, state, now },
  onOpen,
}: {
  name: string;
  code: KidCode;
  onOpen: () => void;
}) {
  if (state === 'used') return <Notice tone="success" message={words.signedIn(name)} />;
  if (state === 'expired') return <Notice tone="danger" message={words.expired(name)} />;
  if (!issued) return null;
  return (
    <Row
      icon={KeyRound}
      title={words.code}
      subtitle={words.waiting(name)}
      value={formatClock(secondsLeft(issued, now))}
      accessibilityHint={words.openHint}
      onPress={onOpen}
      last
      testID="kid-code-row"
    />
  );
}

export function KidCodeRow({
  kidId,
  ...rest
}: {
  kidId: string;
  name: string;
  onOpen: () => void;
}) {
  return <KidCodeRowView {...rest} code={useKidCode(kidId)} />;
}
