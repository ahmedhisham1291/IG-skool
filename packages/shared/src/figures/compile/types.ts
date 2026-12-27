import type { DrawnOf, DrawnSingle } from '../schema/drawn.ts';

export interface Compiled<K extends DrawnSingle['kind'] = DrawnSingle['kind']> {
  drawn: DrawnOf<K>;
  /** The letters that stand for a measure of the figure: what a kid may have to work out. */
  letters: string[];
}

export interface CompiledSingle {
  drawn: DrawnSingle;
  letters: string[];
}
