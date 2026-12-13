// Where the lab screen lives (app/(kid)/(study)/kid/lab/[slug].tsx).
import type { Href } from 'expo-router';

export const labRoutes = {
  lab: (slug: string) => `/kid/lab/${encodeURIComponent(slug)}` as Href,
};
