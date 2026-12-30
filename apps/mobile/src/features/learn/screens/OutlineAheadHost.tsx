// Mounted once at the root: a kid's lesson list is on its way while the app still opens.
import { useOutlineAhead } from '../hooks/useLearn';

export function OutlineAheadHost() {
  useOutlineAhead();
  return null;
}
