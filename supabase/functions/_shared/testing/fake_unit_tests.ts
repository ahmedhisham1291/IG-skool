// UnitTestStore in memory for the content-publish tests (W66c).
import type { Json, Withdrawn } from '@ig-skool/shared';
import type { UnitTestRow, UnitTestStore, UnitTestSyncItem } from '../unit_test_ports.ts';

export interface FakeUnitTest {
  sectionId: string;
  title: string;
  items: UnitTestSyncItem[];
  published: boolean;
  withdrawn?: Withdrawn | null;
}

export class FakeUnitTestStore implements UnitTestStore {
  rows = new Map<string, Omit<UnitTestRow, 'published' | 'withdrawn'>>();
  exams = new Map<string, FakeUnitTest>();
  /** The test_hash last live, by unit key (content_unit_tests.published_test_hash). */
  publishedHash = new Map<string, string>();
  /** Lessons not yet published, by section id. */
  waiting = new Map<string, number>();
  #n = 0;

  unitTests(keys: string[]): Promise<UnitTestRow[]> {
    return Promise.resolve(
      keys.flatMap((k) => {
        const row = this.rows.get(k);
        if (!row) return [];
        const { published, withdrawn } = this.exams.get(row.assessment_id)!;
        return [{ ...row, published, withdrawn: withdrawn ?? null }];
      }),
    );
  }

  /** The last test, as the database was sent it. */
  lastTest: Json = null;
  syncUnitTest(
    unitKey: string,
    sectionId: string,
    test: Json,
    items: UnitTestSyncItem[],
    testHash: string,
  ) {
    this.lastTest = test;
    const known = this.rows.get(unitKey);
    const id =
      known?.assessment_id ?? `e0000000-0000-4000-8000-${String(++this.#n).padStart(12, '0')}`;
    const before = this.exams.get(id);
    const title = (test as { title: string }).title;
    this.exams.set(id, {
      ...before,
      sectionId,
      title,
      items,
      published: before?.published ?? false,
    });
    this.rows.set(unitKey, { unit_key: unitKey, assessment_id: id, test_hash: testHash });
    return Promise.resolve({ assessmentId: id, created: !known });
  }

  /** The lesson of each own question, by unit key and ref. */
  lessons = new Map<string, Record<string, string>>();
  setLessons(unitKey: string, lessons: Record<string, string>) {
    this.lessons.set(unitKey, lessons);
    return Promise.resolve();
  }

  /** Like publish_unit_test: a hidden test whose hash is the one last live stays hidden. */
  publishUnitTest(assessmentId: string) {
    const exam = this.exams.get(assessmentId)!;
    if (exam.withdrawn) return Promise.resolve(0);
    const waiting = this.waiting.get(exam.sectionId) ?? 0;
    const row = [...this.rows.values()].find((r) => r.assessment_id === assessmentId)!;
    const keptHidden = !exam.published && this.publishedHash.get(row.unit_key) === row.test_hash;
    if (waiting === 0 && !keptHidden) {
      exam.published = true;
      if (row.test_hash) this.publishedHash.set(row.unit_key, row.test_hash);
    }
    return Promise.resolve(waiting);
  }

  withdraw(assessmentId: string, withdrawn: Withdrawn) {
    const exam = this.exams.get(assessmentId)!;
    if (exam.withdrawn?.reason === withdrawn.reason && exam.withdrawn.date === withdrawn.date)
      return Promise.resolve(false);
    Object.assign(exam, { published: false, withdrawn });
    for (const row of this.rows.values())
      if (row.assessment_id === assessmentId) this.publishedHash.delete(row.unit_key);
    return Promise.resolve(true);
  }

  endWithdrawal(assessmentId: string) {
    const exam = this.exams.get(assessmentId)!;
    const had = Boolean(exam.withdrawn);
    exam.withdrawn = null;
    return Promise.resolve(had);
  }
}
