// The tours and their steps (docs/adr/0196). Pure: a step names a place, the words are in strings.ts.
import type { TourTargetId } from '@/ui';
import { strings } from '@/strings';

export type TourRole = 'kid' | 'parent';
export type TourId = 'kidHome' | 'kidLesson' | 'parentHome' | 'parentKid';

export interface TourStep {
  /** The place to light up; a step without one stands in the middle of the screen. */
  target?: TourTargetId;
  title: string;
  body: string;
}

export interface Tour {
  id: TourId;
  role: TourRole;
  /** The page it belongs to. */
  path: RegExp;
  /** It begins once this place is on the screen: the page has loaded. */
  anchor: TourTargetId;
  steps: readonly TourStep[];
}

const words = strings.tour;

export const TOURS: readonly Tour[] = [
  {
    id: 'kidHome',
    role: 'kid',
    path: /^\/kid\/?$/,
    anchor: 'learn.books',
    steps: [
      words.kidHome.welcome,
      { target: 'learn.continue', ...words.kidHome.next },
      { target: 'learn.mistakes', ...words.kidHome.mistakes },
      { target: 'learn.figures', ...words.kidHome.figures },
      { target: 'learn.placement', ...words.kidHome.placement },
      { target: 'learn.challenge', ...words.kidHome.challenge },
      { target: 'learn.exam', ...words.kidHome.exam },
      { target: 'learn.search', ...words.kidHome.search },
      { target: 'learn.books', ...words.kidHome.books },
      { target: 'tab.progress', ...words.kidHome.progress },
      { target: 'tab.inbox', ...words.kidHome.inbox },
      { target: 'tab.me', ...words.kidHome.me },
    ],
  },
  {
    id: 'kidLesson',
    role: 'kid',
    path: /^\/kid\/lesson\/[^/]+$/,
    anchor: 'lesson.parts',
    steps: [
      words.kidLesson.video,
      { target: 'lesson.steps', ...words.kidLesson.steps },
      { target: 'lesson.lab', ...words.kidLesson.lab },
      { target: 'lesson.parts', ...words.kidLesson.parts },
      { target: 'lesson.save', ...words.kidLesson.save },
    ],
  },
  {
    id: 'parentHome',
    role: 'parent',
    path: /^\/parent\/?$/,
    anchor: 'family.add',
    steps: [
      words.parentHome.welcome,
      { target: 'family.figures', ...words.parentHome.figures },
      { target: 'family.kid', ...words.parentHome.kid },
      { target: 'family.add', ...words.parentHome.add },
      { target: 'tab.inbox', ...words.parentHome.inbox },
      { target: 'tab.settings', ...words.parentHome.settings },
    ],
  },
  {
    id: 'parentKid',
    role: 'parent',
    path: /^\/parent\/kids\/(?!new$)[^/]+$/,
    anchor: 'kid.code',
    steps: [
      { target: 'kid.code', ...words.parentKid.code },
      { target: 'kid.reports', ...words.parentKid.reports },
      { target: 'kid.rewards', ...words.parentKid.rewards },
      { target: 'kid.weak', ...words.parentKid.weak },
      { target: 'kid.views', ...words.parentKid.views },
      { target: 'kid.reminder', ...words.parentKid.reminder },
    ],
  },
];

export function tourAt(role: TourRole, path: string): Tour | undefined {
  return TOURS.find((tour) => tour.role === role && tour.path.test(path));
}

/** The steps whose place is on the page now: a new kid has no mistakes and no challenge yet. */
export function stepsHere(tour: Tour, mounted: ReadonlySet<TourTargetId>): TourStep[] {
  return tour.steps.filter((step) => !step.target || mounted.has(step.target));
}
