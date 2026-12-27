// Scene 6, your turn, exam style [7]: (a) an isosceles prism, 976 cm2; (b) a right-angled prism, 520 cm2,
// or a cube with edges of 9 cm, 486 cm2. A 5-second pause first. Two wide cards, solids to scale.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Wrap;
  const { partA: A, partB: B, cubeB: Cu } = D;
  const X = [72, 972],
    CW = 876;
  const COL = {
    base: '#A9CBEA',
    left: '#A9CBEA',
    right: '#7FB4E0',
    front: '#D9ECF8',
    back: '#D9ECF8',
  };
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aB = S.said('with a base of fourteen'),
        aH = S.said('and a height of twenty-four'),
        aE = S.said('The two sloping'),
        aW = S.said('Sketch the net'),
        b0 = S.said('Part b'),
        bL = S.said('This prism is also'),
        bS = S.said('with sides of eight'),
        bC = S.said('A cube has edges'),
        bW = S.said('Which shape has'),
        tPause = S.said('work it out.') + 0.8,
        a1 = S.said('A is ten'),
        a2 = S.said('B is ten'),
        a3 = S.said('and C is'),
        a4 = S.said('D is a half'),
        a5 = S.said('and E is the same'),
        a6 = S.said('Altogether, nine'),
        b1 = S.said('The three rectangles'),
        b2 = S.said('One triangle is'),
        b3 = S.said('Two of them'),
        b4 = S.said('Altogether, five'),
        b5 = S.said('For the cube'),
        b6 = S.said('and six times'),
        b7 = S.said('So the prism');
      let s = Board.board(t, { label: 'Exam practice' });
      const answers = t > a1 - 0.8;
      const on = [answers ? t < b1 - 0.6 : t < b0, answers ? t > b1 - 0.6 : t < tPause];
      [a0, b0].forEach((at, i) => {
        const k = W.fadeIn(t, at, 0.4);
        if (k <= 0) return;
        s += `<rect x="${X[i]}" y="112" width="${CW}" height="812" rx="24" fill="${on[i] ? '#FFFDF8' : '#F5F7FA'}" stroke="${on[i] ? W.BRASS : W.LINE}" stroke-width="${on[i] ? 4 : 2}" opacity="${k.toFixed(3)}"/>`;
        s +=
          ink(t, at, X[i] + 28, 176, `(${'ab'[i]})`, J(48)) +
          ink(t, at + 0.5, X[i] + CW - 28, 176, `[${[3, 4][i]}]`, {
            anchor: 'end',
            size: 38,
            fill: W.INK2,
          });
      });
      const lab = (at, F, q, dx, dy, text) => {
        const [x, y] = F.P(...q);
        return ink(t, at, x + dx, y + dy, text, { anchor: 'middle', ...J(40) });
      };
      const N = { x: 0, y: 0, u: 1 };
      const solid = (at, F, q) => {
        const k = W.fadeIn(t, at, 0.4);
        return k <= 0
          ? ''
          : `<g opacity="${k.toFixed(3)}">${Wrap.box(F, q, N, 0, { col: COL })}</g>`;
      };
      const FA = Wrap.frame(X[0] + 300, 560, 13);
      s += solid(a0 + 0.6, FA, A);
      s += ink(t, aW, X[0] + 130, 176, 'Sketch the net. Surface area?', { size: 42 });
      s +=
        lab(a0 + 1.6, FA, [A.b, 0, A.l / 2], 66, 24, `${A.l} cm`) +
        lab(aB, FA, [A.b / 2, 0], 0, 42, `${A.b} cm`);
      s +=
        Wrap.seg(t, aH, FA, [A.b / 2, 0, 0], [A.b / 2, A.h, 0], {
          col: W.INK,
          dash: '14 11',
          sw: 5,
        }) + Wrap.right(t, aH, FA, A.b / 2, 0, { size: 22, sw: 4 });
      s += lab(aH + 0.4, FA, [A.b / 2, A.h * 0.2], 4, 0, '');
      const kl = W.fadeIn(t, aH + 0.3, 0.3);
      const [hx, hy] = FA.P(A.b / 2, A.h * 0.62);
      s +=
        `<path d="M ${hx - 6} ${hy} H ${hx - 150}" stroke="${W.INK2}" stroke-width="3" opacity="${kl.toFixed(3)}"/>` +
        ink(t, aH + 0.3, hx - 160, hy + 14, `${A.h} cm`, { anchor: 'end', ...J(40) });
      s +=
        lab(aE + 0.4, FA, [A.b * 0.16, A.h * 0.32], -76, 12, `${A.eL} cm`) +
        lab(aE + 0.8, FA, [A.b * 0.62, A.h * 0.76, A.l], 72, -10, `${A.eR} cm`);
      const FB = Wrap.frame(X[1] + 130, 520, 19),
        FC = Wrap.frame(X[1] + 622, 520, 15);
      s +=
        solid(b0 + 0.6, FB, B) + ink(t, bW, X[1] + 130, 176, 'Greater surface area?', { size: 42 });
      s +=
        lab(bL + 1, FB, [B.b, 0, B.l / 2], 64, 28, `${B.l} cm`) +
        Wrap.right(t, bS - 1, FB, 0, 0, { size: 24, sw: 4 });
      s +=
        lab(bS + 0.4, FB, [0, B.h / 2], -56, 12, `${B.eL} cm`) +
        lab(bS + 1.1, FB, [B.b / 2, 0], 0, 42, `${B.b} cm`) +
        lab(bS + 1.8, FB, [B.b * 0.55, B.h * 0.45, B.l], 40, -34, `${B.eR} cm`);
      const kc = W.fadeIn(t, bC, 0.4);
      s +=
        `<g opacity="${kc.toFixed(3)}">${Wrap.prism(FC, Wrap.rect(Cu.edge, Cu.edge), 0, Cu.edge, { front: '#FBE9BF', side: ['', '#E3BC6E', '#F6DDA6', ''], sw: 5 })}</g>` +
        lab(bC + 1, FC, [Cu.edge / 2, 0], 0, 42, `${Cu.edge} cm`);
      s += `<path d="M ${X[0] + 28} 616 H ${X[0] + CW - 28} M ${X[1] + 28} 616 H ${X[1] + CW - 28}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, a1).toFixed(3)}"/>`;
      const w = (at, i, y, text, col = W.INK, size = 50, dx = 28) =>
        ink(t, at, X[i] + dx, y, text, J(size, col));
      s += w(a1, 0, 676, `A = ${A.l} × ${A.b} = ${A.A} cm²`, W.INK, 46);
      s +=
        w(a2, 0, 738, `B = ${A.l} × ${A.eL} = ${A.B} cm²`, W.INK, 46) +
        w(a3, 0, 738, 'C: the same', W.INK2, 44, 625);
      s +=
        w(a4, 0, 800, `D = ½ × ${A.b} × ${A.h} = ${A.D} cm²`, W.INK, 46) +
        w(a5, 0, 800, 'E: the same', W.INK2, 44, 625);
      s +=
        w(a6, 0, 886, `${A.A} + ${A.B} × 2 + ${A.D} × 2`, W.INK, 46) +
        w(a6 + 1, 0, 890, `= ${A.total} cm²`, W.GREEN_D, 56, 580);
      s += w(b1, 1, 676, `rectangles:  ${B.A} + ${B.B} + ${B.C}  cm²`, W.INK, 44);
      s +=
        w(b2, 1, 738, `triangle:  ½ × ${B.b} × ${B.h} = ${B.D} cm²`, W.INK, 40) +
        w(b3, 1, 738, `× 2 = ${B.D * 2}`, W.INK, 40, 625);
      s +=
        w(b4, 1, 806, `prism:  ${B.total} cm²`, W.SKY_D, 58) +
        w(b5, 1, 800, `${Cu.edge} × ${Cu.edge} = ${Cu.face}`, W.INK, 44, 500) +
        w(b6, 1, 848, `6 × ${Cu.face} = ${Cu.total} cm²`, W.BRASS_D, 44, 500);
      s += w(b7, 1, 906, `${B.total} > ${Cu.total}: the prism  ✓`, W.GREEN_D, 46);
      s += HUD.pauseCard(t, tPause, 5, 960, 765);
      return s;
    },
  });
})();
