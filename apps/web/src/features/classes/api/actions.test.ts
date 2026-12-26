import { beforeEach, describe, expect, it, vi } from 'vitest';

// While `feature.teachers` is off (docs/adr/0124) the panel makes no class and fills none.

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }));

const world = vi.hoisted(() => ({ teachers: false, writes: [] as string[] }));
const ID = '20000000-0000-4000-8000-000000000001';

vi.mock('@/lib/feature-switches', () => ({
  getFeatureSwitches: async () => ({ teachers: world.teachers }),
}));
vi.mock('@/lib/data/staff-client', () => ({
  staffClient: async () => ({
    supabase: {
      from: (table: string) => ({
        insert: () => {
          world.writes.push(`insert ${table}`);
          return { select: () => ({ single: async () => ({ data: { id: ID }, error: null }) }) };
        },
        update: () => {
          world.writes.push(`update ${table}`);
          return { eq: () => ({ select: async () => ({ data: [{ id: ID }], error: null }) }) };
        },
        upsert: async () => {
          world.writes.push(`upsert ${table}`);
          return { error: null };
        },
      }),
    },
  }),
}));

const { addMember, createClass, updateClass } = await import('./actions');

const run = async () => [
  await createClass({ name: 'Year 8 Blue', subjectId: ID, teacherId: null }),
  await updateClass({ id: ID, name: 'Year 8 Blue', teacherId: null }),
  await addMember({ classId: ID, kidId: ID }),
];

beforeEach(() => {
  world.writes = [];
});

describe('class actions and feature.teachers', () => {
  it('are refused while it is off, and write nothing', async () => {
    world.teachers = false;
    expect(await run()).toEqual(Array(3).fill({ ok: false, code: 'feature_off' }));
    expect(world.writes).toEqual([]);
  });

  it('write while it is on', async () => {
    world.teachers = true;
    expect((await run()).every((r) => r.ok)).toBe(true);
    expect(world.writes).toEqual(['insert classes', 'update classes', 'upsert class_members']);
  });
});
