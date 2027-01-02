// The kids of this lesson, from the shared cast: Talia (she throws the dice), Hadeer (the slip)
// and Eslam, named by the script. stage.js draws a kid holding a prop through Kids.holding.
window.Kids = (() => {
  const PROPS = {};
  const holding = (item) => ({ ...Cast.pose('holdItem'), props: { svg: PROPS[item] } });
  return { holding, PROPS };
})();
