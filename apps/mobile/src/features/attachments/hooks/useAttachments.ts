// Server state of attachments: the lists, opening one, and adding one.
import { isAppError, type Attachment, type ShownError } from '@ig-skool/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { DetailedError, showError } from '@/lib/errors';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { toast } from '@/ui';
import {
  addFile,
  addLink,
  fetchAttachments,
  fetchFileBytes,
  fetchOpenLink,
  readPickedFile,
  removeAttachment,
  type AttachmentFilter,
} from '../api/attachments';
import { discardPickedFile, openInBrowser } from '../api/device';
import { attachmentKeys } from '../api/keys';
import {
  checkFileBytes,
  checkPickedFile,
  safeLink,
  viewerUrl,
  type FileProblem,
} from '../model/files';
import type { AttachRequest } from '../model/form';
import type { ListedAttachment } from '../model/listed';
import { openedFile, viewableType, type OpenedFile } from '../model/viewer';

export function useAttachments(filter: AttachmentFilter, enabled = true) {
  return useQuery({
    queryKey: attachmentKeys.list(filter),
    queryFn: () => fetchAttachments(filter),
    enabled,
  });
}

/** Opens a link in the person's browser, after the shared https check. */
export async function openLink(a: Pick<Attachment, 'id' | 'url'>): Promise<void> {
  const link = safeLink(a.url);
  if (!link) throw new DetailedError('link');
  await openInBrowser(link);
}

/**
 * The file to show in the in-app viewer: a fresh signed link on every open, then the bytes,
 * checked against the stated type. Nothing is written to a file (docs/adr/0084).
 */
export async function loadFile(a: Pick<Attachment, 'id' | 'content_type'>): Promise<OpenedFile> {
  const type = viewableType(a.content_type);
  if (!type) throw new DetailedError('type');
  const url = viewerUrl(await fetchOpenLink(a.id));
  if (!url) throw new DetailedError('link');
  const file = openedFile(await fetchFileBytes(url), type);
  if (!file) throw new DetailedError('type');
  return file;
}

/**
 * The open file's bytes. Kept while the viewer shows them and dropped from memory as soon as it
 * closes (no cache time); never read again by themselves while open.
 */
export function useOpenedFile(a: Pick<Attachment, 'id' | 'content_type'> | null) {
  return useQuery({
    queryKey: attachmentKeys.file(a?.id ?? ''),
    queryFn: () => loadFile(a ?? { id: '', content_type: null }),
    enabled: a !== null,
    gcTime: 0,
    staleTime: Infinity,
    retry: false,
  });
}

/** The viewer's state, with a file that would not open in the viewer's own words. */
export function openedFileState(query: ReturnType<typeof useOpenedFile>): ViewState<OpenedFile> {
  const state = toViewState(query);
  if (state.status === 'error' && query.error instanceof DetailedError)
    return {
      ...state,
      message: showError(query.error, { message: strings.attachments.openFailed }),
    };
  return state;
}

/**
 * Opening from a list: a link goes to the browser (a toast when it fails); a file opens in the
 * in-app viewer, under the app's screenshot block, never in the system browser.
 */
export function useOpenAttachment() {
  const [viewing, setViewing] = useState<ListedAttachment | null>(null);
  const mutation = useMutation({
    mutationFn: openLink,
    onError: (error) => {
      const own = error instanceof DetailedError;
      const message = own ? strings.attachments.openFailed : undefined;
      toast.show(showError(error, { message }), 'danger');
    },
  });
  return {
    open: (a: ListedAttachment) => (a.kind === 'link' ? mutation.mutate(a) : setViewing(a)),
    openingId: mutation.isPending ? (mutation.variables?.id ?? null) : null,
    viewing,
    close: () => setViewing(null),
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

/** Checks a picked file again on its bytes, then adds it; or adds a link. The picker's copy of
 * the file is deleted once it was sent; after a failure it stays, so Add can try again. */
export async function sendAttachment(request: AttachRequest): Promise<Attachment> {
  if (request.mode === 'link') return addLink(request.scope, request.url, request.note);
  const check = checkPickedFile(request.file);
  if (!check.ok) throw new DetailedError(check.problem);
  const bytes = await readPickedFile(request.file.uri);
  const problem = checkFileBytes(bytes, check.type);
  if (problem) throw new DetailedError(problem);
  const added = await addFile(
    request.scope,
    { name: check.name, type: check.type, bytes },
    request.note,
  );
  discardPickedFile(request.file.uri);
  return added;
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
export function addErrorMessage(error: unknown): ShownError {
  return showError(error, { message: ownWords(error) });
}

function ownWords(error: unknown): string | undefined {
  const words = strings.attachments.form.errors;
  if (error instanceof DetailedError && isFileProblem(error.detail)) return words[error.detail];
  if (isAppError(error) && error.code === 'rate_limited') return words.limit;
  if (isAppError(error) && error.code === 'forbidden') return words.forbidden;
  if (isAppError(error) && error.code === 'bad_request') return words.rejected;
  return undefined;
}
