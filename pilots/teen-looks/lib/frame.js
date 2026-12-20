// Loads the look named in the address (?look=a|b|c) and exposes the frame clock to capture.mjs.
(() => {
  const look = new URLSearchParams(location.search).get('look') || 'a';
  if (!/^[abc]$/.test(look)) throw new Error('look: a, b or c');
  document.body.className = `look-${look}`;
  const files =
    look === 'c'
      ? [
          '/cast/rig.js',
          '/cast/hair.js',
          '/cast/hair-extra.js',
          '/lib/cast-stub.js',
          '/cast/characters/mohamed.js',
          '/cast/characters/nadeen.js',
          '/cast/characters/hana.js',
          '/lib/teen-head.js',
          '/lib/teen-figure.js',
          '/looks/c.js',
        ]
      : [`/looks/${look}.js`];
  const v = document.getElementById('v'),
    cap = document.getElementById('capt'),
    band = document.getElementById('cap');
  const load = (src) =>
    new Promise((ok, bad) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = ok;
      s.onerror = bad;
      document.body.appendChild(s);
    });
  window.__duration = K.T.end;
  window.__setTime = (t) => {
    v.innerHTML = window.Look.draw(t);
    const text = K.caption(t);
    cap.textContent = text;
    band.style.opacity = text ? 1 : 0;
    return true;
  };
  files
    .reduce((p, src) => p.then(() => load(src)), Promise.resolve())
    .then(() => document.fonts.load('600 40px Jost'))
    .then(() => document.fonts.load('500 40px Inter'))
    .then(() => {
      window.__setTime(0);
      window.__ready = true;
    });
})();
