// The guardian consent, read and accepted once before each child is added. The words come
// from the server (`consent.guardian`); without them no child can be added.
import type { GuardianConsent } from '@ig-skool/shared';
import { ShieldCheck } from '@/ui/icons';
import { StyleSheet, View } from 'react-native';
import type { ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Button,
  Card,
  Checkbox,
  ErrorState,
  Icon,
  Notice,
  Screen,
  SkeletonGroup,
  SkeletonText,
  Text,
  colors,
  layout,
  space,
} from '@/ui';
import { consentParagraphs } from '../model/consent';

const words = strings.family.consent;

export interface ConsentStepProps {
  state: ViewState<GuardianConsent>;
  accepted: boolean;
  /** The words changed while the parent was adding the child: they read them again. */
  changed?: boolean;
  onToggle: () => void;
  onContinue: () => void;
  onRetry: () => void;
  onBack: () => void;
}

export function ConsentStep({
  state,
  accepted,
  changed = false,
  onToggle,
  onContinue,
  onRetry,
  onBack,
}: ConsentStepProps) {
  const consent = state.status === 'ready' ? state.data : null;
  return (
    <Screen
      testID="add-kid-consent"
      title={words.title}
      subtitle={words.subtitle}
      onBack={onBack}
      footer={
        consent ? (
          <Button label={words.continue} onPress={onContinue} disabled={!accepted} />
        ) : undefined
      }
    >
      {changed && consent ? <Notice message={words.changed} /> : null}
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <SkeletonText lines={4} />
          <SkeletonText lines={3} />
        </SkeletonGroup>
      ) : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.offline ? undefined : words.unavailable}
          offline={state.offline}
          onRetry={onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {consent ? <ConsentBody consent={consent} accepted={accepted} onToggle={onToggle} /> : null}
    </Screen>
  );
}

function ConsentBody({
  consent,
  accepted,
  onToggle,
}: {
  consent: GuardianConsent;
  accepted: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <Card>
        {consentParagraphs(consent.text).map((paragraph, i) => (
          <View key={i} style={[styles.point, i > 0 && styles.divider]}>
            <Icon icon={ShieldCheck} tone="brassText" size={20} />
            <Text variant="body" style={styles.flex}>
              {paragraph}
            </Text>
          </View>
        ))}
      </Card>
      <Text variant="caption" tone="textMuted">
        {words.version(consent.version)}
      </Text>
      <Checkbox label={words.accept} checked={accepted} onToggle={onToggle} />
    </>
  );
}

const styles = StyleSheet.create({
  point: { flexDirection: 'row', gap: space(3), paddingVertical: space(3) },
  divider: { borderTopWidth: layout.hairline, borderTopColor: colors.line },
  flex: { flex: 1 },
});
