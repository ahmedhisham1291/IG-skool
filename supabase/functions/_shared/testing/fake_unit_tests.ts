// UnitTestStore in memory for the content-publish tests (W66c).
import type { Json } from '@ig-skool/shared';
import type { UnitTestRow, UnitTestStore, UnitTestSyncItem } from '../unit_test_ports.ts';

export interface FakeUnitTest {
  sectionId: string;
  title: string;
  items: UnitTestSyncItem[];
  published: boolean;
}

export class FakeUnitTestStore implements UnitTestStore {
  rows = new Map<string, Omit<UnitTestRow, 'published'>>();
  exams = new Map<string, FakeUnitTest>();
  /** Lessons not yet published, by section id. */
  waiting = new Map<string, number>();
  #n = 0;

  unitTests(keys: string[]): Promise<UnitTestRow[]> {
    return Promise.resolve(
      keys.flatMap((k) => {
        const row = this.rows.get(k);
        return row ? [{ ...row, published: this.exams.get(row.assessment_id)!.published }] : [];
      }),
    );
  }

  syncUnitTest(
    unitKey: string,
    sectionId: string,
    test: Json,
    items: UnitTestSyncItem[],
    testHash: string,
  ) {
    const known = this.rows.get(unitKey);
    const id =
      known?.assessment_id ?? `e0000000-0000-4000-8000-${String(++this.#n).padStart(12, '0')}`;
    const before = this.exams.get(id);
    const title = (test as { title: string }).title;
    this.exams.set(id, { sectionId, title, items, published: before?.published ?? false });
    this.rows.set(unitKey, { unit_key: unitKey, assessment_id: id, test_hash: testHash });
    return Promise.resolve({ assessmentId: id, created: !known });
  }

  publishUnitTest(assessmentId: string) {
    const exam = this.exams.get(assessmentId)!;
    const waiting = this.waiting.get(exam.sectionId) ?? 0;
    if (waiting === 0) exam.published = true;
    return Promise.resolve(waiting);
  }
}
