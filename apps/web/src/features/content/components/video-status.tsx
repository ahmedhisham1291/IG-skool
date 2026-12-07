import { Video } from 'lucide-react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { formatDuration } from '../model/format';
import type { LessonVideo } from '../model/types';

const t = strings.content.video;

/**
 * The lesson's video, read only. Uploading is W07's video panel, which takes this place in the
 * lesson editor through its `videoPanel` slot.
 */
function VideoStatus({ video }: { video: LessonVideo | null }) {
  const status = video?.status ?? 'none';
  const line =
    status === 'none'
      ? t.none
      : status === 'ready'
        ? t.ready(formatDuration(video?.durationS ?? 0))
        : status === 'uploading'
          ? t.uploading
          : t.errored;
  return (
    <section
      aria-labelledby="lesson-video-heading"
      className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="lesson-video-heading" className="text-ink type-heading">
          {t.title}
        </h2>
        <span
          className={cn(
            'rounded-full px-2.5 py-0.5 type-caption font-medium',
            status === 'ready' && 'bg-success-soft text-success',
            status === 'errored' && 'bg-danger-soft text-danger',
            (status === 'none' || status === 'uploading') && 'bg-fill text-text-muted',
          )}
        >
          {t.statusLabel[status]}
        </span>
      </div>
      <div className="flex aspect-video items-center justify-center rounded-control bg-ink">
        <Video className="size-8 text-on-ink-muted" strokeWidth={1.5} aria-hidden />
      </div>
      <p className={cn('type-body', status === 'errored' ? 'text-danger' : 'text-text-muted')}>
        {line}
      </p>
    </section>
  );
}

export { VideoStatus };
