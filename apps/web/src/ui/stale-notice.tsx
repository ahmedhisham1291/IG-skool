import { strings } from '@/strings';
import { Button } from './button';
import { Notice } from './notice';

/**
 * A save refused because the item changed elsewhere (`conflict`). What was typed stays in the
 * form; the person can copy it, then drop it and load the latest version (lib/use-editor-version).
 */
function StaleNotice({ onReload }: { onReload: () => void }) {
  return (
    <Notice tone="error">
      <p>{strings.ui.stale.message}</p>
      <p className="text-text-muted">{strings.ui.stale.hint}</p>
      <Button type="button" variant="tertiary" onClick={onReload}>
        {strings.ui.stale.reload}
      </Button>
    </Notice>
  );
}

export { StaleNotice };
