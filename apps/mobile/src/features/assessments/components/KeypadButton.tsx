// Brings the maths keypad up or puts it away (docs/adr/0200). It stands beside the main button, so the
// keypad needs no line of its own for it.
import { strings } from '@/strings';
import { Keyboard, KeyboardOff } from '@/ui/icons';
import { SquareButton } from './SquareButton';

const words = strings.assessments.keypad;

export function KeypadButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <SquareButton
      icon={open ? KeyboardOff : Keyboard}
      label={open ? words.hide : words.show}
      onPress={onToggle}
      active={open}
    />
  );
}
