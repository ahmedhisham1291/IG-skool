// The front page in the gallery: as it opens, and with both store links set.
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';
import { FrontScreen } from './front-screen';

const none = { apple: null, google: null };
const both = { apple: 'https://apps.apple.com/', google: 'https://play.google.com/' };

export const frontGallery: GalleryEntry[] = [
  galleryEntry('front', () => <FrontScreen stores={none} />),
  galleryEntry('front-stores', () => <FrontScreen stores={both} />),
];
