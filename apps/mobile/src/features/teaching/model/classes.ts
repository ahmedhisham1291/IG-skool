// The teacher's numbers: each class with its kids' share of lessons done and their grades, and
// one class by kid and by lesson. Pure; the per-kid numbers are computed in SQL (adr/0008).
import {
  type KidSummaryRow,
  type LessonProgressRow,
  lessonGradePct,
  trackedLessons,
} from '@ig-skool/shared';

export const ACTIVE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Numbers that lead a teacher screen. Percentages are 0 to 100; null when nothing is known. */
export interface Summary {
  kids: number;
  /** Average share of lessons done. */
  donePct: number | null;
  /** Average grade over the kids who have one. */
  gradePct: number | null;
  /** Kids with any activity in the last ACTIVE_DAYS days. */
  active: number;
}

export interface ClassItem extends Summary {
  id: string;
  name: string;
}

export interface ClassList {
  classes: ClassItem[];
  /** Each kid counted once, even when in two classes. */
  summary: Summary;
}

export interface KidItem {
  id: string;
  /** The first name, or the username when there is none. */
  name: string;
  username: string;
  done: number;
  total: number;
  donePct: number;
  gradePct: number | null;
  lastActivityAt: string | null;
}

export interface LessonItem {
  id: string;
  title: string;
  /** Kids who completed it, of `kids`. */
  done: number;
  kids: number;
  /** Average lesson grade of the kids who have one. */
  gradePct: number | null;
}

export interface ClassDetail {
  id: string;
  name: string;
  summary: Summary;
  kids: KidItem[];
  lessons: LessonItem[];
}

export function average(values: readonly (number | null)[]): number | null {
  const known = values.filter((v): v is number => v !== null);
  return known.length === 0 ? null : known.reduce((a, b) => a + b, 0) / known.length;
}

export function isActive(lastActivityAt: string | null, now: Date): boolean {
  if (!lastActivityAt) return false;
  const at = Date.parse(lastActivityAt);
  return Number.isFinite(at) && now.getTime() - at <= ACTIVE_DAYS * DAY_MS;
}

export function summarise(kids: readonly KidSummaryRow[], now: Date): Summary {
  return {
    kids: kids.length,
    donePct: average(kids.map((k) => k.completed_pct)),
    gradePct: average(kids.map((k) => k.avg_best_exam_pct)),
    active: kids.filter((k) => isActive(k.last_activity_at, now)).length,
  };
}

export function kidName(row: Pick<KidSummaryRow, 'display_name' | 'username'>): string {
  const name = row.display_name?.trim();
  return name ? name : row.username;
}

export function buildClassList(
  classes: readonly { id: string; name: string }[],
  members: readonly { class_id: string; kid_id: string }[],
  kids: readonly KidSummaryRow[],
  now: Date,
): ClassList {
  const byId = new Map(kids.map((k) => [k.kid_id, k]));
  const inClass = (classId: string) =>
    members
      .filter((m) => m.class_id === classId)
      .map((m) => byId.get(m.kid_id))
      .filter((k): k is KidSummaryRow => k !== undefined);
  const items = [...classes]
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    .map((c) => ({ id: c.id, name: c.name, ...summarise(inClass(c.id), now) }));
  const ids = new Set(classes.map((c) => c.id));
  const seen = new Set(members.filter((m) => ids.has(m.class_id)).map((m) => m.kid_id));
  return {
    classes: items,
    summary: summarise(
      [...seen].flatMap((id) => byId.get(id) ?? []),
      now,
    ),
  };
}

export function toKidItem(row: KidSummaryRow): KidItem {
  return {
    id: row.kid_id,
    name: kidName(row),
    username: row.username,
    done: row.lessons_completed,
    total: row.lessons_total,
    donePct: row.completed_pct,
    gradePct: row.avg_best_exam_pct,
    lastActivityAt: row.last_activity_at,
  };
}

/**
 * One row per lesson in course order, with how many of the class's kids completed it. Recap
 * items and coming-soon lessons are left out (`trackedLessons`): they have nothing to complete
 * and the kids' "X of Y" does not count them (docs/adr/0112, 0117).
 */
export function lessonItems(rows: readonly LessonProgressRow[]): LessonItem[] {
  const groups = new Map<string, LessonProgressRow[]>();
  for (const r of trackedLessons(rows))
    groups.set(r.lesson_id, [...(groups.get(r.lesson_id) ?? []), r]);
  return [...groups.values()]
    .map((g) => g[0] as LessonProgressRow)
    .sort(
      (a, b) =>
        a.subject_position - b.subject_position ||
        a.section_position - b.section_position ||
        a.lesson_position - b.lesson_position,
    )
    .map((first) => {
      const group = groups.get(first.lesson_id) ?? [];
      return {
        id: first.lesson_id,
        title: first.lesson_title,
        done: group.filter((r) => r.status === 'completed').length,
        kids: group.length,
        gradePct: average(group.map(lessonGradePct)),
      };
    });
}

export function buildClassDetail(
  cls: { id: string; name: string },
  kids: readonly KidSummaryRow[],
  lessons: readonly LessonProgressRow[],
  now: Date,
): ClassDetail {
  return {
    id: cls.id,
    name: cls.name,
    summary: summarise(kids, now),
    kids: kids.map(toKidItem).sort((a, b) => a.name.localeCompare(b.name)),
    lessons: lessonItems(lessons),
  };
}
