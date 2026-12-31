// The real UnitTestStore on supabase-js with the service role (content-publish, W66c).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Json, Withdrawn } from '@ig-skool/shared';
import { contentRuleError } from './content_rules.ts';
import { type WithdrawnColumns, withdrawnOf } from './supabase_content.ts';
import type { UnitTestRow, UnitTestStore, UnitTestSyncItem } from './unit_test_ports.ts';

type Result<T> = { data: T; error: { message: string; code?: string } | null };

function check<T>(result: Result<T>, what: string): T {
  if (result.error)
    throw contentRuleError(result.error) ?? new Error(`${what}: ${result.error.message}`);
  return result.data;
}

interface Selected {
  unit_key: string;
  assessment_id: string;
  test_hash: string | null;
  assessments: ({ published: boolean } & WithdrawnColumns) | null;
}

export class SupabaseUnitTestStore implements UnitTestStore {
  constructor(private readonly db: SupabaseClient) {}

  async unitTests(keys: string[]): Promise<UnitTestRow[]> {
    const res = await this.db
      .from('content_unit_tests')
      .select(
        'unit_key, assessment_id, test_hash, assessments(published, withdrawn_reason, withdrawn_on)',
      )
      .in('unit_key', keys);
    const rows = (check(res, 'content_unit_tests.select') ?? []) as unknown as Selected[];
    return rows.map((r) => ({
      unit_key: r.unit_key,
      assessment_id: r.assessment_id,
      test_hash: r.test_hash,
      published: r.assessments?.published ?? false,
      withdrawn: r.assessments ? withdrawnOf(r.assessments) : null,
    }));
  }

  async syncUnitTest(
    unitKey: string,
    sectionId: string,
    test: Json,
    items: UnitTestSyncItem[],
    testHash: string,
  ): Promise<{ assessmentId: string; created: boolean }> {
    const res = await this.db.rpc('sync_unit_test', {
      p_unit_key: unitKey,
      p_section_id: sectionId,
      p_test: test,
      p_items: items as unknown as Json,
      p_test_hash: testHash,
    });
    const data = check(res, 'sync_unit_test') as { assessment_id: string; created: boolean };
    return { assessmentId: data.assessment_id, created: data.created };
  }

  async setLessons(unitKey: string, lessons: Record<string, string>): Promise<void> {
    check(
      await this.db.rpc('set_unit_test_lessons', { p_unit_key: unitKey, p_lessons: lessons }),
      'set_unit_test_lessons',
    );
  }

  async publishUnitTest(assessmentId: string): Promise<number> {
    const res = await this.db.rpc('publish_unit_test', { p_assessment_id: assessmentId });
    return Number(check(res, 'publish_unit_test'));
  }

  async withdraw(assessmentId: string, withdrawn: Withdrawn): Promise<boolean> {
    const res = await this.db.rpc('withdraw_unit_test', {
      p_assessment_id: assessmentId,
      p_reason: withdrawn.reason,
      p_on: withdrawn.date,
    });
    return check(res, 'withdraw_unit_test') === true;
  }

  async endWithdrawal(assessmentId: string): Promise<boolean> {
    const res = await this.db.rpc('restore_unit_test', { p_assessment_id: assessmentId });
    return check(res, 'restore_unit_test') === true;
  }
}
