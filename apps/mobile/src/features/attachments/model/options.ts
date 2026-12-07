// What the "Add a file" form offers: lessons by section, and the teacher's classes with their
// kids. Pure: turns them into sheet choices and names the chosen ones.
import type { AttachTarget } from './form';

export interface LessonGroup {
  id: string;
  title: string;
  lessons: { id: string; title: string }[];
}

export interface TargetKid {
  id: string;
  /** The first name, or the username when there is none. */
  name: string;
  username: string;
}

export interface TargetClass {
  id: string;
  name: string;
  kids: TargetKid[];
}

export interface Choice {
  key: string;
  label: string;
  detail?: string;
}

export function lessonChoices(groups: readonly LessonGroup[]) {
  return groups.map((g) => ({
    title: g.title,
    options: g.lessons.map((l): Choice => ({ key: l.id, label: l.title })),
  }));
}

export function lessonLabel(
  groups: readonly LessonGroup[],
  lessonId: string | null,
): string | null {
  if (!lessonId) return null;
  for (const g of groups) {
    const lesson = g.lessons.find((l) => l.id === lessonId);
    if (lesson) return lesson.title;
  }
  return null;
}

export const targetKey = (t: AttachTarget) => `${t.kind}:${t.id}`;

export function parseTargetKey(key: string): AttachTarget | null {
  const [kind, id] = key.split(':', 2);
  if ((kind === 'class' || kind === 'kid') && id) return { kind, id };
  return null;
}

/** Each class: everyone in it first, then each kid by name. */
export function targetChoices(
  classes: readonly TargetClass[],
  words: { everyone: (className: string) => string; kidCount: (n: number) => string },
) {
  return classes.map((c) => ({
    title: c.name,
    options: [
      {
        key: targetKey({ kind: 'class', id: c.id }),
        label: words.everyone(c.name),
        detail: words.kidCount(c.kids.length),
      },
      ...[...c.kids]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((k): Choice => ({
          key: targetKey({ kind: 'kid', id: k.id }),
          label: k.name,
          detail: `@${k.username}`,
        })),
    ],
  }));
}

export function targetLabel(
  classes: readonly TargetClass[],
  target: AttachTarget | null,
  words: {
    everyone: (className: string) => string;
    kidIn: (kid: string, className: string) => string;
  },
): string | null {
  if (!target) return null;
  for (const c of classes) {
    if (target.kind === 'class' && c.id === target.id) return words.everyone(c.name);
    const kid = target.kind === 'kid' ? c.kids.find((k) => k.id === target.id) : undefined;
    if (kid) return words.kidIn(kid.name, c.name);
  }
  return null;
}
