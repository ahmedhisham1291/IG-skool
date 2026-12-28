// Scene 5, step by step: the edge of a round stage is 25 m. C to d to r to A: 7.957..., 3.978...,
// 49.7 m2. Then the other way: A to r to d to C.
(() => {
  const W = Work;
  const { P, by } = St;
  const { stage: G } = D;
  const C = { x: 430, y: 560, r: 270 };
  const SY = 190;
  // the four letters in a row, joined by arrows
  function chain(t, at, names, words, live, y, tone) {
    return names
      .map((n, i) => {
        const k = K.pop(t, at[i], 0.4),
          x = 960 + i * 270,
          hot = live(i);
        if (k <= 0) return '';
        const arrow = i
          ? `<path d="M ${x - 200} ${y} H ${x - 82} m -24 -18 l 24 18 l -24 18" fill="none" stroke="${tone}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
          : '';
        return `<g opacity="${Math.min(1, k).toFixed(3)}">${arrow}<circle cx="${x}" cy="${y}" r="58" fill="${hot ? '#FFE08A' : '#FFFFFF'}" stroke="${W.INK}" stroke-width="5"/>${HUD.T(x, y + 24, n, { size: 66, fill: W.INK })}${i ? HUD.T(x - 141, y - 32, words[i], { size: 38, fill: tone }) : ''}</g>`;
      })
      .join('');
  }
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const a0 = 0.5,
        a1 = S.said('The distance'),
        a2 = S.said('What is its'),
        b0 = S.said('Twenty-five is the'),
        b1 = S.said('For the area'),
        b2 = S.said('From C to'),
        b3 = S.said('from d to'),
        b4 = S.said('and from r'),
        c0 = S.said('C equals'),
        c1 = S.said('So d is'),
        c2 = S.said('That is seven'),
        c3 = S.said('Halve it'),
        c4 = S.said('The radius is'),
        c5 = S.said('Now pi r'),
        c6 = S.said('The area is'),
        d0 = S.said('We can also'),
        d1 = S.said('From the area'),
        d2 = S.said('Double it'),
        d3 = S.said('Then multiply');
      let s = Board.board(t, { label: 'Step by step' });
      const wood = `<clipPath id="stg"><circle cx="${C.x}" cy="${C.y}" r="${C.r}"/></clipPath><g clip-path="url(#stg)">${Array.from({ length: 11 }, (_, i) => `<path d="M ${C.x - C.r} ${C.y - C.r + i * 54} H ${C.x + C.r}" stroke="#A9713F" stroke-width="4"/>`).join('')}</g>`;
      s += `<g opacity="${W.fadeIn(t, a0, 0.4).toFixed(3)}">${Circ.circle(C.x, C.y, C.r, { fill: '#D9A469' })}${wood}</g>`;
      s += Circ.circle(C.x, C.y, C.r, { fill: 'none', sw: 0, edge: K.ease.io(K.prog(t, a1, 2)) });
      s += Circ.pill(t, a1 + 0.8, C.x, C.y - C.r - 50, `${G.C} m round the edge`, 'red', 50);
      s += Circ.pill(t, a2, C.x, C.y + 110, 'area = ?', 'brass', 60, c6);
      s += Circ.pill(t, c6, C.x, C.y + 110, `${G.A1} m²`, 'green', 60);
      s += Circ.line(t, c4, C.x, C.y, C.x + C.r, C.y, { dot: true });
      s += Circ.pill(t, c4 + 0.3, C.x + 130, C.y - 60, 'r', 'sky', 50);
      const live = (i) =>
        t < c0
          ? t < b1 && i === 0
          : t < d0 &&
            ((i === 0 && t < c1) ||
              (i === 1 && t >= c1 && t < c3) ||
              (i === 2 && t >= c3 && t < c5) ||
              (i === 3 && t >= c5));
      const o = 1 - Circ.p(t, d0);
      if (o > 0)
        s += `<g opacity="${o.toFixed(3)}">${chain(t, [b0, b2 + 0.4, b3 + 0.3, b4 + 0.3], ['C', 'd', 'r', 'A'], ['', '÷ π', '÷ 2', 'πr²'], live, SY + 20, W.SKY_D)}</g>`;
      s += Circ.rows(
        t,
        900,
        380,
        [
          [c0, 'C = πd', 66, W.INK, d0],
          [c1, `d = ${G.C} ÷ π`, 66, W.INK, d0],
          [c2, `d = ${G.d}`, 66, W.INK, d0],
          [c4, `r = ${G.r}`, 66, W.INK, d0],
          [c5, `A = π × r²`, 66, W.INK, d0],
        ],
        92,
      );
      s += St.ink(t, c3, 1400, 656, '÷ 2', { ...Circ.J(54, W.SKY_D), out: d0 });
      s += Circ.math(t, c6, 900, 860, `A = ${G.A1} m² (1 d.p.)`, 82, W.GREEN_D, { out: d0 });
      if (t > d0) {
        s += Circ.math(t, d0, 900, 180, 'The other way', 62, W.INK2);
        s += chain(
          t,
          [d1, d1 + 0.9, d2 + 0.6, d3 + 0.8],
          ['A', 'r', 'd', 'C'],
          ['', '÷ π, √', '× 2', '× π'],
          (i) =>
            i === 0 ? t < d2 && t > d1 : i === 2 ? t > d2 && t < d3 : i === 3 ? t > d3 : false,
          400,
          W.BRASS_D,
        );
        s += Circ.rows(
          t,
          900,
          600,
          [
            [d1 + 0.9, 'r = √{A ÷ π}', 64],
            [d2, 'd = 2 × r', 64],
            [d3, 'C = π × d', 64],
          ],
          110,
        );
      }
      s += Board.kid(
        t,
        'rehab',
        by(t, [
          [0, P('present', 'happy', 25)],
          [b1, P('think', 'thinking', 20)],
        ]),
        {
          x: 790,
          h: 220,
          a: a0,
          out: c0,
        },
      );
      return s;
    },
  });
})();
