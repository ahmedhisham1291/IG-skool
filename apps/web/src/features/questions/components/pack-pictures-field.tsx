'use client';

// The pictures of a lesson pack (W45): the files the notes link, each with whether it has been
// chosen and is a picture the panel can store. The server checks them all again.

import * as React from 'react';
import { CircleCheck, CircleAlert, ImagePlus } from 'lucide-react';
import { IMAGE_ACCEPT } from '@ig-skool/shared';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { FieldMessage, Label } from '@/ui/field';
import type { PictureProblem } from '../model/pack-pictures';

const t = strings.questions.packs;

export interface PackPicturesFieldProps {
  /** The file names the notes link, in order. */
  files: string[];
  problems: PictureProblem[];
  onChoose: (files: File[]) => void;
  /** The editor tried to import with a picture missing or wrong. */
  invalid: boolean;
}

function statusOf(file: string, problems: PictureProblem[]) {
  const problem = problems.find((p) => 'file' in p && p.file === file);
  if (problem?.reason === 'missing') return { ok: false, text: t.pictureMissing };
  if (problem?.reason === 'type') return { ok: false, text: t.pictureWrongType };
  return { ok: true, text: t.pictureReady };
}

export function PackPicturesField({ files, problems, onChoose, invalid }: PackPicturesFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const inputId = React.useId();
  const listId = React.useId();
  const tooLarge = problems.some((p) => p.reason === 'too_large');
  const message = tooLarge
    ? t.picturesTooLarge
    : invalid
      ? t.noPictures
      : t.picturesHint(files.length);

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>{t.pictures}</Label>
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        multiple
        accept={IMAGE_ACCEPT}
        className="sr-only"
        aria-describedby={listId}
        onChange={(event) => {
          const chosen = Array.from(event.target.files ?? []);
          event.target.value = '';
          if (chosen.length > 0) onChoose(chosen);
        }}
      />
      <ul
        id={listId}
        aria-label={t.picturesListLabel}
        className="flex flex-col divide-y divide-line rounded-control border border-line"
      >
        {files.map((file) => {
          const status = statusOf(file, problems);
          const Icon = status.ok ? CircleCheck : CircleAlert;
          return (
            <li key={file} className="flex items-center gap-3 px-4 py-3">
              <Icon
                strokeWidth={1.5}
                aria-hidden
                className={`size-5 shrink-0 ${status.ok ? 'text-success' : 'text-danger'}`}
              />
              <span className="min-w-0 flex-1 break-all text-ink type-body">{file}</span>
              <span
                className={`max-w-[50%] text-right type-caption ${status.ok ? 'text-text-muted' : 'text-danger'}`}
              >
                {status.text}
              </span>
            </li>
          );
        })}
      </ul>
      <Button
        type="button"
        variant="secondary"
        className="self-start"
        onClick={() => inputRef.current?.click()}
      >
        <ImagePlus strokeWidth={1.5} aria-hidden />
        {t.choosePictures}
      </Button>
      <FieldMessage error={invalid || tooLarge}>{message}</FieldMessage>
    </div>
  );
}
