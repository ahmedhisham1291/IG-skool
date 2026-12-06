import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Light on selection, success on a correct answer or a completed lesson, warning on a wrong
// answer. None while scrolling. Haptics never block or fail an action.
const native = Platform.OS === 'ios' || Platform.OS === 'android';

export const haptics = {
  selection() {
    if (native) Haptics.selectionAsync().catch(() => undefined);
  },
  success() {
    if (native)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  },
  warning() {
    if (native)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
  },
};
