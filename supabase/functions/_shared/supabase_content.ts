// The real ContentStore on supabase-js with the service role (content-publish, W48).
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  type AppSettingRow,
  CAPTIONS_BUCKET,
  featureKey,
  type FeatureName,
  isFeatureOn,
  readFeatureSwitches,
  type ImageKind,
  imageObjectName,
  type Json,
  LESSON_IMAGES_BUCKET,
  lessonImagePath,
  type Withdrawn,
} from '@ig-skool/shared';
import { contentRuleError } from './content_rules.ts';
import type {
  ContentStore,
  LessonState,
  LessonStatus,
  NarrationRow,
  PublishOutcome,
  SourceRow,
} from './content_ports.ts';

const NARRATION_BUCKET = 'narration';

type Result<T> = { data: T; error: { message: string; code?: string } | null };

function check<T>(result: Result<T>, what: string): T {
  if (result.error)
    throw contentRuleError(result.error) ?? new Error(`${what}: ${result.error.message}`);
  return result.data;
}

export interface WithdrawnColumns {
  withdrawn_reason: string | null;
  withdrawn_on: string | null;
}

/** The marker of a lessons or assessments row (adr 0129), or null. */
export function withdrawnOf(row: WithdrawnColumns): Withdrawn | null {
  return row.withdrawn_on === null || row.withdrawn_reason === null
    ? null
    : { reason: row.withdrawn_reason, date: row.withdrawn_on };
}

const SOURCE_COLUMNS =
  'source_key, lesson_id, pack_hash, question_refs, video_hash, video_upload_id, captions_hash, published_pack_hash, published_video_hash';

export class SupabaseContentStore implements ContentStore {
  constructor(private readonly db: SupabaseClient) {}

  async publishTokenLive(tokenHash: string): Promise<boolean> {
    const res = await this.db
      .from('content_publish_tokens')
      .select('token_hash')
      .eq('token_hash', tokenHash)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();
    return check(res, 'content_publish_tokens.select') !== null;
  }

  async featureOn(name: FeatureName): Promise<boolean> {
    const res = await this.db.from('app_settings').select('key, value').eq('key', featureKey(name));
    const rows = (check(res, 'app_settings.select') ?? []) as AppSettingRow[];
    return isFeatureOn(readFeatureSwitches(rows), name);
  }

  async sources(keys: string[]): Promise<SourceRow[]> {
    const res = await this.db.from('content_sources').select(SOURCE_COLUMNS).in('source_key', keys);
    return (check(res, 'content_sources.select') ?? []) as SourceRow[];
  }

  async saveSource(row: SourceRow): Promise<void> {
    // The published hashes are left out: only publish_content_lesson writes them.
    const saved = {
      source_key: row.source_key,
      lesson_id: row.lesson_id,
      pack_hash: row.pack_hash,
      question_refs: row.question_refs,
      video_hash: row.video_hash,
      video_upload_id: row.video_upload_id,
      captions_hash: row.captions_hash,
    };
    check(await this.db.from('content_sources').upsert(saved), 'content_sources.upsert');
  }

  async lessonStates(lessonIds: string[]): Promise<Map<string, LessonState>> {
    if (lessonIds.length === 0) return new Map();
    const res = await this.db
      .from('lessons')
      .select('id, status, withdrawn_reason, withdrawn_on')
      .in('id', lessonIds);
    const rows = (check(res, 'lessons.select') ?? []) as (WithdrawnColumns & {
      id: string;
      status: LessonStatus;
    })[];
    return new Map(rows.map((r) => [r.id, { status: r.status, withdrawn: withdrawnOf(r) }]));
  }

  async ensureSubject(
    year: number,
    slug: string,
    title: string,
    position?: number,
  ): Promise<string | null> {
    const found = await this.db
      .from('subjects')
      .select('id, school_year')
      .eq('slug', slug)
      .maybeSingle();
    const row = check(found, 'subjects.select') as { id: string; school_year: number } | null;
    if (row) return row.school_year === year ? row.id : null;
    const made = await this.db
      .from('subjects')
      .insert({
        slug,
        title,
        school_year: year,
        position: position ?? (await this.nextSubjectPosition()),
        published: false,
      })
      .select('id')
      .single();
    return (check(made, 'subjects.insert') as { id: string }).id;
  }

  private async nextSubjectPosition(): Promise<number> {
    const last = await this.db
      .from('subjects')
      .select('position')
      .order('position', { ascending: false })
      .limit(1);
    return (
      Number((check(last, 'subjects.select')?.[0] as { position?: number })?.position ?? 0) + 1
    );
  }

