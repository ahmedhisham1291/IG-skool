// In-memory ContentStore for the content-publish tests. It models the parts of the SQL that the
// function relies on: refs map to stable question ids, a sync keeps the lesson id, a deleted
// lesson takes its source row with it. The SQL itself is tested in supabase/tests (pgTAP).
import type { ImageKind, Json, Withdrawn } from '@ig-skool/shared';
import {
  type ContentStore,
  type LessonState,
  type LessonStatus,
  type NarrationRow,
  type PublishOutcome,
  publishedIsCurrent,
  type SourceRow,
} from '../content_ports.ts';

export interface FakeLesson {
  id: string;
  sectionId: string;
  position: number;
  status: LessonStatus;
  notes: string;
  title: string;
  published: { lesson: boolean; parents: boolean };
  withdrawn?: Withdrawn | null;
}

type PackLike = { lesson: { title: string; notes_md?: string }; questions: { ref: string }[] };

export class FakeContentStore implements ContentStore {
  tokens = new Map<string, Date>();
  rows = new Map<string, SourceRow>();
  lessons = new Map<string, FakeLesson>();
  subjects = new Map<string, { id: string; year: number; title?: string; position?: number }>();
  /** Section ids staff hid after they had been live (sections.ever_published, adr 0074). */
  hiddenSections = new Set<string>();
  sections = new Map<string, string>();
  /** The other sections each lesson is also shown in (W181). */
  placements = new Map<string, { sectionId: string; position: number }[]>();
  pictures = new Map<string, Set<string>>();
  captions = new Map<string, string>();
  narrationRowsList: NarrationRow[] = [];
  kept = new Set<string>();
  questionIds = new Set<string>();
  /** Set to refuse the n-th picture upload (1-based). */
  refusePicture = 0;
  failSync = false;
  /** Set to make placeLesson fail (after a sync has committed). */
  failPlace = false;
  #n = 0;
  #pictureCalls = 0;
  now = () => new Date('2026-12-14T10:00:00Z');

