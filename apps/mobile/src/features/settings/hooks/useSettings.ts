import { useMutation } from '@tanstack/react-query';
import { useSignOut } from '@/features/auth';
import { legalPages, openLegalPage } from '@/lib/legal';
import { deleteFamily } from '../api/family';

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
  return { pages: legalPages(), open: openLegalPage };
}
