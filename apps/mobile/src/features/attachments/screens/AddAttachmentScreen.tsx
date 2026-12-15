// The teacher's "Add a file" route: starts from the lesson, class or kid in the address, sends
// the file or link, and goes back with a toast.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { idParam } from '@/lib/routeParams';
import { toViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { toast } from '@/ui';
import { useAttachOptions } from '../hooks/useAttachOptions';
import { addErrorMessage, useAddAttachment } from '../hooks/useAttachments';
import { usePickedFile } from '../hooks/usePickedFile';
import type { AttachTarget, AttachValues } from '../model/form';
import { AddAttachmentView } from './AddAttachmentView';

/** The values to start from, from untrusted route parameters. */
export function startValues(params: {
  lesson?: string | string[];
  class?: string | string[];
  kid?: string | string[];
}): Partial<AttachValues> {
  const classId = idParam(params.class);
  const kidId = idParam(params.kid);
  const target: AttachTarget | null = kidId
    ? { kind: 'kid', id: kidId }
    : classId
      ? { kind: 'class', id: classId }
      : null;
  return { lessonId: idParam(params.lesson), target };
}

export function AddAttachmentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ lesson?: string; class?: string; kid?: string }>();
  const { lessons, classes } = useAttachOptions();
  const add = useAddAttachment();
  const pick = usePickedFile();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/teacher'));
  return (
    <AddAttachmentView
      lessons={toViewState(lessons)}
      classes={toViewState(classes)}
      initial={startValues(params)}
      onPick={pick}
      onSubmit={(request) =>
        add.mutate(request, {
          onSuccess: () => {
            const words = strings.attachments.form;
            toast.show(request.mode === 'file' ? words.addedFile : words.addedLink, 'success');
            back();
          },
        })
      }
      sending={add.isPending}
      serverError={add.error ? addErrorMessage(add.error) : null}
      onRetry={() => {
        void lessons.refetch();
        void classes.refetch();
      }}
      onBack={back}
    />
  );
}
