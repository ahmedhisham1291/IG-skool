// The admins' attachments page: every attachment, filtered by lesson, class and kid.
import { z } from 'zod';

export const ADMIN_ATTACHMENTS_PATH = '/admin/attachments';
/** The admins' page filtered to one lesson. */
export const adminAttachmentsOf = (lessonId: string) =>
  `${ADMIN_ATTACHMENTS_PATH}?lesson=${lessonId}`;
/** Rows on one page; the newest first. */
export const ADMIN_ATTACHMENTS_LIMIT = 100;

export interface AdminFilters {
  lesson: string | null;
  class: string | null;
  kid: string | null;
}

const id = z.uuid();
const one = (value: string | string[] | undefined): string | null => {
  const v = Array.isArray(value) ? value[0] : value;
  return v && id.safeParse(v).success ? v : null;
};

/** Filters from the address; anything that is not an id is ignored. */
export function parseAdminFilters(
  params: Record<string, string | string[] | undefined>,
): AdminFilters {
  return { lesson: one(params.lesson), class: one(params.class), kid: one(params.kid) };
}

/** The filters of one lesson's files on the lesson page. */
export function lessonFilters(lessonId: string): AdminFilters {
  return { lesson: lessonId, class: null, kid: null };
}

export function hasAdminFilters(f: AdminFilters): boolean {
  return f.lesson !== null || f.class !== null || f.kid !== null;
}

export interface Option {
  id: string;
  label: string;
}

export interface AdminAttachmentRow {
  id: string;
  kind: 'file' | 'link';
  name: string;
  sizeBytes: number | null;
  lesson: string;
  /** "Everyone", the class's name, or the kid's name with the class. */
  forWhom: { kind: 'everyone' } | { kind: 'class'; name: string } | { kind: 'kid'; name: string };
  author: string;
  createdAt: string;
}

export interface AdminAttachmentsPage {
  filters: AdminFilters;
  rows: AdminAttachmentRow[];
  /** True when there are more rows than one page shows. */
  more: boolean;
  lessons: Option[];
  classes: Option[];
  kids: Option[];
}

export type AdminAttachmentsState =
  | { kind: 'ready'; page: AdminAttachmentsPage }
  | { kind: 'error'; code?: string; filters: AdminFilters };
