// Signed links to private pictures (question images, pictures in lesson notes) from image-url.
import {
  AppError,
  imageUrlRequest,
  imageUrlResponse,
  type ImageUrlRequest,
  type ImageUrlResponse,
} from '@ig-skool/shared';
import { callFunction } from '@/lib/functions';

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
