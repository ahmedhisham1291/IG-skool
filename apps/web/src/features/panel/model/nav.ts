// The panel's navigation. Each item belongs to an area; the route layout keeps only the items
// the signed-in role may reach (the rules live in src/lib/access).

import {
  FEATURE_DEFAULTS,
  isFeatureOn,
  type FeatureName,
  type FeatureSwitches,
} from '@ig-skool/shared';

export type NavIcon =
  'content' | 'questions' | 'people' | 'reports' | 'settings' | 'classes' | 'attachments';
export type NavArea = 'admin' | 'teacher';

export interface NavItem {
  href: string;
  label: string;
  icon: NavIcon;
  area: NavArea;
  /** The feature switch the page belongs to; it shows no item while the switch is off. */
  feature?: FeatureName;
}

export interface NavLabels {
  content: string;
  questions: string;
  people: string;
  reports: string;
  settings: string;
  classes: string;
  attachments: string;
}

/** Every page of the sidebar, in order. Add a line here when a later item adds a page. */
export function allNavItems(labels: NavLabels): NavItem[] {
  return [
    { href: '/admin/content', label: labels.content, icon: 'content', area: 'admin' },
    { href: '/admin/questions', label: labels.questions, icon: 'questions', area: 'admin' },
    { href: '/admin/people', label: labels.people, icon: 'people', area: 'admin' },
    {
      href: '/admin/classes',
      label: labels.classes,
      icon: 'classes',
      area: 'admin',
      feature: 'teachers',
    },
    { href: '/admin/attachments', label: labels.attachments, icon: 'attachments', area: 'admin' },
    { href: '/admin/reports', label: labels.reports, icon: 'reports', area: 'admin' },
    { href: '/admin/settings', label: labels.settings, icon: 'settings', area: 'admin' },
    {
      href: '/teacher/classes',
      label: labels.classes,
      icon: 'classes',
      area: 'teacher',
      feature: 'teachers',
    },
  ];
}

export function navFor(
  items: NavItem[],
  canReach: (href: string) => boolean,
  switches: FeatureSwitches = FEATURE_DEFAULTS,
): NavItem[] {
  return items.filter(
    (item) => canReach(item.href) && (!item.feature || isFeatureOn(switches, item.feature)),
  );
}

/** The item a path belongs to: the longest matching href. */
export function activeItem(items: NavItem[], pathname: string): NavItem | null {
  let best: NavItem | null = null;
  for (const item of items) {
    const match = pathname === item.href || pathname.startsWith(`${item.href}/`);
    if (match && (!best || item.href.length > best.href.length)) best = item;
  }
  return best;
}

/** Up to two initials for the account button: "Demo Admin" -> "DA". */
export function initials(name: string, fallback: string): string {
  const source = name.trim() || fallback.split('@')[0] || '';
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  const letters =
    parts.length > 1 ? `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}` : source.slice(0, 2);
  return letters.toUpperCase() || '?';
}
