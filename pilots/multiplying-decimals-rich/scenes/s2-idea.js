// Scene 2, the idea: on a place-value board on the shop counter, 4 × 3 = 12, then 0.4 × 3 = 1.2,
// then 0.4 × 0.3 = 0.12. The digits 1 and 2 never change; they slide one place each time the
// question gets one more digit after a point. Count the digits after the points: decimal places.
(() => {
  const { ease, prog, mix, pop } = K;
  const [w0, w1, w2] = D.idea;
  const SKY = '#7FC8F8';
  // a decimal as card segments: whole part white, the digits after the point in sky
  const seg = (s, col = '#FFFFFF') => {
    const [a, b] = s.split('.');
    return b === undefined
      ? [[a, col]]
      : [
          [`${a}.`, col],
          [b, SKY],
        ];
  };
  const product = (w) => [
    ...seg(w.a),
    [' × ', '#B9C6D8'],
    ...seg(w.b),
    [' = ', '#B9C6D8'],
    ...seg(w.ans),
  ];

  Lesson.add({
    id: 's2',
    lines: [
      'Let’s start with something small.',
      { text: 'Four times three is twelve.', hold: 0.4 },
      { text: 'Here it is on a place value board. One ten and two ones.', hold: 0.6 },
      'Now make the four ten times smaller. That is zero point four.',
      { text: 'Zero point four times three is one point two.', hold: 0.3 },
      'The answer is ten times smaller too.',
      { text: 'The digits slide one place to the right.', hold: 1.0 },
      'Now make the three ten times smaller as well.',
      { text: 'Zero point four times zero point three is zero point one two.', hold: 0.3 },
      { text: 'The digits slide one more place.', hold: 1.0 },
      'Look. The digits one and two never change.',
      { text: 'Only the point moves.', hold: 0.8 },
      'Count the digits after the points in the question.',
      'Zero point four has one. Zero point three has one.',
      { text: 'That makes two, and the answer has two.', hold: 0.6 },
      { text: 'Digits after the point are called decimal places.', hold: 0.8 },
    ],
    draw(t, S) {
      const t12 = S.said('Four times three'),
        tBoard = S.said('Here it is'),
        tTen = S.said('One ten'),
        tSmall = S.said('Now make the four'),
        t04 = S.said('That is zero point four'),
        tR2 = S.said('Zero point four times three'),
        tSlide1 = S.said('The digits slide one place'),
        tR3 = S.said('Zero point four times zero point three'),
        tSlide2 = S.said('The digits slide one more'),
        tSame = S.said('The digits one and two'),
        tPoint = S.said('Only the point'),
        tCount = S.said('Count the digits'),
        tOne = S.said('Zero point four has one'),
        tOne2 = S.said('Zero point three has one'),
        tTwo = S.said('That makes two'),
        tDP = S.said('called decimal places');
      const k0 = ease.io(prog(t, 0, 4));
      const C = W3.cam({
        pos: mix([1.6, 2.4, -2.9], [1.05, 1.85, -1.45], k0),
        tgt: mix([1.4, 1.2, 1.5], [1.0, 1.52, 1.5], k0),
        fov: 42,
        cx: 640,
        cy: 520,
      });
      const kb = ease.out(prog(t, 0.3, 0.8));
      let s =
        Pl.shop(C, t) +
        W3.paint(Pl.shopProps(C, t)) +
        Pl.ruler(C, -0.2, 3, { labels: false }) +
        Pl.cloth(C, -0.2, 2.5);
      // board, with the tens and ones (then tenths, hundredths) tinted when named
      const tint = [];
      if (t > tTen && t < tSmall) tint[1] = tint[2] = '#F7E3B0';
      if (t > tOne) tint[3] = tint[4] = '#D6ECFA';
      s += `<g opacity="${kb.toFixed(2)}">${Board.frame(C, { tint, pointGlow: t > tPoint ? Math.max(0, Math.sin((t - tPoint) * 4)) * (t < tPoint + 3 ? 1 : 0) + (t > tCount ? 0.6 : 0) : 0 })}</g>`;
      // the digits: 1 and 2, starting in tens and ones, sliding right
      const sl = ease.io(prog(t, tSlide1, 1.0)) + ease.io(prog(t, tSlide2, 1.0));
      const hot = t > tSame && t < tPoint + 1.5;
      const lift = (i) => (hot ? 0.04 * Math.max(0, Math.sin((t - tSame) * 6 - i)) : 0);
      const tiles = [
        Board.tile(C, '1', 1 + sl, pop(t, t12 + 0.6, 0.5), { hot, lift: lift(0) }),
        Board.tile(C, '2', 2 + sl, pop(t, t12 + 0.9, 0.5), { hot, lift: lift(1) }),
        Board.tile(C, '0', 2, pop(t, tSlide2 + 1.1, 0.5), { ghost: true }),
      ];
      s += W3.paint(tiles);
      // ÷ 10 arrows over the board as the digits slide
      const arrow = (a) => {
        const k = pop(t, a, 0.4) * (1 - ease.io(prog(t, a + 2.2, 0.4)));
        if (k <= 0.001) return '';
        const p = C.P(Board.xCol(2.5 + (a === tSlide2 ? 1 : 0)), 2.25, Board.B.zb);
        return HUD.pill(p.x, p.y, '÷ 10  →', k, { ...HUD.tones.sky, size: 44 });
      };
      s += arrow(tSlide1) + arrow(tSlide2);
      // the cat on the counter watches the tiles move
      const cat = Cat.at(C, 2.5, 1.1, 0.5, t, {
        y: 1,
        state: 'sit',
        flip: true,
        tilt: t > tSlide1 && t < tSlide2 + 2 ? -14 : 4,
        look: -1,
        wide: t > tSlide2 && t < tSlide2 + 1.5,
      });
      s += cat.svg;
      // the card
      const g = HUD.C;
      s += HUD.card(t, {
        a: t12 - 0.3,
        x: 1300,
        y: 40,
        w: 580,
        title: 'Same digits, the point moves',
        rows: [
          { a: t12, segs: product(w0) },
          { a: t04, size: 36, segs: [['4 ÷ 10 = ', g.muted], ...seg('0.4', g.muted)] },
          { a: tR2, segs: product(w1) },
          { a: tR3, segs: product(w2) },
          {
            a: tOne,
            rule: true,
            gap: 30,
            size: 42,
            segs: [
              [`${w2.dpA}`, SKY],
              [t > tOne2 ? ` + ${w2.dpB}` : '', SKY],
              [t > tTwo ? ` = ${w2.dp} decimal places` : '', g.white],
            ],
          },
          {
            a: tTwo + 0.6,
            size: 42,
            segs: [['answer ', g.muted], ...seg(w2.ans), [`  has ${w2.dp}`, g.white]],
            ring: tDP,
            ringX: HUD.tw('answer ', 42),
            ringW: HUD.tw(w2.ans, 42),
          },
        ],
      });
      s += HUD.timedPill(t, 640, 150, 'Same digits. Only the point moves.', tPoint, {
        tone: 'dark',
        size: 44,
        out: tCount,
      });
      s += HUD.timedPill(t, 640, 150, 'Digits after the point = decimal places', tDP, {
        tone: 'dark',
        size: 44,
      });
      return s;
    },
  });
})();
