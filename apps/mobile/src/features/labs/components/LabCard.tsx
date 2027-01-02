// The way to a lesson's lab where a kid cannot miss it (docs/adr/0199): a highlighted card on the lesson,
// a line before its quiz, and one after a weak quiz.
import { strings } from '@/strings';
import { Arc, HighlightCard, Row } from '@/ui';
import { FlaskConical } from '@/ui/icons';
import type { LabState } from '../model/state';

const words = strings.labs.card;

export function LabCardView({ state, onOpen }: { state: LabState | null; onOpen: () => void }) {
  const progress = state ? strings.labs.progress(state.done, state.total) : null;
  return (
    <HighlightCard
      icon={FlaskConical}
      tone="sky"
      title={state?.finished ? words.finished : state ? words.goOn : words.start}
      subtitle={
        state?.finished ? words.again : progress ? words.toFinish(progress) : words.startBody
      }
      trailing={
        state ? (
          <Arc
            progress={state.finished ? 1 : state.done / state.total}
            size={32}
            accessibilityLabel={strings.labs.progressLabel}
            accessibilityValueText={progress ?? undefined}
          />
        ) : undefined
      }
      onPress={onOpen}
      testID="lab-card"
    />
  );
}

/** `before`: the quiz is next. `after`: it went badly. */
export function LabNudgeView({ when, onOpen }: { when: 'before' | 'after'; onOpen: () => void }) {
  const line = words[when];
  return (
    <Row
      icon={FlaskConical}
      title={line.title}
      subtitle={line.body}
      onPress={onOpen}
      last
      testID={`lab-nudge-${when}`}
    />
  );
}
