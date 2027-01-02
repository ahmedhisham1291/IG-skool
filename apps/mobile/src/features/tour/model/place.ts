// Where the light and the card of a step go (docs/adr/0196). Pure geometry in points.
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Frame {
  width: number;
  height: number;
  /** Kept free of the card: the status bar and the home indicator. */
  top: number;
  bottom: number;
}

const PAD = 6;
const GAP = 12;

/** The place with a little room around it, cut to the screen; null when too little of it shows. */
export function lit(place: Rect, grow: { x: number; bottom: number }, frame: Frame): Rect | null {
  const left = Math.max(0, place.x - PAD - grow.x);
  const top = Math.max(0, place.y - PAD);
  const right = Math.min(frame.width, place.x + place.width + PAD + grow.x);
  const bottom = Math.min(frame.height, place.y + place.height + PAD + grow.bottom);
  if (right - left < 24 || bottom - top < 24) return null;
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/** The top of the card: under the light, else over it, else at the foot of the screen. */
export function cardTop(hole: Rect | null, cardHeight: number, frame: Frame): number {
  const last = frame.height - frame.bottom - GAP - cardHeight;
  const first = frame.top + GAP;
  if (!hole) return Math.max(first, (frame.height - cardHeight) / 2);
  const under = hole.y + hole.height + GAP;
  if (under <= last) return under;
  const over = hole.y - GAP - cardHeight;
  return over >= first ? over : Math.max(first, last);
}