  async ensureSection(
    subjectId: string,
    title: string,
    position: number,
    book?: string,
    adopt?: boolean,
    examsOnly?: boolean,
  ): Promise<string> {
    const own = await this.findSection(subjectId, title, book ?? null);
    if (own) return own;
    // A unit made before its year had books belongs to the year's main book: only that book takes
    // it over (W181, A-27); another book makes a unit of its own.
    const older =
      book !== undefined && adopt === true ? await this.findSection(subjectId, title, null) : null;
    if (older) {
      check(await this.db.from('sections').update({ book }).eq('id', older), 'sections.update');
      return older;
    }
    const made = await this.db
      .from('sections')
      .insert({
        subject_id: subjectId,
        title,
        position,
        published: false,
        book: book ?? null,
        exams_only: examsOnly ?? false,
      })
      .select('id')
      .single();
    return (check(made, 'sections.insert') as { id: string }).id;
  }

  private async findSection(
    subjectId: string,
    title: string,
    book: string | null,
  ): Promise<string | null> {
    const query = this.db
      .from('sections')
      .select('id')
      .eq('subject_id', subjectId)
      .eq('title', title);
    const found = await (book === null ? query.is('book', null) : query.eq('book', book))
      .order('created_at')
      .limit(1);
    const row = check(found, 'sections.select')?.[0] as { id: string } | undefined;
    return row?.id ?? null;
  }

  async setRecapCovers(recapId: string, lessonIds: string[]): Promise<void> {
    check(
      await this.db.rpc('set_recap_covers', { p_recap: recapId, p_lessons: lessonIds }),
      'set_recap_covers',
    );
  }

  async setPlacements(
    lessonId: string,
    places: { sectionId: string; position: number }[],
  ): Promise<void> {
    const keep = places.map((p) => p.sectionId);
    const stale = this.db.from('lesson_placements').delete().eq('lesson_id', lessonId);
    check(
      await (keep.length > 0 ? stale.not('section_id', 'in', `(${keep.join(',')})`) : stale),
      'lesson_placements.delete',
    );
    if (places.length === 0) return;
    const rows = places.map((p) => ({
      lesson_id: lessonId,
      section_id: p.sectionId,
      position: p.position,
    }));
    check(
      await this.db.from('lesson_placements').upsert(rows, { onConflict: 'lesson_id,section_id' }),
      'lesson_placements.upsert',
    );
  }

  async sectionHasTitle(sectionId: string, title: string): Promise<boolean> {
    // Only a lesson no folder owns counts: one the pipeline made may share the title (a one-topic
    // lesson beside the recap item it came from, docs/adr/0112).
    const res = await this.db
      .from('lessons')
      .select('id')
      .eq('section_id', sectionId)
      .eq('title', title)
      .limit(20);
    const ids = ((check(res, 'lessons.select') ?? []) as { id: string }[]).map((r) => r.id);
    if (ids.length === 0) return false;
    const owned = await this.db.from('content_sources').select('lesson_id').in('lesson_id', ids);
    const known = new Set(
      ((check(owned, 'content_sources.select') ?? []) as { lesson_id: string }[]).map(
        (r) => r.lesson_id,
      ),
    );
    return ids.some((id) => !known.has(id));
  }

  async importPack(sourceKey: string, sectionId: string, pack: Json) {
    const res = await this.db.rpc('import_content_lesson', {
      p_source_key: sourceKey,
      p_section_id: sectionId,
      p_pack: pack,
    });
    const data = check(res, 'import_content_lesson') as {
      lesson_id: string;
      refs: Record<string, string>;
    };
    return { lessonId: data.lesson_id, refs: data.refs };
  }

  async syncPack(lessonId: string, pack: Json, refs: Record<string, string>) {
    const res = await this.db.rpc('sync_lesson_pack', {
      p_lesson_id: lessonId,
      p_pack: pack,
      p_refs: refs,
    });
    return check(res, 'sync_lesson_pack') as Record<string, string>;
  }

  async placeLesson(
    lessonId: string,
    place: { sectionId: string; position: number; notesMd?: string },
  ): Promise<void> {
    const patch: Record<string, unknown> = {
      section_id: place.sectionId,
      position: place.position,
    };
    if (place.notesMd !== undefined) patch.notes_md = place.notesMd;
    check(await this.db.from('lessons').update(patch).eq('id', lessonId), 'lessons.update');
  }

