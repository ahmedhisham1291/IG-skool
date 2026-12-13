// ADR 0043: the attachments feature is shown in other features' screens only through the slots,
// so removing it means deleting its folder, its route and its line in src/slots.ts.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import '@/slots';
import { hasSlot } from '@/ui';

const features = path.join(__dirname, '..', 'features');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(name) ? [full] : [];
  });
}

describe('slots', () => {
  it('are filled by the entry layer', () => {
    expect(hasSlot('lessonFiles')).toBe(true);
    expect(hasSlot('kidFiles')).toBe(true);
    expect(hasSlot('classFiles')).toBe(true);
  });

  it('keep the other features free of imports of attachments', () => {
    const importers = readdirSync(features)
      .filter((name) => name !== 'attachments')
      .flatMap((name) => sourceFiles(path.join(features, name)))
      .filter((file) => readFileSync(file, 'utf8').includes("from '@/features/attachments'"))
      .map((file) => path.relative(features, file));
    expect(importers).toEqual([]);
  });
});
