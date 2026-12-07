'use client';

import { GripVertical } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { moveItem } from '../model/order';

// A list the user reorders by dragging a handle, or by focusing the handle and pressing the up
// and down arrow keys. The new order shows at once; when saving fails it goes back.

interface SortableListProps<T> {
  items: readonly T[];
  getId: (item: T) => string;
  getLabel: (item: T) => string;
  /** Save the order; resolve false to put the old order back. */
  onReorder: (ids: string[]) => Promise<boolean>;
  /** Names the list for screen readers. */
  label: string;
  renderItem: (item: T, handle: React.ReactNode) => React.ReactNode;
  className?: string;
  itemClassName?: string;
}

interface Override {
  base: readonly unknown[];
  ids: string[];
}

function SortableList<T>({
  items,
  getId,
  getLabel,
  onReorder,
  label,
  renderItem,
  className,
  itemClassName,
}: SortableListProps<T>) {
  // The order the user made, kept until new items arrive from the server.
  const [override, setOverride] = React.useState<Override | null>(null);
  const [dragging, setDragging] = React.useState<number | null>(null);
  const [over, setOver] = React.useState<number | null>(null);
  const [announcement, setAnnouncement] = React.useState('');
  const handles = React.useRef(new Map<string, HTMLButtonElement>());
  const rows = React.useRef(new Map<string, HTMLLIElement>());
  const instructionsId = React.useId();

  const shown = React.useMemo(() => {
    if (!override || override.base !== items) return [...items];
    const byId = new Map(items.map((item) => [getId(item), item]));
    const ordered = override.ids.map((id) => byId.get(id)).filter((i): i is T => i !== undefined);
    return ordered.length === items.length ? ordered : [...items];
  }, [items, override, getId]);

  async function commit(from: number, to: number) {
    if (from === to) return;
    const next = moveItem(shown, from, to);
    const ids = next.map(getId);
    const moved = next[to];
    setOverride({ base: items, ids });
    if (moved) {
      setAnnouncement(strings.content.order.moved(getLabel(moved), to + 1, next.length));
    }
    const ok = await onReorder(ids);
    if (!ok) setOverride(null);
  }

  function onKeyDown(event: React.KeyboardEvent, index: number, id: string) {
    const to = event.key === 'ArrowUp' ? index - 1 : event.key === 'ArrowDown' ? index + 1 : null;
    if (to === null || to < 0 || to >= shown.length) return;
    event.preventDefault();
    void commit(index, to);
    // Moving a node can drop its focus; put it back on the same handle.
    requestAnimationFrame(() => handles.current.get(id)?.focus());
  }

  function endDrag() {
    setDragging(null);
    setOver(null);
  }

  return (
    <>
      <p id={instructionsId} className="sr-only">
        {strings.content.order.instructions}
      </p>
      <ul aria-label={label} className={className}>
        {shown.map((item, index) => {
          const id = getId(item);
          const handle = (
            <button
              type="button"
              draggable
              ref={(node) => {
                if (node) handles.current.set(id, node);
                else handles.current.delete(id);
              }}
              aria-label={strings.content.order.handle(getLabel(item))}
              aria-describedby={instructionsId}
              title={strings.content.order.instructions}
              onKeyDown={(event) => onKeyDown(event, index, id)}
              onDragStart={(event) => {
                event.stopPropagation();
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', id);
                const row = rows.current.get(id);
                if (row) event.dataTransfer.setDragImage(row, 24, 22);
                setDragging(index);
              }}
              onDragEnd={endDrag}
              className="flex size-11 shrink-0 cursor-grab items-center justify-center rounded-[10px] text-text-muted transition-colors hover:bg-fill hover:text-ink active:cursor-grabbing"
            >
              <GripVertical className="size-5" strokeWidth={1.5} aria-hidden />
            </button>
          );
          return (
            <li
              key={id}
              ref={(node) => {
                if (node) rows.current.set(id, node);
                else rows.current.delete(id);
              }}
              data-dragging={dragging === index || undefined}
              data-drop={
                dragging !== null && over === index && over !== dragging
                  ? over < dragging
                    ? 'before'
                    : 'after'
                  : undefined
              }
              onDragOver={(event) => {
                if (dragging === null) return;
                event.preventDefault();
                event.stopPropagation();
                event.dataTransfer.dropEffect = 'move';
                if (over !== index) setOver(index);
              }}
              onDrop={(event) => {
                if (dragging === null) return;
                event.preventDefault();
                event.stopPropagation();
                void commit(dragging, index);
                endDrag();
              }}
              className={cn(
                'relative transition-opacity duration-(--duration-press)',
                'data-[dragging]:opacity-40',
                'data-[drop=before]:before:absolute data-[drop=before]:before:inset-x-0 data-[drop=before]:before:-top-px data-[drop=before]:before:h-0.5 data-[drop=before]:before:bg-sky-deep',
                'data-[drop=after]:after:absolute data-[drop=after]:after:inset-x-0 data-[drop=after]:after:-bottom-px data-[drop=after]:after:h-0.5 data-[drop=after]:after:bg-sky-deep',
                itemClassName,
              )}
            >
              {renderItem(item, handle)}
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  );
}

export { SortableList };
