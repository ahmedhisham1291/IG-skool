import { useRouter, type Href } from 'expo-router';

/** Back to the previous screen, or to `fallback` when the page was opened from a link or push. */
export function useBack(fallback: Href): () => void {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(fallback));
}
