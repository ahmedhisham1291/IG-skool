// The data content-publish needs for unit tests (W66c, docs/adr/0067). `supabase_unit_tests.ts`
// implements it with the service role; `testing/fake_unit_tests.ts` in memory.
import type { Json, Withdrawn } from '@ig-skool/shared';

/** A content_unit_tests row with its exam's published flag. */
export interface UnitTestRow {
  unit_key: string;
  assessment_id: string;
  test_hash: string | null;
  published: boolean;
  /** The marker of adr 0129, or null. */
  withdrawn: Withdrawn | null;
}

/** One item of a unit test as sync_unit_test takes it. */
export type UnitTestSyncItem = ({ question_id: string } | { own_ref: string }) & {
  marks?: number;
  /** The item's slot (adr 0115); null: a slot of its own. */
  slot?: number | null;
};

export interface UnitTestStore {
  unitTests(keys: string[]): Promise<UnitTestRow[]>;
  /** sync_unit_test: the exam updated in place (or made) and recorded, in one transaction. */
  syncUnitTest(
    unitKey: string,
    sectionId: string,
    test: Json,
    items: UnitTestSyncItem[],
    testHash: string,
  ): Promise<{ assessmentId: string; created: boolean }>;
  /** set_unit_test_lessons: the lesson of each own question by ref, exactly these (adr 0183). */
  setLessons(unitKey: string, lessons: Record<string, string>): Promise<void>;
  /**
   * publish_unit_test: published once every lesson of its section is; the lessons waiting. 0 with
   * the test still unpublished: staff hid it and its file is the one last live (adr 0074).
   */
  publishUnitTest(assessmentId: string): Promise<number>;
  /** withdraw_unit_test: off with this marker, logged; false when it already had it (adr 0129). */
  withdraw(assessmentId: string, withdrawn: Withdrawn): Promise<boolean>;
  /** restore_unit_test: the marker taken off and logged; false when there was none. */
  endWithdrawal(assessmentId: string): Promise<boolean>;
}
