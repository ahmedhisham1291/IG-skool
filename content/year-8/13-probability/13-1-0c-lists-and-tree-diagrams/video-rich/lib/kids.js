// The kids of this lesson, from the shared cast: Noha (the slip), Mahmoud (he corrects it) and
// Ahmed (the fast guesser). stage.js draws a kid holding a prop through Kids.holding.
window.Kids = (() => {
  const PROPS = {};
  const holding = (item) => ({ ...Cast.pose('holdItem'), props: { svg: PROPS[item] } });
  return { holding, PROPS };
})();
