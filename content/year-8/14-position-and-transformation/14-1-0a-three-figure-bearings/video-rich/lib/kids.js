// The two kids of this lesson, from the shared cast. The story runs on into the next lesson (the
// way back through the fog), so the script names them: Hana walks, Youssef is on the radio.
window.Kids = (() => {
  const OUT = '#0A1A30';
  const PROPS = {
    radio: `<rect x="-11" y="-18" width="22" height="38" rx="4" fill="#23364F" stroke="${OUT}" stroke-width="3"/><path d="M 6 -18 V -40" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/><circle cy="-7" r="6" fill="#C9A35B"/><path d="M -6 6 H 6 M -6 12 H 6" stroke="#B9C6D8" stroke-width="2.5"/>`,
  };
  const holding = (item, base = 'holdItem') => ({
    ...Cast.pose(base),
    props: { svg: PROPS[item] },
  });
  return { ids: ['youssef', 'hana'], holding, PROPS };
})();
