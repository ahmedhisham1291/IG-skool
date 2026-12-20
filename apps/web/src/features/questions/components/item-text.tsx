import { strings } from '@/strings';
import { MathMarkdown } from '@/ui/math-markdown';
import type { BuilderItem } from '../model/assessment-form';

/** A question of a quiz or exam in a list: its stem on one line, then its type. */
function ItemText({ item }: { item: BuilderItem }) {
  return (
    <span className="min-w-0 flex-1">
      <MathMarkdown source={item.stem} inline className="block truncate text-ink type-table" />
      <span className="text-text-muted type-caption">{strings.questions.types[item.type]}</span>
    </span>
  );
}

export { ItemText };
