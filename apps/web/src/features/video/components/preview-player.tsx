'use client';

import { Play } from 'lucide-react';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Notice } from '@/ui/notice';
import type { Playback, VideoActions } from '../model/types';

const t = strings.video;
const HLS = 'application/vnd.apple.mpegurl';

/**
 * The editor's preview through playback-token: a signed HLS stream that Safari and Chrome or
 * Edge 142+ play natively, with the viewer's name floating over it as the phone app does.
 */
function PreviewPlayer({
  lessonId,
  playback,
}: {
  lessonId: string;
  playback: VideoActions['playback'];
}) {
  const [state, setState] = React.useState<
    | { kind: 'idle' }
    | { kind: 'loading' }
    | { kind: 'playing'; source: Playback }
    | { kind: 'failed' }
    | { kind: 'unsupported' }
  >({ kind: 'idle' });

  const load = async () => {
    if (!document.createElement('video').canPlayType(HLS)) {
      setState({ kind: 'unsupported' });
      return;
    }
    setState({ kind: 'loading' });
    const result = await playback(lessonId).catch(() => null);
    setState(result?.ok ? { kind: 'playing', source: result.data } : { kind: 'failed' });
  };

  if (state.kind === 'playing') {
    return (
      <div className="relative overflow-hidden rounded-control bg-ink">
        <video
          src={state.source.streamUrl}
          poster={state.source.posterUrl}
          controls
          autoPlay
          playsInline
          controlsList="nodownload"
          aria-label={t.previewLabel}
          className="block aspect-video w-full"
          onError={() => setState({ kind: 'failed' })}
        />
        <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-ink/60 px-2.5 py-0.5 text-on-ink type-caption">
          {state.source.watermark}
        </span>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex aspect-video items-center justify-center rounded-control bg-ink">
        <Button
          variant="onInk"
          loading={state.kind === 'loading'}
          onClick={() => void load()}
          aria-label={t.loadPreview}
        >
          <Play className="size-5" strokeWidth={1.5} aria-hidden />
          {t.preview}
        </Button>
      </div>
      {state.kind === 'failed' ? <Notice tone="error">{t.previewFailed}</Notice> : null}
      {state.kind === 'unsupported' ? <Notice tone="info">{t.noHls}</Notice> : null}
    </div>
  );
}

export { PreviewPlayer };
