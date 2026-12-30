// The lab screen in the development gallery: the Year 8 lesson 1.3 lab as bundled, in each state.
import type { GalleryEntry } from '@/ui';
import { labPage } from '../model/page';
import { LabView, type LabViewProps } from './LabScreen';

const noop = () => undefined;
const g = 'Labs';
/** The lab of Year 8, lesson 1.3 (content/year-8/01-integers/1-3-square-cube-roots/lab.html). */
export const SAMPLE_LAB_SLUG = 'y8-1-3-square-cube-roots';

/** Unpacked when an entry is drawn, not when the gallery is loaded. */
const base = (): LabViewProps => ({
  html: labPage(SAMPLE_LAB_SLUG),
  status: 'ready',
  progress: null,
  onClose: noop,
  onRetry: noop,
  onProgress: noop,
  onLoaded: noop,
  onFailed: noop,
});

export const labsGallery: GalleryEntry[] = [
  {
    id: 'store-lab',
    title: 'Store: the lab of "Frequency diagrams: counted data"',
    group: 'Store pictures',
    render: () => (
      <LabView
        {...base()}
        html={labPage('y8-16-1-0a-frequency-diagrams')}
        progress={{ done: 0, total: 7 }}
      />
    ),
  },
  {
    id: 'lab-ready',
    title: 'Lab: in progress',
    group: g,
    render: () => <LabView {...base()} progress={{ done: 2, total: 6 }} />,
  },
  {
    id: 'lab-leave',
    title: 'Lab: Android back asks first',
    group: g,
    render: () => <LabView {...base()} progress={{ done: 2, total: 6 }} leaving />,
  },
  {
    id: 'lab-loading',
    title: 'Lab: loading',
    group: g,
    render: () => <LabView {...base()} status="loading" />,
  },
  {
    id: 'lab-failed',
    title: 'Lab: stopped',
    group: g,
    render: () => <LabView {...base()} status="failed" />,
  },
  {
    id: 'lab-missing',
    title: 'Lab: not in this app',
    group: g,
    render: () => <LabView {...base()} html={null} />,
  },
];
