// The three kids of this lesson, from the shared cast. The story of "comparing and sharing" (L8-16.5a,
// lesson 192 of the course map) goes on here, so its three kids stay: Cast.choose(192, 3).
window.Kids = (() => {
  const OUT = '#0A1A30';
  const LESSON_INDEX = 192;
  const ids = Cast.choose(LESSON_INDEX, 3);
  if (ids.join(',') !== 'hussein,rehab,omar') throw new Error('kids: rotation changed: ' + ids);
  // Props drawn as hand items, centred: a clipboard, a pencil, a fork and a spoon.
  const PROPS = {
    clipboard: `<rect x="-20" y="-26" width="40" height="52" rx="4" fill="#B9814B" stroke="${OUT}" stroke-width="3"/><rect x="-15" y="-18" width="30" height="40" rx="2" fill="#FFFFFF"/><rect x="-8" y="-29" width="16" height="8" rx="2" fill="#8C96A3" stroke="${OUT}" stroke-width="2"/><path d="M -10 -8 H 10 M -10 0 H 10 M -10 8 H 6" stroke="#9AA6B5" stroke-width="2.5"/>`,
    pencil: `<rect x="-5" y="-22" width="10" height="36" rx="2" fill="#C9A35B" stroke="${OUT}" stroke-width="2.5"/><path d="M -5 14 L 0 24 L 5 14 Z" fill="#F0D9B5" stroke="${OUT}" stroke-width="2"/>`,
    fork: `<path d="M -9 -44 V -26 Q -9 -14 -3 -12 L -4 34 H 4 L 3 -12 Q 9 -14 9 -26 V -44 H 5 V -27 H 2 V -44 H -2 V -27 H -5 V -44 Z" fill="#C6D0DC" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>`,
    spoon: `<path d="M -3 -16 L -4 34 H 4 L 3 -16 Z" fill="#C6D0DC" stroke="${OUT}" stroke-width="2.5"/><ellipse cx="0" cy="-28" rx="10" ry="14" fill="#C6D0DC" stroke="${OUT}" stroke-width="2.5"/>`,
  };
  const holding = (item, base = 'holdItem') => ({
    ...Cast.pose(base),
    props: { svg: PROPS[item] },
  });
  return { ids, holding, PROPS, LESSON_INDEX };
})();
