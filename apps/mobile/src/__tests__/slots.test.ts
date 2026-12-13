// ADR 0043: the attachments feature is shown in other features' screens only through the slots,
// so removing it means deleting its folder, its route and its line in src/slots.ts.
import '@/slots';
import { hasSlot, slotShows } from '@/ui';

// The app has no Node types; these are the few calls the scan needs.
const { readdirSync, readFileSync, statSync } = jest.requireActual<{
  readdirSync(dir: string): string[];
  readFileSync(file: string, encoding: 'utf8'): string;
  statSync(file: string): { isDirectory(): boolean };
}>('fs');
const path = jest.requireActual<{
  join(...parts: string[]): string;
  dirname(file: string): string;
  relative(from: string, to: string): string;
}>('path');

const features = path.join(path.dirname(expect.getState().testPath ?? ''), '..', 'features');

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
    expect(slotShows('lessonLab', { slug: 'y8-1-3-square-cube-roots' })).toBe(true);
    expect(slotShows('lessonLab', { slug: 'y8-not-bundled' })).toBe(false);
  });

  it('keep the other features free of imports of attachments', () => {
    const importers = readdirSync(features)
      .filter((name) => name !== 'attachments')
      .flatMap((name) => sourceFiles(path.join(features, name)))
      .filter((file) => readFileSync(file, 'utf8').includes("from '@/features/attachments'"))
      .map((file) => path.relative(features, file));
    expect(importers).toEqual([]);
  });

  it('keep the other features free of imports of labs', () => {
    const importers = readdirSync(features)
      .filter((name) => name !== 'labs')
      .flatMap((name) => sourceFiles(path.join(features, name)))
      .filter((file) => readFileSync(file, 'utf8').includes("from '@/features/labs'"))
      .map((file) => path.relative(features, file));
    expect(importers).toEqual([]);
  });
});
