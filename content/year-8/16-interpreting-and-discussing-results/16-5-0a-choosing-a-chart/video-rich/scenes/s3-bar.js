// Scene 3, question one: which club got the most votes? Each club gets its own bar, with gaps: the
// clubs are names (categorical data). Football is the tallest. A bar chart compares.
(() => {
  const W = Work;
  const C = Charts;
  const { P, H, by, ink, g } = St;
  const O = {
    x: 190,
    y: 800,
    w: 1080,
    h: 560,
    max: 20,
    step: 5,
    a: D.a,
    b: D.b,
    names: D.clubs,
    up: 'Votes',
  };
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tQ = S.said('Which club got'),
        got = ['Chess got', 'Drama got', 'Football got', 'Robotics got'].map((p) => S.said(p)),
        num = ['twelve votes', 'nine Football got', 'eighteen Robotics got', 'fifteen We'].map(
          (p) => S.said(p),
        ),
        tWant = S.said('We want to compare'),
        tOwn = S.said('So give each'),
        up = ['Chess goes', 'Drama goes', 'Football goes', 'Robotics goes'].map((p) => S.said(p)),
        top = ['up to twelve', 'up to nine', 'up to eighteen', 'up to fifteen'].map((p) =>
          S.said(p),
        ),
        tLook = S.said('Now just look'),
        tF = S.said('Football You'),
        tNo = S.said('You did not'),
        tNames = S.said('The clubs are names'),
        tCat = S.said('Data made of'),
        tCat2 = S.said('categorical data'),
        tGap = S.said('There is nothing'),
        tLeave = S.said('so we leave'),
        tThis = S.said('This is a bar chart'),
        tJob = S.said('Its job is');
      let s = Board.board(t);
      s += HUD.timedPill(t, 700, 110, 'Which club got the most votes?', tQ, {
        tone: 'dark',
        size: 62,
      });
      // the votes, as they are read out
      s += g(
        1 - W.fadeIn(t, tOwn - 0.1, 0.4),
        D.clubs
          .map((c, i) =>
            g(
              W.fadeIn(t, got[i]),
              `<rect x="380" y="${200 + i * 160}" width="1160" height="130" rx="22" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="4"/>` +
                HUD.T(440, 286 + i * 160, c, { size: 74, anchor: 'start' }) +
                g(
                  W.fadeIn(t, num[i]),
                  HUD.T(1470, 290 + i * 160, String(D.total[i]), {
                    size: 90,
                    anchor: 'end',
                    fill: W.SKY_D,
                  }),
                ),
            ),
          )
          .join(''),
      );
      s += HUD.timedPill(t, 960, 890, 'Compare 4 clubs', tWant, {
        tone: 'brass',
        size: 58,
        out: tOwn - 0.1,
      });
      const k = W.fadeIn(t, tOwn);
      const hot = t > tF && t < tThis;
      let a = C.frame(O, k);
      // the gaps
      const gaps = W.fadeIn(t, tLeave) * (1 - W.fadeIn(t, tThis));
      for (let i = 0; i < 3; i++) {
        const p = C.spot(O, i),
          n = C.spot(O, i + 1);
        a += g(
          gaps,
          `<rect x="${p.cx + p.bw / 2 + 6}" y="560" width="${n.cx - p.cx - p.bw - 12}" height="238" rx="8" fill="#F0D48F"/>`,
        );
      }
      a += C.bars(O, {
        grow: (i) => K.ease.io(K.prog(t, top[i] - 0.3, 0.9)),
        hi: (i) => hot && i === 2,
        name: (i) => W.fadeIn(t, tOwn + 0.4 + i * 0.25),
      });
      a += C.axes(O, k);
      D.total.forEach((v, i) => {
        const p = C.spot(O, i);
        a += g(
          W.fadeIn(t, top[i] + 0.5) * (t > tNo && t < tNames ? 0.15 : 1),
          HUD.T(p.cx, p.y(v) - 22, String(v), { size: 62, fill: W.SKY_D }),
        );
        if (t > up[i] && t < (up[i + 1] ?? tLook))
          a += `<path d="M ${p.cx - 90} ${O.y + 74} h 180" stroke="${W.BRASS_D}" stroke-width="8" stroke-linecap="round"/>`;
      });
      s += a;
      const PX = 1575;
      const pill = (at, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, at, { tone, size, out });
      s += pill(tOwn, tLook - 0.2, 260, '1 club = 1 bar', 'sky', 58);
      s += pill(tLook, tF - 0.1, 260, 'the tallest bar?', 'brass', 56);
      s += pill(tF, tNames - 0.1, 260, 'Football!', 'green', 78);
      s += ink(t, tNo, PX, 400, 'You did not even', {
        size: 46,
        anchor: 'middle',
        fill: W.INK2,
        out: tNames - 0.1,
      });
      s += ink(t, tNo + 0.4, PX, 460, 'need the numbers.', {
        size: 46,
        anchor: 'middle',
        fill: W.INK2,
        out: tNames - 0.1,
      });
      s += pill(tNames, tGap - 0.1, 260, 'The clubs are names', 'sky', 50);
      s += pill(tCat2, tGap - 0.1, 390, 'Categorical data', 'dark', 60);
      s += pill(tGap, tThis - 0.1, 260, 'nothing in between', 'red', 52);
      s += pill(tLeave, tThis - 0.1, 390, 'so leave a gap', 'brass', 56);
      s += pill(tThis, null, 260, 'Bar chart', 'dark', 84);
      s += pill(tJob, null, 410, 'Its job: compare', 'brass', 60);
      s += Board.kid(
        t,
        'hussein',
        by(t, [
          [0, P('point', 'explaining', -20)],
          [tF, P('cheer', 'happy', -20)],
          [tNames, P('point', 'explaining', -20)],
        ]),
        { x: 1760, a: tOwn + 0.3, h: 260 },
      );
      return s;
    },
  });
})();
