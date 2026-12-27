// Deleting the family account: what goes, that it cannot be undone, and a typed confirmation.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useHasSecondStep, useWhatsappNamed } from '@/features/auth';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import {
  Button,
  Card,
  Input,
  Notice,
  Screen,
  Text,
  colors,
  radius,
  space,
  toast,
  type ErrorWords,
} from '@/ui';
import { useDeleteFamily } from '../hooks/useSettings';
import { isDeleteConfirmed } from '../model/legal';

const words = strings.settings.delete;

export interface DeleteFamilyViewProps {
  /** WhatsApp is named only while it is offered or the parent has a number (W170). */
  whatsapp: boolean;
  /** False for a parent while parents have no second step; default true. */
  secondStep?: boolean;
  onDelete: () => void;
  deleting: boolean;
  error: ErrorWords | null;
  onBack: () => void;
  initialTyped?: string;
}

export function DeleteFamilyView(props: DeleteFamilyViewProps) {
  const [typed, setTyped] = useState(props.initialTyped ?? '');
  const ready = isDeleteConfirmed(typed);
  return (
    <Screen
      testID="delete-family"
      title={words.title}
      subtitle={words.subtitle}
      onBack={props.onBack}
      footer={
        <Button
          label={words.submit}
          destructive
          onPress={props.onDelete}
          disabled={!ready}
          loading={props.deleting}
        />
      }
    >
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      <Card>
        <Text variant="label" tone="textMuted">
          {words.lose}
        </Text>
        {words.points(props.whatsapp, props.secondStep ?? true).map((point) => (
          <View key={point} style={styles.point}>
            <View style={styles.dot} />
            <Text variant="body" style={styles.flex}>
              {point}
            </Text>
          </View>
        ))}
      </Card>
      <Notice tone="danger" message={words.cannotUndo} />
      <Input
        label={words.type}
        hint={words.typeHint}
        value={typed}
        onChangeText={setTyped}
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        returnKeyType="done"
      />
    </Screen>
  );
}

export function DeleteFamilyScreen() {
  const router = useRouter();
  const remove = useDeleteFamily();
  const whatsapp = useWhatsappNamed();
  const secondStep = useHasSecondStep();
  return (
    <DeleteFamilyView
      whatsapp={whatsapp}
      secondStep={secondStep}
      deleting={remove.isPending}
      error={remove.error ? showError(remove.error) : null}
      onBack={() => router.back()}
      onDelete={() =>
        remove.mutate(undefined, { onSuccess: () => toast.show(words.deleted, 'success') })
      }
    />
  );
}

const styles = StyleSheet.create({
  point: { flexDirection: 'row', alignItems: 'flex-start', gap: space(3) },
  dot: {
    width: 6,
    height: 6,
    marginTop: space(2),
    borderRadius: radius.round,
    backgroundColor: colors.danger,
  },
  flex: { flex: 1 },
});
