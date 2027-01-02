// The kids of this lesson, from the shared cast: Yassir (he throws the bottle), Hana (the slip) and
// Mohamed (he keeps the table). stage.js draws a kid holding a prop through Kids.holding.
window.Kids = (() => {
  const PROPS = {};
  const holding = (item) => ({ ...Cast.pose('holdItem'), props: { svg: PROPS[item] } });
  return { holding, PROPS };
})();
