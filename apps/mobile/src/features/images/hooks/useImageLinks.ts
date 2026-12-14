// Links last IMAGE_LINK_SECONDS; they are asked for again a minute before they expire while a
// screen shows them, and at once when a picture fails to load.
import { useQuery } from '@tanstack/react-query';
import type { ImageUrlRequest, ImageUrlResponse } from '@ig-skool/shared';
import { fetchImageLinks } from '../api/imageLinks';
import { IMAGE_REFRESH_MS, imageKeys, issuedAt, type ImageLinks } from '../model/links';

/**
 * The links of one attempt's or one lesson's pictures. `request` is null when there is nothing
 * to show; `initial` holds links that came with another answer (start-attempt, the review).
 */
export function useImageLinks(
  request: ImageUrlRequest | null,
  initial?: ImageUrlResponse,
): ImageLinks {
  const query = useQuery({
    queryKey: imageKeys.of(request),
    queryFn: () => fetchImageLinks(request as ImageUrlRequest),
    enabled: request !== null,
    initialData: initial,
    initialDataUpdatedAt: initial ? issuedAt(initial) : undefined,
    staleTime: IMAGE_REFRESH_MS,
    refetchInterval: IMAGE_REFRESH_MS,
    refetchIntervalInBackground: false,
    gcTime: 0,
  });
  const links = new Map((query.data?.images ?? []).map((i) => [i.ref, i.url]));
  return {
    url: (ref) => links.get(ref) ?? null,
    refresh: () => {
      if (!query.isFetching) void query.refetch();
    },
    loading: request !== null && query.isPending,
    // A failed refresh keeps the links already on screen.
    failed: query.isError && query.data === undefined,
  };
}
