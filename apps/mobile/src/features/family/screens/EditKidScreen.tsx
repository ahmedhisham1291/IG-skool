// Change a child's first name and school year (update-kid). The year decides which lessons the
// child sees (adr 0033).
import type { SchoolYear } from '@ig-skool/shared';
import { Controller } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useZodForm } from '@/features/auth';
import { showError } from '@/lib/errors';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Button,
  ErrorState,
  Input,
  Notice,
  Screen,
  Skeleton,
  SkeletonGroup,
  space,
  toast,
  type ErrorWords,
} from '@/ui';
import { KidGate } from '../components/KidGate';
import { SchoolYearPicker } from '../components/SchoolYearPicker';
import { useBack } from '../hooks/useBack';
import { useKid, useKidSchoolYear } from '../hooks/useFamily';
import { useUpdateKid } from '../hooks/useKidActions';
import { familyRoutes } from '../model/routes';
import { editKidSchema, type EditKidValues } from '../model/schemas';

const words = strings.family.form;

export interface EditKidViewProps {
  firstName: string;
  schoolYear: ViewState<SchoolYear>;
  onRetry: () => void;
  onSubmit: (values: EditKidValues) => void;
  submitting: boolean;
  error: ErrorWords | null;
  onBack: () => void;
  validateOnMount?: boolean;
}

export function EditKidView(props: EditKidViewProps) {
  const { schoolYear } = props;
  if (schoolYear.status === 'ready') return <EditKidForm {...props} year={schoolYear.data} />;
  return (
    <Screen testID="edit-kid" title={words.editTitle} onBack={props.onBack}>
      {schoolYear.status === 'error' ? (
        <ErrorState
          message={schoolYear.message}
          offline={schoolYear.offline}
          onRetry={props.onRetry}
          retrying={schoolYear.retrying}
        />
      ) : (
        <SkeletonGroup>
          <Skeleton height={52} radius={14} />
          <Skeleton height={52} radius={14} />
        </SkeletonGroup>
      )}
    </Screen>
  );
}

function EditKidForm(props: EditKidViewProps & { year: SchoolYear }) {
  const form = useZodForm(
    editKidSchema,
    { firstName: props.firstName, schoolYear: props.year },
    props.validateOnMount,
  );
  const errors = form.formState.errors;
  const submit = () => void form.handleSubmit(props.onSubmit)();
  return (
    <Screen
      testID="edit-kid"
      title={words.editTitle}
      onBack={props.onBack}
      footer={<Button label={words.save} onPress={submit} loading={props.submitting} />}
    >
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      <View style={styles.form}>
        <Controller
          control={form.control}
          name="firstName"
          render={({ field }) => (
            <Input
              label={words.firstName}
              hint={words.firstNameHint}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.firstName?.message}
              autoCapitalize="words"
              autoCorrect={false}
              autoComplete="off"
              returnKeyType="done"
            />
          )}
        />
        <Controller
          control={form.control}
          name="schoolYear"
          render={({ field }) => (
            <SchoolYearPicker
              value={field.value}
              onChange={field.onChange}
              error={errors.schoolYear?.message}
            />
          )}
        />
      </View>
    </Screen>
  );
}

export function EditKidScreen({ kidId }: { kidId: string }) {
  const back = useBack(familyRoutes.kid(kidId));
  const query = useKid(kidId);
  const year = useKidSchoolYear(kidId);
  const update = useUpdateKid(kidId);
  return (
    <KidGate query={query} onBack={back}>
      {(kid) => (
        <EditKidView
          firstName={kid.display_name ?? ''}
          schoolYear={toViewState(year)}
          onRetry={() => void year.refetch()}
          submitting={update.isPending}
          error={update.error ? showError(update.error) : null}
          onBack={back}
          onSubmit={(values) =>
            update.mutate(values, {
              onSuccess: () => {
                toast.show(words.saved, 'success');
                back();
              },
            })
          }
        />
      )}
    </KidGate>
  );
}

const styles = StyleSheet.create({ form: { gap: space(5) } });
