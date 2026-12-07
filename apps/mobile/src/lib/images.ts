// Signed links to private pictures (question images, pictures in lesson notes) from image-url.
// Links last IMAGE_LINK_SECONDS; they are asked for again a minute before they expire while a
// screen shows them, and at once when a picture fails to load.
import { useQuery } from '@tanstack/react-query';
import {
  AppError,
  IMAGE_LINK_SECONDS,
  imageUrlRequest,
  imageUrlResponse,
  type ImageUrlRequest,
  type ImageUrlResponse,
} from '@ig-skool/shared';
import { callFunction } from './functions';

export function fetchImageLinks(request: ImageUrlRequest): Promise<ImageUrlResponse> {
  const body = imageUrlRequest.parse(request);
  return callFunction('image-url', body, {
    parse: (data) => {
      const parsed = imageUrlResponse.safeParse(data);
      if (!parsed.success) throw new AppError('internal', 'unexpected image-url answer');
      return parsed.data;
    },
  });
}

export const imageKeys = {
  all: ['images'] as const,
  of: (request: ImageUrlRequest | null) =>
    [
      'images',
      request?.kind ?? 'none',
      request ? (request.kind === 'lesson' ? request.lesson_id : request.attempt_id) : '',
    ] as const,
};

/** Refresh a minute before the links stop working. */
export const IMAGE_REFRESH_MS = (IMAGE_LINK_SECONDS - 60) * 1000;

/** When the links in `initial` were handed out, by the expiry the server gave. */
export function issuedAt(initial: ImageUrlResponse): number {
  return Date.parse(initial.expires_at) - IMAGE_LINK_SECONDS * 1000;
}

export interface ImageLinks {
  /** The current link of a picture, or null while there is none. */
  url: (ref: string) => string | null;
  /** Asks for fresh links, such as after a picture failed to load. */
  refresh: () => void;
  loading: boolean;
  failed: boolean;
}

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
    failed: query.isError,
  };
}