  #id(prefix: string): string {
    return `${prefix}0000-0000-4000-8000-${String(++this.#n).padStart(12, '0')}`;
  }

  publishTokenLive(hash: string) {
    const expires = this.tokens.get(hash);
    return Promise.resolve(expires !== undefined && expires > this.now());
  }
  sources(keys: string[]) {
    return Promise.resolve(
      keys.flatMap((k) => (this.rows.has(k) ? [structuredClone(this.rows.get(k)!)] : [])),
    );
  }
  /** Like the real store, the published hashes are kept as they were. */
  saveSource(row: SourceRow) {
    const before = this.rows.get(row.source_key);
    this.rows.set(row.source_key, {
      ...structuredClone(row),
      published_pack_hash: before?.published_pack_hash ?? null,
      published_video_hash: before?.published_video_hash ?? null,
    });
    return Promise.resolve();
  }
  lessonStates(ids: string[]) {
    const states = new Map<string, LessonState>();
    for (const id of ids) {
      const l = this.lessons.get(id);
      if (l) states.set(id, { status: l.status, withdrawn: l.withdrawn ?? null });
    }
    return Promise.resolve(states);
  }
  ensureSubject(year: number, slug: string, title: string, position?: number) {
    const found = this.subjects.get(slug);
    if (found) return Promise.resolve(found.year === year ? found.id : null);
    const id = this.#id('a000');
    this.subjects.set(slug, { id, year, title, position: position ?? this.subjects.size + 1 });
    return Promise.resolve(id);
  }
  ensureSection(
    subjectId: string,
    title: string,
    _position: number,
    book?: string,
    adopt?: boolean,
    examsOnly?: boolean,
  ) {
    const plain = `${subjectId}/${title}`;
    const key = book === undefined ? plain : `${plain}#${book}`;
    if (
      !this.sections.has(key) &&
      book !== undefined &&
      adopt === true &&
      this.sections.has(plain)
    ) {
      this.sections.set(key, this.sections.get(plain)!);
      this.sections.delete(plain);
    }
    if (!this.sections.has(key)) this.sections.set(key, this.#id('b000'));
    if (examsOnly) this.examSections.add(key);
    return Promise.resolve(this.sections.get(key)!);
  }
  /** The keys of `sections` made for exams only (adr 0183). */
  readonly examSections = new Set<string>();
  readonly covers = new Map<string, string[]>();
  setRecapCovers(recapId: string, lessonIds: string[]) {
    this.covers.set(recapId, [...lessonIds]);
    return Promise.resolve();
  }
  setPlacements(lessonId: string, places: { sectionId: string; position: number }[]) {
    this.placements.set(
      lessonId,
      places.map((p) => ({ ...p })),
    );
    return Promise.resolve();
  }
  /** Feature switches turned on (feature.question_figures is off by default). */
  features = new Set<string>();
  featureOn(name: string) {
    return Promise.resolve(this.features.has(name));
  }
  /** The questions of the last pack, as the database was sent them. */
  lastQuestions: PackLike['questions'] = [];
  #saveQuestions(pack: PackLike, refs: Record<string, string>) {
    this.lastQuestions = pack.questions;
    const out: Record<string, string> = {};
    for (const q of pack.questions) {
      const known = refs[q.ref];
      out[q.ref] = known && this.questionIds.has(known) ? known : this.#id('c000');
      this.questionIds.add(out[q.ref]);
    }
    return out;
  }
  sectionHasTitle(sectionId: string, title: string) {
    const owned = new Set([...this.rows.values()].map((r) => r.lesson_id));
    return Promise.resolve(
      [...this.lessons.entries()].some(
        ([id, l]) => l.sectionId === sectionId && l.title === title && !owned.has(id),
      ),
    );
  }
  importPack(sourceKey: string, sectionId: string, pack: Json) {
    if (this.rows.has(sourceKey)) return Promise.reject(new Error('content_sources_pkey'));
    const p = pack as unknown as PackLike;
    const id = this.#id('d000');
    this.lessons.set(id, {
      id,
      sectionId,
      position: 99,
      status: 'draft',
      notes: p.lesson.notes_md ?? '',
      title: p.lesson.title,
      published: { lesson: false, parents: false },
    });
    const refs = this.#saveQuestions(p, {});
    this.rows.set(sourceKey, {
      source_key: sourceKey,
      lesson_id: id,
      pack_hash: null,
      question_refs: { ...refs },
      video_hash: null,
      video_upload_id: null,
      captions_hash: null,
    });
    return Promise.resolve({ lessonId: id, refs });
  }
  syncPack(lessonId: string, pack: Json, refs: Record<string, string>) {
    if (this.failSync) return Promise.reject(new Error('sync_lesson_pack: refused'));
    const p = pack as unknown as PackLike;
    const lesson = this.lessons.get(lessonId);
    if (!lesson) return Promise.reject(new Error('lesson not found'));
    lesson.title = p.lesson.title;
    lesson.notes = p.lesson.notes_md ?? '';
    return Promise.resolve(this.#saveQuestions(p, refs));
  }
  placeLesson(lessonId: string, place: { sectionId: string; position: number; notesMd?: string }) {
    if (this.failPlace) return Promise.reject(new Error('lessons.update: refused'));
    const lesson = this.lessons.get(lessonId)!;
    lesson.sectionId = place.sectionId;
    lesson.position = place.position;
    if (place.notesMd !== undefined) lesson.notes = place.notesMd;
    return Promise.resolve();
  }
  storePicture(lessonId: string, picture: { kind: ImageKind }) {
    if (++this.#pictureCalls === this.refusePicture) return Promise.resolve(null);
    const name = `${this.#id('e000')}.${picture.kind.ext}`;
    const set = this.pictures.get(lessonId) ?? new Set<string>();
    set.add(name);
    this.pictures.set(lessonId, set);
    return Promise.resolve(name);
  }
  listPictures(lessonId: string) {
    return Promise.resolve([...(this.pictures.get(lessonId) ?? [])]);
  }
  removePictures(lessonId: string, names: string[]) {
    for (const name of names) this.pictures.get(lessonId)?.delete(name);
    return Promise.resolve();
  }
  removeCaptions(paths: string[]) {
    for (const path of paths) this.captions.delete(path);
    return Promise.resolve();
  }
  narrationRows(keys: string[]) {
    return Promise.resolve(this.narrationRowsList.filter((r) => keys.includes(r.lesson_key)));
  }
  deleteNarrationRow(key: string, hash: string) {
    this.narrationRowsList = this.narrationRowsList.filter(
      (r) => !(r.lesson_key === key && r.narration_hash === hash),
    );
    return Promise.resolve();
  }
  narrationUrl(path: string) {
    return Promise.resolve(this.kept.has(path) ? `https://storage.example.com/sign/${path}` : null);
  }
  narrationKeptAny(key: string) {
    return Promise.resolve([...this.kept].some((p) => p.startsWith(`${key}/`)));
  }
  narrationUploadUrl(path: string) {
    return Promise.resolve(`https://storage.example.com/upload/${path}`);
  }
  /**
   * Like publish_content_lesson: a hidden lesson whose hashes are the published ones stays hidden,
   * and a section in hiddenSections (staff hid it after it was live) is left hidden.
   */
  setPublished(lessonId: string, published: boolean): Promise<PublishOutcome> {
    const lesson = this.lessons.get(lessonId)!;
    if (!published) {
      lesson.status = 'draft';
      lesson.published = { ...lesson.published, lesson: false };
      return Promise.resolve('unpublished');
    }
    if (lesson.withdrawn) return Promise.resolve('withdrawn');
    const row = [...this.rows.values()].find((r) => r.lesson_id === lessonId)!;
    if (lesson.status === 'draft' && publishedIsCurrent(row)) return Promise.resolve('kept_hidden');
    if (lesson.status === 'draft') {
      lesson.status = 'published';
      lesson.published = { lesson: true, parents: !this.hiddenSections.has(lesson.sectionId) };
    }
    row.published_pack_hash = row.pack_hash;
    row.published_video_hash = row.video_hash;
    return Promise.resolve('published');
  }
  /** What withdraw_content_lesson and restore_content_lesson wrote to audit_log. */
  withdrawals: { lessonId: string; withdrawn: Withdrawn | null }[] = [];
  withdraw(lessonId: string, withdrawn: Withdrawn) {
    const lesson = this.lessons.get(lessonId)!;
    const now = lesson.withdrawn;
    if (now?.reason === withdrawn.reason && now.date === withdrawn.date)
      return Promise.resolve(false);
    lesson.status = 'draft';
    lesson.withdrawn = { ...withdrawn };
    const row = [...this.rows.values()].find((r) => r.lesson_id === lessonId)!;
    row.published_pack_hash = null;
    row.published_video_hash = null;
    this.withdrawals.push({ lessonId, withdrawn });
    return Promise.resolve(true);
  }
  endWithdrawal(lessonId: string) {
    const lesson = this.lessons.get(lessonId);
    if (!lesson?.withdrawn) return Promise.resolve(false);
    lesson.withdrawn = null;
    this.withdrawals.push({ lessonId, withdrawn: null });
    return Promise.resolve(true);
  }
  unitHidden(lessonId: string) {
    return Promise.resolve(this.hiddenSections.has(this.lessons.get(lessonId)!.sectionId));
  }
  /** Deletes a lesson as an admin would in the panel: its source row goes with it. */
  deleteLesson(lessonId: string) {
    this.lessons.delete(lessonId);
    for (const [key, row] of this.rows) if (row.lesson_id === lessonId) this.rows.delete(key);
  }
}
