// Question figures (docs/adr/0135): data in the pack, drawn by one function. The apps use the drawn
// form only: `fitFigure`, `describeFigure` and `readDrawnFigure`.
export { drawFigure, type PanelScene } from './draw/index.ts';
export { describeFigure } from './describe/index.ts';
export type { DrawOptions, Scene, SceneItem, Tone } from './scene.ts';
export { holdUnits } from './scene.ts';
export { DRAWN_VERSION, type DrawnFigure, drawnFigureSchema } from './schema/drawn.ts';
export {
  FIGURE_MAX_BYTES,
  type Figure,
  type FigureInput,
  type FigureKind,
  figureSchema,
} from './schema/index.ts';
export { compileFigure, FigureError, repeatable } from './compile/index.ts';
export { type FigureCheck, figureCheckSchema } from './check/schema.ts';
export { figureKeyProblem } from './check/index.ts';
export { CHECK_WIDTH, fitFigure, layoutProblems } from './layout.ts';
export {
  carriesFigure,
  checkQuestionFigures,
  FIGURE_FIELDS,
  type PackFigureFields,
  packFigureFieldsSchema,
  legibleFigure,
  type StoredFigures,
  withStoredFigures,
} from './pack-fields.ts';
export {
  type ClientFigure,
  clientFigureSchema,
  readDrawnFigure,
  UNKNOWN_FIGURE,
} from './client.ts';
