'use client';

import { MAX_CAPTIONS_BYTES, type LessonVideoRow, type TextTrack } from '@ig-skool/shared';
import { X } from 'lucide-react';
import * as React from 'react';

import { shownFailure } from '@/lib/errors';
import { failureOfThrow } from '@/lib/results';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Chip } from '@/ui/chip';
import { ConfirmDialog } from '@/ui/confirm-dialog';
import { useToast } from '@/ui/toast';
import { isCaptionFile } from '../model/status';
import type { VideoActions } from '../model/types';
import { FileButton } from './file-button';

const t = strings.video.captions;
const TONE = {
  ready: 'success',
  preparing: 'quiet',
  errored: 'danger',
  deleted: 'quiet',
  skipped: 'quiet',
} as const;

/** The video's caption tracks: add a .vtt as English, or remove one. */
function CaptionsSection({
  lessonId,
  tracks,
  canAdd,
  actions,
  onRow,
}: {
  lessonId: string;
  tracks: TextTrack[];
  canAdd: boolean;
  actions: Pick<VideoActions, 'addCaptions' | 'removeCaptions'>;
  onRow: (row: LessonVideoRow | null) => void;
}) {
  const toast = useToast();
  const add = useServerAction(actions.addCaptions, failureOfThrow);
  const remove = useServerAction(actions.removeCaptions, failureOfThrow);
  const [removing, setRemoving] = React.useState<TextTrack | null>(null);

  const report = (
    result: Awaited<ReturnType<VideoActions['addCaptions']>> | null,
    success: string,
  ) => {
    if (!result) return false;
    if (result.ok) {
      onRow(result.data);
      toast({ title: success, tone: 'success' });
      return true;
    }
    const { message, code } = shownFailure(result);
    toast({ title: strings.video.failed, description: message, code, tone: 'error' });
    return false;
  };

  const upload = async (file: File) => {
    if (!isCaptionFile(file, MAX_CAPTIONS_BYTES)) {
      toast({ title: t.wrongFile, tone: 'error' });
      return;
    }
    const form = new FormData();
    form.set('lessonId', lessonId);
    form.set('file', file);
    report(await add.run(form), t.added);
  };

  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-ink type-label">{t.title}</h3>
        <p className="text-text-muted type-caption">{t.description}</p>
      </div>
      {tracks.length === 0 ? (
        <p className="text-text-muted type-body">{canAdd ? t.none : t.needsReady}</p>
      ) : (
        <ul className="flex flex-col">
          {tracks.map((track) => (
            <li
              key={track.id}
              className="flex min-h-11 items-center justify-between gap-3 border-b border-line last:border-b-0"
            >
              <span className="flex items-center gap-2 text-ink type-body">
                {track.name}
                <Chip tone={TONE[track.status]}>{t.status[track.status]}</Chip>
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t.remove(track.name)}
                onClick={() => setRemoving(track)}
              >
                <X className="size-5" strokeWidth={1.5} aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {canAdd ? (
        <FileButton
          variant="secondary"
          accept=".vtt,text/vtt"
          inputLabel={t.fileLabel}
          loading={add.pending}
          onFile={(file) => void upload(file)}
          className="self-start"
        >
          {t.add}
        </FileButton>
      ) : null}
      <ConfirmDialog
        cancelLabel={strings.ui.dialog.cancel}
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={removing ? t.remove(removing.name) : ''}
        body={t.removeBody}
        confirmLabel={removing ? t.remove(removing.name) : ''}
        pending={remove.pending}
        onConfirm={async () =>
          removing ? report(await remove.run({ lessonId, trackId: removing.id }), t.removed) : false
        }
      />
    </div>
  );
}

export { CaptionsSection };
