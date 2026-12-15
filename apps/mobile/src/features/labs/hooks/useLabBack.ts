// Android back (the button or the edge gesture) does not close a lab by accident: it calls
// `onBack`, which asks first, and the lab stays. iOS has no back button, and the route turns its
// edge swipe off (docs/adr/0082).
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';

export function useLabBack(onBack: () => void) {
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        onBack();
        return true;
      });
      return () => subscription.remove();
    }, [onBack]),
  );
}
