'use client';

import { IMAGE_ACCEPT } from '@ig-skool/shared';
import { ImagePlus } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { controlClass, FieldMessage, Label } from '@/ui/field';
import { MathMarkdown } from '@/ui/math-markdown';

const t = strings.content;

interface NotesEditorProps extends Omit<React.ComponentProps<'textarea'>, 'value'> {
  value: string;
  error?: string;
  /** Draws the preview; plain Markdown with LaTeX when left out. */
  renderPreview?: (source: string) => React.ReactNode;
  /** Adds a picture to the notes. Without it there is no picture button. */
  onAddPicture?: (file: File) => void;
  addingPicture?: boolean;
  /** A message about the last picture added, under the field. */
  pictureMessage?: { text: string; error: boolean } | null;
}

/**
 * Notes in Markdown with LaTeX, and a live preview: side by side on wide screens, as Write and
 * Preview tabs on narrow ones.
 */
function NotesEditor({
  value,
  error,
  className,
  renderPreview,
  onAddPicture,
  addingPicture = false,
  pictureMessage,
  ...textarea
}: NotesEditorProps) {
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [tab, setTab] = React.useState<'write' | 'preview'>('write');
  // Typing stays fast on long notes: the preview may lag a frame behind.
  const preview = React.useDeferredValue(value);
  const id = React.useId();
  const messageId = `${id}-message`;

  const tabClass = (active: boolean) =>
    cn(
      'h-11 rounded-[10px] px-4 type-label transition-colors',
      active
        ? 'bg-surface text-ink shadow-[0_0_0_1px_var(--line)]'
        : 'text-text-muted hover:text-ink',
    );

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-end justify-between gap-4">
        <Label htmlFor={id}>{t.forms.notes}</Label>
        <div className="flex items-center gap-4">
          <span className="text-text-muted tabular-nums type-caption">
            {t.editor.characters(value.length)}
          </span>
          {onAddPicture ? (
            <>
              <input
                ref={fileRef}
                type="file"
                accept={IMAGE_ACCEPT}
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  if (file) onAddPicture(file);
                }}
              />
              <Button
                type="button"
                variant="secondary"
                loading={addingPicture}
                onClick={() => fileRef.current?.click()}
                title={t.editor.pictureHint}
              >
                <ImagePlus strokeWidth={1.5} aria-hidden />
                {addingPicture ? t.editor.addingPicture : t.editor.addPicture}
              </Button>
            </>
          ) : null}
        </div>
      </div>
      <div
        role="tablist"
        aria-label={t.editor.viewLabel}
        className="flex gap-1 rounded-control bg-fill p-1 lg:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'write'}
          className={tabClass(tab === 'write')}
          onClick={() => setTab('write')}
        >
          {t.editor.write}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'preview'}
          className={tabClass(tab === 'preview')}
          onClick={() => setTab('preview')}
        >
          {t.editor.preview}
        </button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <textarea
          id={id}
          value={value}
          aria-describedby={messageId}
          aria-invalid={error ? true : undefined}
          spellCheck
          className={cn(
            controlClass,
            'h-auto min-h-[480px] resize-y py-3 font-mono leading-6 type-body',
            tab === 'preview' && 'hidden lg:block',
          )}
          {...textarea}
        />
        <section
          aria-label={t.editor.previewLabel}
          aria-live="off"
          className={cn(
            'min-h-[480px] overflow-auto rounded-control border border-line bg-surface px-6 py-5',
            tab === 'write' && 'hidden lg:block',
          )}
        >
          {preview.trim() ? (
            (renderPreview?.(preview) ?? <MathMarkdown source={preview} />)
          ) : (
            <p className="text-text-muted type-body">{t.editor.previewEmpty}</p>
          )}
        </section>
      </div>
      <FieldMessage id={messageId} error={Boolean(error) || Boolean(pictureMessage?.error)}>
        {error ?? pictureMessage?.text ?? t.forms.notesHint}
      </FieldMessage>
    </div>
  );
}

export { NotesEditor };
