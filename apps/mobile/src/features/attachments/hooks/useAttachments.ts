// Server state of attachments: the lists, opening one, and adding one.
import { isAppError, type Attachment } from '@ig-skool/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DetailedError } from '@/lib/functions';
import { userMessage } from '@/lib/errors';
import { strings } from '@/strings';
import { toast } from '@/ui';
import {
  addFile,
  addLink,
  fetchAttachments,
  fetchOpenLink,
  readPickedFile,
  removeAttachment,
  type AttachmentFilter,
} from '../api/attachments';
import { openInBrowser, showInViewer } from '../api/device';
import { attachmentKeys } from '../api/keys';
import {
  checkFileBytes,
  checkPickedFile,
  safeLink,
  viewerUrl,
  type FileProblem,
} from '../model/files';
import type { AttachRequest } from '../model/form';

export function useAttachments(filter: AttachmentFilter, enabled = true) {
  return useQuery({
    queryKey: attachmentKeys.list(filter),
    queryFn: () => fetchAttachments(filter),
    enabled,
  });
}

/** Opens a link in the browser, or a file in the in-app viewer through a fresh signed link. */
export async function openAttachment(a: Pick<Attachment, 'id' | 'kind' | 'url'>): Promise<void> {
  if (a.kind === 'link') {
    const link = safeLink(a.url);
    if (!link) throw new DetailedError('link');
    await openInBrowser(link);
    return;
  }
  const url = viewerUrl(await fetchOpenLink(a.id));
  if (!url) throw new DetailedError('link');
  await showInViewer(url);
}

/** Opening state for a list: which row is opening, and a toast when it fails. */
export function useOpenAttachment() {
  const mutation = useMutation({
    mutationFn: openAttachment,
    onError: (error) => {
      const message =
        error instanceof DetailedError ? strings.attachments.openFailed : userMessage(error);
      toast.show(message, 'danger');
    },
  });
  return {
    open: (a: Attachment) => mutation.mutate(a),
    openingId: mutation.isPending ? (mutation.variables?.id ?? null) : null,
  };
}

/** Removes an attachment; every list is read again afterwards. */
export function useRemoveAttachment(onDone: () => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (a: Pick<Attachment, 'id'>) => removeAttachment(a.id),
    onSuccess: () => {
      toast.show(strings.attachments.remove.done, 'success');
      onDone();
      return client.invalidateQueries({ queryKey: attachmentKeys.all });
    },
  });
}

/** Checks a picked file again on its bytes, then adds it; or adds a link. */
export async function sendAttachment(request: AttachRequest): Promise<Attachment> {
  if (request.mode === 'link') return addLink(request.scope, request.url, request.note);
  const check = checkPickedFile(request.file);
  if (!check.ok) throw new DetailedError(check.problem);
  const bytes = await readPickedFile(request.file.uri);
  const problem = checkFileBytes(bytes, check.type);
  if (problem) throw new DetailedError(problem);
  return addFile(request.scope, { name: check.name, type: check.type, bytes }, request.note);
}

/** Adds a file or a link; every list is read again afterwards. */
export function useAddAttachment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: sendAttachment,
    onSuccess: () => client.invalidateQueries({ queryKey: attachmentKeys.all }),
  });
}

function isFileProblem(detail: string): detail is FileProblem {
  return detail === 'type' || detail === 'size' || detail === 'empty';
}

/** What went wrong while adding, in the teacher's words. */
export function addErrorMessage(error: unknown): string {
  const words = strings.attachments.form.errors;
  if (error instanceof DetailedError && isFileProblem(error.detail)) return words[error.detail];
  if (isAppError(error) && error.code === 'rate_limited') return words.limit;
  if (isAppError(error) && error.code === 'forbidden') return words.forbidden;
  if (isAppError(error) && error.code === 'bad_request') return words.rejected;
  return userMessage(error);
}
