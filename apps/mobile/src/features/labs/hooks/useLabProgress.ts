// How far the kid got in each lab, for this app session only: kept in memory, never sent or
// stored (progress writes are Edge-Function-only; see docs/adr/0034 for the follow-up).
import type { LabProgress } from '@ig-skool/shared';
import { create } from 'zustand';

interface LabProgressState {
  bySlug: Readonly<Record<string, LabProgress>>;
  report: (slug: string, progress: LabProgress) => void;
}

export const useLabProgressStore = create<LabProgressState>((set) => ({
  bySlug: {},
  report: (slug, progress) => set((state) => ({ bySlug: { ...state.bySlug, [slug]: progress } })),
}));

/** The progress of one lab in this session, or null before its first report. */
export function useLabProgress(slug: string): LabProgress | null {
  return useLabProgressStore((state) =>
    Object.hasOwn(state.bySlug, slug) ? (state.bySlug[slug] ?? null) : null,
  );
}
