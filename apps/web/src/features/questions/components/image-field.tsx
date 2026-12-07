'use client';

import * as React from 'react';
import { ImagePlus } from 'lucide-react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { FieldMessage, Label } from '@/ui/field';
import { IMAGE_ACCEPT, IMAGE_MAX_BYTES } from '../model/image';

export interface ImageChoice {
  /** A new file to upload, if any. */
  file: File | null;
  /** True when the stored image should be removed. */
  remove: boolean;
}

/**
 * The question's optional image. The browser checks the size for comfort; the server checks the
 * bytes and the size again, and the bucket refuses anything else.
 */
function ImageField({
  hasStored,
  value,
  onChange,
  error,
}: {
  hasStored: boolean;
  value: ImageChoice;
  onChange: (next: ImageChoice) => void;
  error?: boolean;
}) {
  const t = strings.questions.form;
  const inputRef = React.useRef<HTMLInputElement>(null);
  const id = React.useId();
  const [tooBig, setTooBig] = React.useState(false);
  const showing = value.file !== null || (hasStored && !value.remove);

  const choose = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (!file) return;
    if (file.size > IMAGE_MAX_BYTES) {
      setTooBig(true);
      return;
    }
    setTooBig(false);
    onChange({ file, remove: false });
  };

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{t.image}</Label>
      <input
        id={id}
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        onChange={choose}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()}>
          <ImagePlus strokeWidth={1.5} aria-hidden />
          {showing ? t.imageReplace : t.imageChoose}
        </Button>
        {showing ? (
          <Button
            type="button"
            variant="tertiary"
            onClick={() => onChange({ file: null, remove: hasStored })}
          >
            {t.imageRemove}
          </Button>
        ) : null}
        {value.file ? (
          <span className="text-text-muted type-caption">{t.imageNew(value.file.name)}</span>
        ) : hasStored && !value.remove ? (
          <span className="text-text-muted type-caption">{t.imageKept}</span>
        ) : null}
      </div>
      <FieldMessage error={error || tooBig}>
        {error || tooBig ? t.errors.image : t.imageHint}
      </FieldMessage>
    </div>
  );
}

/** A local link to a chosen file while it is chosen; revoked when it changes. */
function useObjectUrl(file: File | null): string | null {
  const url = React.useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  React.useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  return url;
}

export { ImageField, useObjectUrl };
