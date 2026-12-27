// The juice stand of the lesson (scene mode) and the giant carton on it: a cuboid with a triangular
// prism on top, drawn to scale from lib/data.js. Uses the solids and labels of lib/wrap.js.
window.Carton = (() => {
  const W = Work;
  const { OUT, J } = Wrap;
  const BODY = { front: '#F7B267', side: '#E08E45' };
  const ROOF = { front: '#7CC4F2', side: '#4F9FD6' };
  const f = (n) => n.toFixed(1);

  // The kitchen wall down to y, and the counter under it.
  function stand(t, y = 560) {
    let s = `<rect width="1920" height="${y}" fill="#DDEBE3"/>`;
    for (let i = 0; i < 12; i++)
      s += `<path d="M ${i * 175} 0 h 88 v 70 q -44 44 -88 0 Z" fill="${i % 2 ? '#FFFFFF' : '#E5793B'}" stroke="${OUT}" stroke-width="4"/>`;
    s += `<rect width="1920" height="26" fill="#9A6A3E" stroke="${OUT}" stroke-width="4"/>`;
    s += `<rect y="${y}" width="1920" height="${1080 - y}" fill="#8A5F3C"/><rect y="${y}" width="1920" height="22" fill="#A9784E"/>`;
    for (let i = 1; y + i * 118 < 1080; i++)
      s += `<path d="M 0 ${y + i * 118} H 1920" stroke="#744E30" stroke-width="4"/>`;
    return s;
  }
  // The two parts of the solid with width w, straight height h, roof height r, length l. lift: how far
  // the roof is raised, in units; o.on: 'body' or 'roof' is lit; o.only: draw one part.
  function solid(F, q, o = {}) {
    const { w, h, r, l } = q,
      up = h + (o.lift || 0);
    const lit = (n) => (o.on === n ? '#FFE08A' : null);
    let s = '';
    if (o.only !== 'roof')
      s += Wrap.prism(F, Wrap.rect(w, h), 0, l, {
        front: lit('body') || BODY.front,
        side: BODY.side,
      });
    if (o.only !== 'body')
      s += Wrap.prism(
        F,
        [
          [0, up],
          [w, up],
          [w / 2, up + r],
        ],
        0,
        l,
        { front: lit('roof') || ROOF.front, side: ROOF.side },
      );
    return s;
  }
  // The box round the whole solid, dashed, and its two empty corners.
  function around(F, q, k, corners = 0) {
    if (k <= 0) return '';
    const { w, h, r, l } = q,
      H = h + r;
    const line = (list) =>
      `M ${list
        .map((p) =>
          F.P(...p)
            .map(f)
            .join(' '),
        )
        .join(' L ')}`;
    const d = [
      [
        [0, 0, 0],
        [w, 0, 0],
        [w, H, 0],
        [0, H, 0],
        [0, 0, 0],
      ],
      [
        [0, H, 0],
        [0, H, l],
        [w, H, l],
        [w, H, 0],
      ],
      [
        [w, H, l],
        [w, 0, l],
        [w, 0, 0],
      ],
    ]
      .map(line)
      .join(' ');
    let s = '';
    if (corners > 0)
      for (const c of [
        [
          [0, h, 0],
          [w / 2, H, 0],
          [0, H, 0],
        ],
        [
          [w, h, 0],
          [w, H, 0],
          [w / 2, H, 0],
        ],
      ])
        s += Wrap.face(
          c.map((p) => F.P(...p)),
          '#F3A0A0',
          { fo: 0.75 * corners, stroke: '#C23B3B', sw: 4 },
        );
    return `<g opacity="${k.toFixed(3)}">${s}<path d="${d}" fill="none" stroke="#C23B3B" stroke-width="7" stroke-dasharray="18 13" stroke-linejoin="round"/></g>`;
  }
  // A cube with edge e units at the corner (x, y) of frame F.
  const cube = (F, x, e, o = {}) =>
    Wrap.prism(
      { ...F, P: (a, b, c) => F.P(a + x, b + (o.y || 0), c) },
      Wrap.rect(e, e * (o.part ?? 1)),
      0,
      e,
      { front: o.front || '#F6E3AE', side: o.side || '#E3BC6E', sw: 4, fo: o.fo },
    );

  // Working, one line after another in a column: [at, text, size, colour, out].
  function rows(t, x, y, list, step = 92) {
    return list
      .map(([at, text, size = 62, col = W.INK, out], i) =>
        text ? St.ink(t, at, x, y + i * step, text, { ...J(size, col), out }) : '',
      )
      .join('');
  }
  const p = (t, a, b) => W.fadeIn(t, a, 0.3) * (b == null ? 1 : 1 - W.fadeIn(t, b, 0.3));
  return { stand, solid, around, cube, rows, p, BODY, ROOF };
})();
