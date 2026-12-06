// Clean: a screen uses its own hooks, the UI kit and strings.
import { useHome } from '../hooks/useHome';
import { colors } from '@/ui/theme';
import { strings } from '@/strings';

export function HomeScreen() {
  return [useHome(), colors, strings];
}
