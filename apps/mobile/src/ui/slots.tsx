// A typed slot registry (ADR 0043): a host screen leaves a place for another feature's view
// without importing that feature. The entry layer (src/slots.ts) fills the slots once; a slot
// with nothing registered renders nothing, so removing a feature leaves its hosts working.
import type { Href } from 'expo-router';
import type { ComponentType } from 'react';

/** Every slot and the props its host passes. */
export interface SlotProps {
  /** The Files tab of a lesson. */
  lessonFiles: { lessonId: string };
  /** Files for one kid; `canAdd` for a teacher, who may add and remove their own. */
  kidFiles: { kidId: string; canAdd: boolean };
  /** Files for one class, on the teacher's class page. */
  classFiles: { classId: string };
  /** The Lab tab of a lesson, for the lab the lesson names. */
  lessonLab: { slug: string };
  /** The highlighted way to the lab of a lesson, at the top of the lesson (docs/adr/0199). */
  labCard: { slug: string };
  /** A line to the lab before the lesson's quiz; nothing once the lab is finished. */
  labBeforeQuiz: { slug: string };
  /** A line to the lab after a weak quiz, of which only the quiz is known. */
  labAfterQuiz: { assessmentId: string };
  /** The labs of a chapter's lessons for one child, on the parent's page. */
  kidLabs: { kidId: string; lessons: readonly { id: string; title: string }[] };
  /** One lab in a chapter's list of labs, under its lesson's title. */
  labRow: { slug: string; title: string; number: number; last: boolean };
}

export type SlotName = keyof SlotProps;

/** The gallery's mock states of a slot: a list with samples, or the empty state. */
export type SlotSample = 'ready' | 'empty';

export interface SlotFill<N extends SlotName> {
  /** The connected view the app shows. */
  live: ComponentType<SlotProps[N]>;
  /** The same view with mock data, for the gallery of a host screen. */
  sample: ComponentType<SlotProps[N] & { state: SlotSample }>;
  /** Where the host's own action for this slot goes (for example "Add a file"), if it has one. */
  action?: (props: SlotProps[N]) => Href;
  /** Whether the fill has something to show for these props; without it, always. */
  shows?: (props: SlotProps[N]) => boolean;
  /** A hook that reads whether there is something to show, for a fill that must ask the server. */
  useHasContent?: (props: SlotProps[N]) => boolean;
}

export type SlotFills = { [N in SlotName]?: SlotFill<N> };

const registry: SlotFills = {};

/** Fill slots; a later fill of the same slot replaces the earlier one. */
export function registerSlots(fills: SlotFills): void {
  Object.assign(registry, fills);
}

/** Empty every slot (for tests). */
export function clearSlots(): void {
  for (const name of Object.keys(registry) as SlotName[]) delete registry[name];
}

export function hasSlot(name: SlotName): boolean {
  return registry[name] !== undefined;
}

/** Whether the slot is filled and its fill has something to show for these props. */
export function slotShows<N extends SlotName>(name: N, props: SlotProps[N]): boolean {
  const fill = registry[name] as SlotFill<N> | undefined;
  return fill !== undefined && (fill.shows?.(props) ?? true);
}

const useNothingAsked = () => true;

/**
 * Whether the filled slot has content, read from the server by the fill; false until that is known.
 * The slots are filled once, before the first screen, so the hook of a slot never changes.
 */
export function useSlotHasContent<N extends SlotName>(name: N, props: SlotProps[N]): boolean {
  const fill = registry[name] as SlotFill<N> | undefined;
  const useContent = fill?.useHasContent ?? useNothingAsked;
  return useContent(props) && fill !== undefined;
}

/** The route of the slot's action, or undefined when the slot is empty or has no action. */
export function slotAction<N extends SlotName>(name: N, props: SlotProps[N]): Href | undefined {
  const fill = registry[name] as SlotFill<N> | undefined;
  return fill?.action?.(props);
}

export type SlotElementProps<N extends SlotName> = SlotProps[N] & {
  name: N;
  /** Set by a gallery entry: render the mock state instead of the connected view. */
  sample?: SlotSample;
};

/** Render what fills the slot `name`, or nothing when the slot is empty. */
export function Slot<N extends SlotName>(props: SlotElementProps<N>) {
  const { name, sample, ...rest } = props;
  const fill = registry[name] as SlotFill<N> | undefined;
  if (!fill) return null;
  // The registry pairs each name with its own props, which TypeScript cannot follow through a
  // generic index; the host's props were checked against SlotProps[N] at the call.
  if (sample) {
    const Sample = fill.sample as ComponentType<{ state: SlotSample }>;
    return <Sample {...rest} state={sample} />;
  }
  const Live = fill.live as ComponentType<object>;
  return <Live {...rest} />;
}
