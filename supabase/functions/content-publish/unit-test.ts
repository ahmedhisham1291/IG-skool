// content-publish, kinds "unit_test_state" and "unit_test" (W66c, docs/adr/0067): a unit folder's
// unit-test.json onto the project as one exam of the unit's section. The file is read by the
// shared schema; its lesson questions are found by the lesson folders' recorded refs (the same
// questions, never copies) and must belong to this unit. sync_unit_test updates the exam in place
// and records it in one transaction, so attempts are never touched and a re-run is safe.
import { AppError, isLessonItem, type Json, parseUnitTest, type UnitTest } from '@ig-skool/shared';
import type { z } from 'zod';
import type { UnitTestSyncItem } from '../_shared/unit_test_ports.ts';
import type { PublishDeps } from './deps.ts';
import { sectionFor } from './import.ts';
import type { input, output } from './schema.ts';

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;
type Of<K extends Input['kind']> = Extract<Input, { kind: K }>;

export async function unitTestState(
  deps: PublishDeps,
  body: Of<'unit_test_state'>,
): Promise<Output> {
  const rows = await deps.unitTests.unitTests(body.units);
  return { kind: 'unit_test_state', units: rows };
}

/** The items with each lesson question resolved to its id; refused when one is not imported. */
async function resolveItems(
  deps: PublishDeps,
  unitKey: string,
  items: UnitTest['items'],
): Promise<UnitTestSyncItem[]> {
  const keys = [...new Set(items.filter(isLessonItem).map((i) => `${unitKey}/${i.lesson}`))];
  const sources = new Map(
    (keys.length > 0 ? await deps.content.sources(keys) : []).map((s) => [s.source_key, s]),
  );
  return items.map((item) => {
    const marks = item.marks === undefined ? {} : { marks: item.marks };
    // Always sent, null for none, so a slot taken out of the file is taken out of the exam.
    const slot = { slot: item.slot ?? null };
    if (!isLessonItem(item)) return { own_ref: item.ref, ...marks, ...slot };
    const id = sources.get(`${unitKey}/${item.lesson}`)?.question_refs[item.ref];
    if (!id)
      throw new AppError('conflict', 'A lesson question of the unit test is not imported yet.');
    return { question_id: id, ...marks, ...slot };
  });
}

export async function importUnitTest(deps: PublishDeps, body: Of<'unit_test'>): Promise<Output> {
  const parsed = parseUnitTest(body.test_text);
  if (!parsed.ok) throw new AppError('bad_request', 'The unit test does not pass the schema.');
  const [known] = await deps.unitTests.unitTests([body.unit_key]);
  let assessmentId = known?.assessment_id ?? '';
  let created = false;
  const changed = known?.test_hash !== body.test_hash;
  if (changed) {
    const items = await resolveItems(deps, body.unit_key, parsed.test.items);
    const sectionId = await sectionFor(deps, body);
    const saved = await deps.unitTests.syncUnitTest(
      body.unit_key,
      sectionId,
      parsed.test as unknown as Json,
      items,
      body.test_hash,
    );
    assessmentId = saved.assessmentId;
    created = saved.created;
    await deps.store.audit({
      actor_id: null,
      action: 'content.unit_test_published',
      entity: 'assessment',
      entity_id: assessmentId,
      data: { source: body.unit_key, created },
    });
  }
  const waiting = body.publish ? await deps.unitTests.publishUnitTest(assessmentId) : null;
  const [after] = await deps.unitTests.unitTests([body.unit_key]);
  const published = after?.published ?? false;
  return {
    kind: 'unit_test',
    assessment_id: assessmentId,
    created,
    changed,
    published,
    lessons_waiting: waiting ?? 0,
    // No lesson waits and the server left it unpublished: staff hid it (adr 0074).
    kept_hidden: waiting === 0 && !published,
  };
}
