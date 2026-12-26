// The three kids of this lesson, from the shared cast, chosen by the rotation: the lesson's place
// in the course map (L9-15.3a is lesson 275, counting from 0) gives Cast.choose(275, 3).
window.Kids = (() => {
  const OUT = '#0A1A30';
  const LESSON_INDEX = 275;
  const ids = Cast.choose(LESSON_INDEX, 3);
  if (ids.join(',') !== 'ahmed,talia,yassir') throw new Error('kids: rotation changed: ' + ids);
  // Props drawn as hand items, centred: a stopwatch and a pencil.
  const PROPS = {
    stopwatch: `<rect x="-5" y="-28" width="10" height="10" rx="2" fill="#8C96A3" stroke="${OUT}" stroke-width="2.5"/><circle r="19" fill="#C9A35B" stroke="${OUT}" stroke-width="3"/><circle r="13" fill="#FFFFFF"/><path d="M 0 0 V -9 M 0 0 L 6 4" stroke="${OUT}" stroke-width="2.5"/>`,
    pencil: `<rect x="-5" y="-22" width="10" height="36" rx="2" fill="#C9A35B" stroke="${OUT}" stroke-width="2.5"/><path d="M -5 14 L 0 24 L 5 14 Z" fill="#F0D9B5" stroke="${OUT}" stroke-width="2"/>`,
  };
  const holding = (item, base = 'holdItem') => ({
    ...Cast.pose(base),
    props: { svg: PROPS[item] },
  });
  return { ids, holding, PROPS, LESSON_INDEX };
})();
