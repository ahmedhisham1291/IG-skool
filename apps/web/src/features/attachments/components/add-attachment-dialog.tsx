'use client';

import { displayCode, type ShownError } from '@ig-skool/shared';
import * as React from 'react';

import { shownFailure } from '@/lib/errors';
import { failureOfThrow } from '@/lib/results';
import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/ui/dialog';
import { Field, Input, controlClass } from '@/ui/field';
import { useToast } from '@/ui/toast';
import { uploadToSignedUrl } from '../api/upload';
import { checkFile, cleanFileName } from '../model/file';
import { linkField, noteField } from '../model/schemas';
import type { AddAttachmentActions } from '../model/types';

// Add a file or a link to a lesson: for a class or one kid of it (a "For" choice), or for
// everyone on the lesson (no choice). A file goes in three steps: an upload link from the server,
// the file straight to Storage, then the server checks the stored file and adds the row. What
// was typed stays until it succeeds.

const t = strings.attachments;
const f = t.form;

type Kind = 'file' | 'link';
type Errors = Partial<Record<'file' | 'url' | 'note', string>>;

export interface AddAttachmentValues {
  kind: Kind;
  target: string;
  url: string;
  note: string;
}

export interface TargetOption {
  value: string;
  label: string;
}

interface AddAttachmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The dialog's words: its title, the line under it, and the button that adds. */
  labels: { title: string; body: string; submit: string };
  /** The choices under "For"; none when the attachment is for everyone on the lesson. */
  targets?: readonly TargetOption[];
  actions: AddAttachmentActions;
  /** Gallery and tests: the form's starting values and errors. */
  initial?: Partial<AddAttachmentValues>;
  initialErrors?: Errors;
}

function AddAttachmentDialog(props: AddAttachmentDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-[560px]">
        {props.open ? <AddAttachmentForm {...props} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function AddAttachmentForm({
  labels,
  targets,
  actions,
  onOpenChange,
  initial,
  initialErrors,
}: AddAttachmentDialogProps) {
  const toast = useToast();
  const [values, setValues] = React.useState<AddAttachmentValues>({
    kind: 'file',
    target: targets?.[0]?.value ?? '',
    url: '',
    note: '',
    ...initial,
  });
  const [file, setFile] = React.useState<File | null>(null);
  const [errors, setErrors] = React.useState<Errors>(initialErrors ?? {});
  const [pending, setPending] = React.useState(false);
  const set = (patch: Partial<AddAttachmentValues>) => setValues((v) => ({ ...v, ...patch }));

  function validate(): Errors {
    const next: Errors = {};
    if (!noteField.safeParse(values.note).success) next.note = f.noteTooLong(1000);
    if (values.kind === 'link' && !linkField.safeParse(values.url.trim()).success)
      next.url = f.urlInvalid;
    if (values.kind === 'file') {
      const check = checkFile(file);
      if (!check.ok) next.file = f[check.problem];
    }
    return next;
  }

  function failed({ message, code }: ShownError) {
    toast({ title: t.toasts.failed, description: message, code, tone: 'error' });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const target = values.target;
    const note = values.note.trim();
    setPending(true);
    try {
      let result;
      if (values.kind === 'link') {
        result = await actions.addLink({ url: values.url.trim(), note }, target);
      } else {
        const check = checkFile(file);
        if (!file || !check.ok) return;
        const fileName = cleanFileName(file.name);
        const link = await actions.requestUpload(
          { fileName, contentType: check.contentType, sizeBytes: file.size },
          target,
        );
        if (!link.ok) return failed(shownFailure(link));
        const upload = actions.upload ?? uploadToSignedUrl;
        if (!(await upload(link.data.uploadUrl, file, check.contentType))) {
          return failed({ message: t.toasts.uploadFailed, code: displayCode('upload_failed') });
        }
        result = await actions.addFile(
          { storagePath: link.data.storagePath, fileName, note },
          target,
        );
      }
      if (!result.ok) return failed(shownFailure(result));
      toast({ title: t.toasts.added, tone: 'success' });
      onOpenChange(false);
    } catch (error) {
      failed(shownFailure(failureOfThrow(error)));
    } finally {
      setPending(false);
    }
  }

  return (
    <form noValidate onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>{labels.title}</DialogTitle>
        <DialogDescription>{labels.body}</DialogDescription>
      </DialogHeader>
      <div className="mt-6 flex flex-col gap-5">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-ink type-label">{f.kind}</legend>
          <div className="inline-flex w-fit rounded-control border border-line bg-paper p-1">
            {(['file', 'link'] as const).map((kind) => (
              <label
                key={kind}
                className={cn(
                  'flex min-h-10 cursor-pointer items-center rounded-[10px] px-4 type-button text-[15px] text-text-muted has-focus-visible:outline-2 has-focus-visible:outline-sky-deep',
                  values.kind === kind && 'border border-line bg-surface text-ink',
                )}
              >
                <input
                  type="radio"
                  name="kind"
                  value={kind}
                  checked={values.kind === kind}
                  onChange={() => set({ kind })}
                  className="sr-only"
                />
                {kind === 'file' ? f.kindFile : f.kindLink}
              </label>
            ))}
          </div>
        </fieldset>

        {targets && targets.length > 0 ? (
          <Field label={f.for}>
            {(control) => (
              <select
                className={controlClass}
                {...control}
                value={values.target}
                onChange={(e) => set({ target: e.target.value })}
              >
                {targets.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
        ) : null}

        {values.kind === 'file' ? (
          <Field label={f.file} hint={f.fileHint} error={errors.file}>
            {(control) => (
              <Input
                {...control}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                className="h-auto py-3 file:mr-4 file:rounded-[10px] file:border file:border-line file:bg-paper file:px-3 file:py-1.5 file:text-ink"
                onChange={(e) => {
                  const chosen = e.target.files?.[0] ?? null;
                  setFile(chosen);
                  const check = checkFile(chosen);
                  setErrors((x) => ({ ...x, file: check.ok ? undefined : f[check.problem] }));
                }}
              />
            )}
          </Field>
        ) : (
          <Field label={f.url} hint={f.urlHint} error={errors.url}>
            {(control) => (
              <Input
                {...control}
                type="url"
                inputMode="url"
                autoComplete="url"
                placeholder={f.urlPlaceholder}
                value={values.url}
                onChange={(e) => set({ url: e.target.value })}
                onBlur={() =>
                  setErrors((x) => ({
                    ...x,
                    url: linkField.safeParse(values.url.trim()).success ? undefined : f.urlInvalid,
                  }))
                }
              />
            )}
          </Field>
        )}

        <Field
          label={f.note}
          hint={f.noteHint}
          error={errors.note}
          aside={<span className="text-text-muted type-caption">{f.noteOptional}</span>}
        >
          {(control) => (
            <textarea
              {...control}
              rows={3}
              maxLength={1000}
              className={cn(controlClass, 'h-auto min-h-24 py-3')}
              value={values.note}
              onChange={(e) => set({ note: e.target.value })}
            />
          )}
        </Field>
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            {t.cancel}
          </Button>
        </DialogClose>
        <Button type="submit" loading={pending}>
          {pending && values.kind === 'file' ? f.uploading : labels.submit}
        </Button>
      </DialogFooter>
    </form>
  );
}

export { AddAttachmentDialog };