  async storePicture(
    lessonId: string,
    picture: { bytes: Uint8Array; kind: ImageKind },
  ): Promise<string | null> {
    const name = imageObjectName(crypto.randomUUID(), picture.kind);
    const res = await this.db.storage
      .from(LESSON_IMAGES_BUCKET)
      .upload(lessonImagePath(lessonId, name), picture.bytes, {
        contentType: picture.kind.contentType,
        upsert: false,
      });
    return res.error ? null : name;
  }

  async listPictures(lessonId: string): Promise<string[]> {
    const res = await this.db.storage.from(LESSON_IMAGES_BUCKET).list(lessonId, { limit: 1000 });
    if (res.error) throw new Error(`lesson-images.list: ${res.error.message}`);
    return (res.data ?? []).map((f) => f.name);
  }

  async removePictures(lessonId: string, names: string[]): Promise<void> {
    const res = await this.db.storage
      .from(LESSON_IMAGES_BUCKET)
      .remove(names.map((name) => lessonImagePath(lessonId, name)));
    if (res.error) throw new Error(`lesson-images.remove: ${res.error.message}`);
  }

  async removeCaptions(paths: string[]): Promise<void> {
    if (paths.length === 0) return;
    const res = await this.db.storage.from(CAPTIONS_BUCKET).remove(paths);
    if (res.error) throw new Error(`captions.remove: ${res.error.message}`);
  }

  async narrationRows(keys: string[]): Promise<NarrationRow[]> {
    const res = await this.db
      .from('content_narration_sources')
      .select('lesson_key, url, narration_hash, edits')
      .in('lesson_key', keys);
    return (check(res, 'content_narration_sources.select') ?? []) as NarrationRow[];
  }

  async deleteNarrationRow(key: string, narrationHash: string): Promise<void> {
    check(
      await this.db
        .from('content_narration_sources')
        .delete()
        .eq('lesson_key', key)
        .eq('narration_hash', narrationHash),
      'content_narration_sources.delete',
    );
  }

  async narrationUrl(path: string, expiresInS: number): Promise<string | null> {
    const res = await this.db.storage.from(NARRATION_BUCKET).createSignedUrl(path, expiresInS);
    if (res.error) {
      const status = (res.error as { statusCode?: string | number }).statusCode;
      if (String(status) === '404' || /not found/i.test(res.error.message)) return null;
      throw new Error(`narration.sign: ${res.error.message}`);
    }
    return res.data?.signedUrl ?? null;
  }

  async narrationKeptAny(key: string): Promise<boolean> {
    const res = await this.db.storage.from(NARRATION_BUCKET).list(key, { limit: 1 });
    if (res.error) throw new Error(`narration.list: ${res.error.message}`);
    return (res.data ?? []).length > 0;
  }

  async narrationUploadUrl(path: string): Promise<string> {
    const res = await this.db.storage
      .from(NARRATION_BUCKET)
      .createSignedUploadUrl(path, { upsert: true });
    if (res.error || !res.data) throw new Error(`narration.upload_sign: ${res.error?.message}`);
    return res.data.signedUrl;
  }

  async setPublished(lessonId: string, published: boolean): Promise<PublishOutcome> {
    if (published) {
      const res = await this.db.rpc('publish_content_lesson', { p_lesson_id: lessonId });
      return check(res, 'publish_content_lesson') as PublishOutcome;
    }
    check(
      await this.db.from('lessons').update({ status: 'draft' }).eq('id', lessonId),
      'lessons.update',
    );
    return 'unpublished';
  }

  async withdraw(lessonId: string, withdrawn: Withdrawn): Promise<boolean> {
    const res = await this.db.rpc('withdraw_content_lesson', {
      p_lesson_id: lessonId,
      p_reason: withdrawn.reason,
      p_on: withdrawn.date,
    });
    return check(res, 'withdraw_content_lesson') === true;
  }

  async endWithdrawal(lessonId: string): Promise<boolean> {
    const res = await this.db.rpc('restore_content_lesson', { p_lesson_id: lessonId });
    return check(res, 'restore_content_lesson') === true;
  }

  async unitHidden(lessonId: string): Promise<boolean> {
    const res = await this.db
      .from('lessons')
      .select('sections(published, subjects(published))')
      .eq('id', lessonId)
      .maybeSingle();
    const row = check(res, 'lessons.select') as unknown as {
      sections: { published: boolean; subjects: { published: boolean } | null } | null;
    } | null;
    return !(row?.sections?.published && row.sections.subjects?.published);
  }
}
