import { strings } from '@/strings';
import { contentPaths } from '../model/paths';

const t = strings.content.preview;

/**
 * A bundled lab in a sandboxed frame: scripts run, but with an opaque origin (no
 * allow-same-origin), so the lab cannot read the panel; its route adds a strict policy of its own.
 */
function LabFrame({ slug }: { slug: string }) {
  return (
    <div className="flex flex-col gap-3">
      <iframe
        src={contentPaths.lab(slug)}
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        title={t.labFrame(slug)}
        className="h-[640px] w-full rounded-card border border-line bg-surface"
      />
      <p className="text-text-muted type-caption">{t.labNote}</p>
    </div>
  );
}

export { LabFrame };
