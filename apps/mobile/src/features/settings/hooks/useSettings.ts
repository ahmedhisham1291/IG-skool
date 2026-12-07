import { useMutation } from '@tanstack/react-query';
import * as WebBrowser from 'expo-web-browser';
import { useSignOut } from '@/features/auth';
import { env } from '@/lib/env';
import { deleteFamily } from '../api/family';
import { legalUrl, type LegalPage } from '../model/legal';

/** Deletes the family, then ends the session on this phone. */
export function useDeleteFamily() {
  const signOut = useSignOut();
  return useMutation({
    mutationFn: deleteFamily,
    onSuccess: () => signOut.mutate(),
  });
}

/** The legal pages that can be opened, and how to open one. */
export function useLegalLinks() {
  const pages = (['privacy', 'terms'] as const).filter((page) => legalUrl(env.webUrl, page));
  const open = (page: LegalPage) => {
    const url = legalUrl(env.webUrl, page);
    if (url) void WebBrowser.openBrowserAsync(url);
  };
  return { pages, open };
}
