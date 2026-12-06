import type { ReactNode } from 'react';

/**
 * One picture in the development gallery: a kit component or a screen state with mock data.
 * The `id` names the route (/dev/gallery/<id>) and the screenshot file (<id>.png).
 */
export interface GalleryEntry {
  id: string;
  title: string;
  group: string;
  render: () => ReactNode;
}
