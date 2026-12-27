'use client';

import { displayCode, type LessonVideoRow } from '@ig-skool/shared';
import { Video } from 'lucide-react';
import * as React from 'react';

import { formatDuration } from '@/lib/dates';
import { shownFailure } from '@/lib/errors';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Chip, type ChipTone } from '@/ui/chip';
import { ErrorNotice } from '@/ui/error-notice';
import { Notice } from '@/ui/notice';
import { uploadFile as sendToMux } from '../api/upload';
import { useUpload, type UploadState } from '../hooks/use-upload';
import { useVideoRow } from '../hooks/use-video-row';
import { isVideoFile, videoView, type VideoView } from '../model/status';
import type { UploadFile, VideoActions } from '../model/types';
import { CaptionsSection } from './captions-section';
import { FileButton } from './file-button';
import { PreviewPlayer } from './preview-player';

const t = strings.video;
type Label = keyof typeof t.statusLabel;
const TONE: Record<Label, ChipTone> = {
  none: 'quiet',
  uploading: 'info',
  processing: 'quiet',
  ready: 'success',
  errored: 'danger',
};

function labelOf(view: VideoView, upload: UploadState): Label {
  if (upload.kind === 'starting' || upload.kind === 'sending') return 'uploading';
  if (upload.kind === 'sent' && view.phase !== 'ready') return 'processing';
  return view.phase === 'processing' ? 'processing' : view.phase;
}

function Progress({
  state,
  onCancel,
}: {
  state: Extract<UploadState, { kind: 'sending' }>;
  onCancel: () => void;
}) {
  const percent = Math.round(state.progress * 100);
  return (
    <div className="flex flex-col gap-3 rounded-control border border-line p-4">
      <p className="truncate text-ink type-body">{t.uploadingFile(state.fileName)}</p>
      <progress
        value={percent}
        max={100}
        aria-label={t.progress(percent)}
        className="h-1 w-full appearance-none overflow-hidden rounded-full bg-line [&::-moz-progress-bar]:bg-brass [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-brass"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-text-muted tabular-nums type-caption">{t.progress(percent)}</span>
        <Button variant="tertiary" onClick={onCancel}>
          {t.cancel}
        </Button>
      </div>
    </div>
  );
}

/** What happened, in one line under the video. */
function StatusLine({ view, upload }: { view: VideoView; upload: UploadState }) {
  if (upload.kind === 'failed') {
    const { code, ref } = upload;
    if (code === 'not_configured') return <Notice>{t.notConfigured}</Notice>;
    if (code === 'not_video') return <Notice tone="error">{t.notVideo}</Notice>;
    const shown =
      code === 'upload' || code === 'network'
        ? { message: t.uploadFailed, code: displayCode('upload_failed') }
        : shownFailure({ code, ref });
    return <ErrorNotice error={shown} />;
  }
  if (upload.kind === 'cancelled')
    return <p className="text-text-muted type-body">{t.cancelled}</p>;
  if (view.replacement === 'errored') return <Notice tone="error">{t.replacementFailed}</Notice>;
  if ((upload.kind === 'sent' || upload.kind === 'sending') && upload.replacing) {
    return <Notice tone="info">{t.replacing}</Notice>;
  }
  // Sent from elsewhere or abandoned (the server is not told): a new file starts it over.
  if (view.replacement === 'processing') {
    // This page is starting one of its own over it.
    if (upload.kind === 'starting') return <Notice tone="info">{t.replacing}</Notice>;
    return <Notice tone="info">{t.replacementPending}</Notice>;
  }
  const line =
    upload.kind === 'sent' && view.phase !== 'ready'
      ? t.processing
      : view.phase === 'ready'
        ? t.ready(formatDuration(view.durationS ?? 0))
        : view.phase === 'errored'
          ? t.errored
          : view.phase === 'processing'
            ? t.processing
            : t.none;
  return (
    <p className={view.phase === 'errored' ? 'text-danger type-body' : 'text-text-muted type-body'}>
      {line}
    </p>
  );
}

interface VideoPanelProps {
  lessonId: string;
  initial: LessonVideoRow | null;
  actions: VideoActions;
  /** Tests and the gallery pass a stand-in; the app sends the file to Mux. */
  uploadFile?: UploadFile;
  /** The gallery shows the states of an upload in progress. */
  initialUpload?: UploadState;
}

/**
 * The lesson editor's video: upload or replace with progress, the status as Mux prepares it,
 * captions, and a preview through playback-token (docs/adr/0011).
 */
function VideoPanel({
  lessonId,
  initial,
  actions,
  uploadFile = sendToMux,
  initialUpload,
}: VideoPanelProps) {
  const upload = useUpload(lessonId, actions.startUpload, uploadFile, initialUpload);
  const busy = upload.state.kind === 'starting' || upload.state.kind === 'sending';
  const { row, setRow } = useVideoRow(
    lessonId,
    initial,
    actions.refresh,
    upload.state.kind === 'sent',
  );
  const view = videoView(row);
  const label = labelOf(view, upload.state);
  const notConfigured = upload.state.kind === 'failed' && upload.state.code === 'not_configured';

  const pick = (file: File) => {
    if (isVideoFile(file)) void upload.start(file);
    else upload.refuse();
  };

  return (
    <section
      aria-labelledby="lesson-video-heading"
      className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="lesson-video-heading" className="text-ink type-heading">
          {t.title}
        </h2>
        <Chip tone={TONE[label]}>{t.statusLabel[label]}</Chip>
      </div>
      {upload.state.kind === 'sending' ? (
        <Progress state={upload.state} onCancel={upload.cancel} />
      ) : view.canPreview ? (
        <PreviewPlayer lessonId={lessonId} playback={actions.playback} />
      ) : (
        <div className="flex aspect-video items-center justify-center rounded-control bg-ink">
          <Video className="size-8 text-on-ink-muted" strokeWidth={1.5} aria-hidden />
        </div>
      )}
      <StatusLine view={view} upload={upload.state} />
      {notConfigured ? null : (
        <FileButton
          variant={view.phase === 'none' ? 'primary' : 'secondary'}
          accept="video/*"
          inputLabel={t.fileLabel}
          loading={upload.state.kind === 'starting'}
          disabled={busy}
          onFile={pick}
          block
        >
          {view.phase === 'none' ? t.choose : t.replace}
        </FileButton>
      )}
      <CaptionsSection
        lessonId={lessonId}
        tracks={view.tracks}
        canAdd={view.canAddCaptions}
        actions={actions}
        onRow={setRow}
      />
    </section>
  );
}

export { VideoPanel };
