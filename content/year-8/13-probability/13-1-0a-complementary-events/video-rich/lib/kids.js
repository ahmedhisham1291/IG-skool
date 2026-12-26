// The kids of this lesson, from the shared cast: Talia (the fair), Omar (the slip) and Yassin
// (your turn), named by the script. stage.js draws a kid holding a prop through Kids.holding.
window.Kids = (() => {
  const PROPS = {
    ticket: `<rect x="-22" y="-13" width="44" height="26" rx="4" fill="#F3DF83" stroke="#0A1A30" stroke-width="3"/><path d="M 8 -12 V 12" stroke="#0A1A30" stroke-width="2" stroke-dasharray="3 3"/>`,
  };
  const holding = (item) => ({ ...Cast.pose('holdItem'), props: { svg: PROPS[item] } });
  return { holding, PROPS };
})();
