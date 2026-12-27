// "Add a file": a PDF or an image from the phone, or a link; for which lesson; for a class or one
// kid; and a note. Plain props, so the gallery shows every state; the teacher's route wires it.
import { Presentation } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  Notice,
  Screen,
  Segmented,
  Skeleton,
  SkeletonGroup,
  space,
  type ErrorWords,
} from '@/ui';
import { ChoiceSheet } from '../components/ChoiceSheet';
import { FileField, SelectField } from '../components/Fields';
import type { PickedFile } from '../model/files';
import {
  attachErrors,
  emptyAttachValues,
  toAttachRequest,
  type AttachErrors,
  type AttachMode,
  type AttachRequest,
  type AttachValues,
} from '../model/form';
import {
  lessonChoices,
  lessonLabel,
  parseTargetKey,
  targetChoices,
  targetKey,
  targetLabel,
  type LessonGroup,
  type TargetClass,
} from '../model/options';

const words = strings.attachments.form;

export interface AddAttachmentViewProps {
  lessons: ViewState<LessonGroup[]>;
  classes: ViewState<TargetClass[]>;
  initial?: Partial<AttachValues>;
  onPick: () => Promise<PickedFile | null>;
  onSubmit: (request: AttachRequest) => void;
  sending: boolean;
  /** A failure from the server, in the user's words. */
  serverError: ErrorWords | null;
  onRetry: () => void;
  onBack: () => void;
  /** Gallery states: errors shown at once, a sheet open. */
  validateOnMount?: boolean;
  initialSheet?: 'lesson' | 'target' | null;
}

const MODES = [
  { value: 'file' as const, label: words.mode.file },
  { value: 'link' as const, label: words.mode.link },
];

function errorText(errors: AttachErrors, field: keyof AttachErrors): string | undefined {
  const problem = errors[field];
  return problem ? words.errors[problem] : undefined;
}

/** The starting values, without a lesson or a target the teacher cannot choose. */
function startFrom(
  initial: Partial<AttachValues> | undefined,
  lessons: LessonGroup[],
  classes: TargetClass[],
): AttachValues {
  const values = emptyAttachValues(initial);
  const words = { everyone: () => '', kidIn: () => '' };
  return {
    ...values,
    lessonId: lessonLabel(lessons, values.lessonId) === null ? null : values.lessonId,
    target: targetLabel(classes, values.target, words) === null ? null : values.target,
  };
}

function FormBody(
  props: Omit<AddAttachmentViewProps, 'lessons' | 'classes'> & {
    lessons: LessonGroup[];
    classes: TargetClass[];
  },
) {
  const { lessons, classes, onPick } = props;
  const [values, setValues] = useState<AttachValues>(() =>
    startFrom(props.initial, lessons, classes),
  );
  const [sheet, setSheet] = useState(props.initialSheet ?? null);
  const [touched, setTouched] = useState<Set<keyof AttachErrors>>(new Set());
  const [showAll, setShowAll] = useState(props.validateOnMount ?? false);
  const errors = attachErrors(values);
  const shown = (field: keyof AttachErrors) =>
    showAll || touched.has(field) ? errorText(errors, field) : undefined;
  const set = (patch: Partial<AttachValues>) => setValues((v) => ({ ...v, ...patch }));
  const touch = (field: keyof AttachErrors) => setTouched((t) => new Set(t).add(field));

  const pick = async () => {
    const file = await onPick();
    if (file) {
      set({ file });
      touch('file');
    }
  };
  const submit = () => {
    setShowAll(true);
    const request = toAttachRequest(values);
    if (request) props.onSubmit(request);
  };
  const targetWords = { everyone: words.everyone, kidIn: words.kidIn, kidCount: words.kidCount };

  return (
    <Screen
      title={words.title}
      subtitle={words.subtitle}
      onBack={props.onBack}
      testID="add-attachment"
      footer={
        <Button
          label={values.mode === 'file' ? words.addFile : words.addLink}
          onPress={submit}
          loading={props.sending}
          testID="add-attachment-submit"
        />
      }
    >
      <Segmented
        options={MODES}
        value={values.mode}
        onChange={(mode: AttachMode) => set({ mode })}
        accessibilityLabel={words.mode.label}
      />
      <View style={styles.fields}>
        {values.mode === 'file' ? (
          <FileField file={values.file} onPick={() => void pick()} error={shown('file')} />
        ) : (
          <Input
            label={words.link}
            hint={words.linkHint}
            error={shown('url')}
            value={values.url}
            onChangeText={(url) => set({ url })}
            onBlur={() => touch('url')}
            placeholder="https://"
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="url"
            textContentType="URL"
            testID="attachment-link"
          />
        )}
        <SelectField
          label={words.lesson}
          value={lessonLabel(lessons, values.lessonId)}
          placeholder={words.chooseLesson}
          onPress={() => setSheet('lesson')}
          error={shown('lesson')}
          testID="choose-lesson"
        />
        <SelectField
          label={words.who}
          value={targetLabel(classes, values.target, targetWords)}
          placeholder={words.chooseWho}
          onPress={() => setSheet('target')}
          error={shown('target')}
          testID="choose-target"
        />
        <Input
          label={words.note}
          hint={words.noteHint}
          error={shown('note')}
          value={values.note}
          onChangeText={(note) => set({ note })}
          onBlur={() => touch('note')}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          testID="attachment-note"
        />
        {props.serverError ? <Notice tone="danger" message={props.serverError} /> : null}
      </View>
      <ChoiceSheet
        visible={sheet === 'lesson'}
        title={words.chooseLesson}
        groups={lessonChoices(lessons)}
        selected={values.lessonId}
        onChoose={(lessonId) => {
          set({ lessonId });
          touch('lesson');
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />
      <ChoiceSheet
        visible={sheet === 'target'}
        title={words.chooseWho}
        description={words.whoHint}
        groups={targetChoices(classes, targetWords)}
        selected={values.target ? targetKey(values.target) : null}
        onChoose={(key) => {
          set({ target: parseTargetKey(key) });
          touch('target');
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />
    </Screen>
  );
}

export function AddAttachmentView(props: AddAttachmentViewProps) {
  const { lessons, classes, onBack, onRetry } = props;
  const failed = lessons.status === 'error' ? lessons : classes.status === 'error' ? classes : null;
  if (failed) {
    return (
      <Screen title={words.title} onBack={onBack}>
        <ErrorState
          message={failed.offline ? undefined : failed.message}
          offline={failed.offline}
          onRetry={onRetry}
          retrying={failed.retrying}
        />
      </Screen>
    );
  }
  if (lessons.status !== 'ready' || classes.status !== 'ready') {
    return (
      <Screen title={words.title} subtitle={words.subtitle} onBack={onBack}>
        <SkeletonGroup>
          <Skeleton height={44} radius={14} />
          <Skeleton height={168} radius={20} />
          <Skeleton height={52} radius={14} />
          <Skeleton height={52} radius={14} />
        </SkeletonGroup>
      </Screen>
    );
  }
  if (classes.data.length === 0 || lessons.data.length === 0) {
    const empty = classes.data.length === 0 ? words.noClasses : words.noLessons;
    return (
      <Screen title={words.title} onBack={onBack}>
        <EmptyState icon={Presentation} {...empty} actionLabel={words.back} onAction={onBack} />
      </Screen>
    );
  }
  return <FormBody {...props} lessons={lessons.data} classes={classes.data} />;
}

const styles = StyleSheet.create({
  fields: { gap: space(6) },
});
