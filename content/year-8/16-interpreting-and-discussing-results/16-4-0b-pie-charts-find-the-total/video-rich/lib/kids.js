// The three kids of this lesson, from the shared cast: Cast.choose(191, 3).
window.Kids = (() => {
  const OUT = '#0A1A30';
  const LESSON_INDEX = 191;
  const ids = Cast.choose(LESSON_INDEX, 3);
  if (ids.join(',') !== 'hana,mohamed,nadeen') throw new Error('kids: rotation changed: ' + ids);
  // Props drawn as hand items, centred: a clipboard, a pencil and a phone.
  const PROPS = {
    clipboard: `<rect x="-20" y="-26" width="40" height="52" rx="4" fill="#B9814B" stroke="${OUT}" stroke-width="3"/><rect x="-15" y="-18" width="30" height="40" rx="2" fill="#FFFFFF"/><rect x="-8" y="-29" width="16" height="8" rx="2" fill="#8C96A3" stroke="${OUT}" stroke-width="2"/><path d="M -10 -8 H 10 M -10 0 H 10 M -10 8 H 6" stroke="#9AA6B5" stroke-width="2.5"/>`,
    pencil: `<rect x="-5" y="-22" width="10" height="36" rx="2" fill="#C9A35B" stroke="${OUT}" stroke-width="2.5"/><path d="M -5 14 L 0 24 L 5 14 Z" fill="#F0D9B5" stroke="${OUT}" stroke-width="2"/>`,
    phone: `<rect x="-14" y="-26" width="28" height="50" rx="6" fill="#0F2542" stroke="${OUT}" stroke-width="2.5"/><rect x="-10" y="-20" width="20" height="36" rx="2" fill="#7FC4EE"/>`,
  };
  const holding = (item, base = 'holdItem') => ({
    ...Cast.pose(base),
    props: { svg: PROPS[item] },
  });
  return { ids, holding, PROPS, LESSON_INDEX };
})();
