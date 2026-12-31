// The data content-publish needs (W48), as one small interface. `supabase_content.ts` implements it
// with the service role; `testing/fake_content.ts` in memory.
import type { FeatureName, ImageKind, Json, Withdrawn } from '@ig-skool/shared';

/** A content_sources row: which folder made which lesson, and what was last put on it. */
export interface SourceRow {
  source_key: string;
  lesson_id: string;
  /** Null while an import has not finished: the next run updates the lesson again. */
  pack_hash: string | null;
  question_refs: Record<string, string>;
  video_hash: string | null;
  /** The Mux upload that carried the pipeline's video. */
  video_upload_id: string | null;
  captions_hash: string | null;
  /** The hashes when the pipeline last published the lesson; written only by setPublished. */
  published_pack_hash?: string | null;
  published_video_hash?: string | null;
}

/**
 * True when the pipeline published this lesson and its pack and video are still the ones it
 * published (the test of publish_content_lesson in SQL, for the state answer and the fake).
 */
export function publishedIsCurrent(row: SourceRow): boolean {
  return (
    typeof row.published_pack_hash === 'string' &&
    row.published_pack_hash === row.pack_hash &&
    (row.published_video_hash ?? null) === row.video_hash
  );
}

/** A content_narration_sources row: a recording handed over for one lesson's narration text. */
export interface NarrationRow {
  lesson_key: string;
  url: string;
  narration_hash: string;
  edits: unknown;
}

export type LessonStatus = 'draft' | 'published';

export interface LessonState {
  status: LessonStatus;
  /** The marker of adr 0129, or null. */
  withdrawn: Withdrawn | null;
}

/**
 * What setPublished did; kept_hidden: staff hid exactly the content the pipeline last published;
 * withdrawn: the lesson carries the marker of its pack (adr 0129) and stays a draft.
 */
export type PublishOutcome = 'published' | 'kept_hidden' | 'unpublished' | 'withdrawn';

export interface ContentStore {
  /** True when the SHA-256 of a run's key is in content_publish_tokens and not expired. */
  publishTokenLive(tokenHash: string): Promise<boolean>;
  /** The `feature.<name>` switch of app_settings, with its default (FEATURE_DEFAULTS). */
  featureOn(name: FeatureName): Promise<boolean>;
  sources(keys: string[]): Promise<SourceRow[]>;
  /** Inserts or replaces the row of the folder. */
  saveSource(row: SourceRow): Promise<void>;
  /** The lessons' state by id; a missing id was deleted. */
  lessonStates(lessonIds: string[]): Promise<Map<string, LessonState>>;
  /**
   * The subject of the year with this slug, made unpublished when missing (at `position`, or after
   * every subject when it is left out); null when the slug belongs to another year.
   */
  ensureSubject(
    year: number,
    slug: string,
    title: string,
    position?: number,
  ): Promise<string | null>;
  /**
   * The section of the subject with this title and book, made unpublished when missing. With a
   * book, a section of that title without a book is taken over (it gets the book, W181).
   */
  /** With `adopt` (the year's main book), a unit of the title without a book is taken over. */
  ensureSection(
    subjectId: string,
    title: string,
    position: number,
    book?: string,
    adopt?: boolean,
    examsOnly?: boolean,
  ): Promise<string>;
  /** The other sections the lesson is also shown in: exactly these after the call (W181). */
  setPlacements(lessonId: string, places: { sectionId: string; position: number }[]): Promise<void>;
  /** A recap item covers exactly these lessons (set_recap_covers, adr 0112). */
  setRecapCovers(recapId: string, lessonIds: string[]): Promise<void>;
  /** True when the section already has a lesson with this title (made in the panel or by SQL). */
  sectionHasTitle(sectionId: string, title: string): Promise<boolean>;
  /**
   * import_content_lesson: the panel's import, and the folder's row (with no pack_hash yet) in
   * the same transaction. Refused when the folder already has a row.
   */
  importPack(
    sourceKey: string,
    sectionId: string,
    pack: Json,
  ): Promise<{ lessonId: string; refs: Record<string, string> }>;
  /** sync_lesson_pack: a newer pack into the same lesson, questions and assessments. */
  syncPack(
    lessonId: string,
    pack: Json,
    refs: Record<string, string>,
  ): Promise<Record<string, string>>;
  /** Places the lesson and, when given, replaces its notes. */
  placeLesson(
    lessonId: string,
    place: { sectionId: string; position: number; notesMd?: string },
  ): Promise<void>;
  /** Stores a checked picture under the lesson; its object name, or null when refused. */
  storePicture(
    lessonId: string,
    picture: { bytes: Uint8Array; kind: ImageKind },
  ): Promise<string | null>;
  /** The picture names stored under the lesson. */
  listPictures(lessonId: string): Promise<string[]>;
  /** Removes pictures of the lesson; failures are the caller's to log. */
  removePictures(lessonId: string, names: string[]): Promise<void>;
  /** Removes caption files from the captions bucket (W49: tracks a pipeline video does not keep). */
  removeCaptions(paths: string[]): Promise<void>;
  narrationRows(keys: string[]): Promise<NarrationRow[]>;
  /** Removes the handed-over row of this lesson and text, once its audio is kept. */
  deleteNarrationRow(key: string, narrationHash: string): Promise<void>;
  /** A signed download address of a kept recording, or null when there is none. */
  narrationUrl(path: string, expiresInS: number): Promise<string | null>;
  /** True when any recording of this lesson is kept (its video then has a voice). */
  narrationKeptAny(key: string): Promise<boolean>;
  /** A signed upload address for a recording to keep (Storage: valid 2 hours). */
  narrationUploadUrl(path: string): Promise<string>;
  /**
   * Publishes the lesson with its quiz, exam, section and subject in one transaction
   * (publish_content_lesson), unless staff hid it and its pack and video are unchanged since the
   * pipeline last published it; or takes the lesson back to draft.
   */
  setPublished(lessonId: string, published: boolean): Promise<PublishOutcome>;
  /**
   * withdraw_content_lesson: a draft with this marker, logged in audit_log in the same
   * transaction. False when the lesson already had it (adr 0129).
   */
  withdraw(lessonId: string, withdrawn: Withdrawn): Promise<boolean>;
  /** restore_content_lesson: the marker taken off and logged; false when there was none. */
  endWithdrawal(lessonId: string): Promise<boolean>;
  /**
   * True when the lesson's section or subject is unpublished: staff hid it after it had been live,
   * so publishing the lesson left it hidden (adr 0074).
   */
  unitHidden(lessonId: string): Promise<boolean>;
}
