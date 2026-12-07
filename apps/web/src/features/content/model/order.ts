// Ordering: positions are 0, 1, 2... in the order on screen.

/** A copy of `items` with the item at `from` moved to `to`. Out-of-range moves change nothing. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  if (from === to || from < 0 || to < 0 || from >= next.length || to >= next.length) return next;
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) next.splice(to, 0, moved);
  return next;
}

/** The rows whose position must change so that `ids` are stored in this order. */
export function positionUpdates(
  ids: readonly string[],
  current: ReadonlyMap<string, number>,
): Array<{ id: string; position: number }> {
  return ids
    .map((id, position) => ({ id, position }))
    .filter(({ id, position }) => current.get(id) !== position);
}

/** The position for a new item at the end of a list. */
export function nextPosition(positions: readonly number[]): number {
  return positions.length === 0 ? 0 : Math.max(...positions) + 1;
}

/** Whether two lists hold the same ids, each once (a reorder may not add or drop rows). */
export function sameMembers(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length || new Set(a).size !== a.length) return false;
  const set = new Set(b);
  return a.every((id) => set.has(id));
}
