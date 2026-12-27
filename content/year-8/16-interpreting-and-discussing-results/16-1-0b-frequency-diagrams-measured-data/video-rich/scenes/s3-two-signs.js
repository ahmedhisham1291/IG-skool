// Scene 3, a time exactly on the wall: 5 minutes. The two classes are written with two signs,
// 0 < t ≤ 5 and 5 < t ≤ 10; the line under the sign lets 5 into the first class, and only there.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, by, ink, g } = St;
  const FLOOR = 530;
  const X = (v) => 210 + v * 150;
  const L = 560,
    R = 1360,
    BASE = 740,
    SZ = 118;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tFr = S.said('This friend'),
        tWh = S.said('Which box'),
        tBoth = S.said('Both boxes'),
        tRule = S.said('We need a rule'),
        tTwo = S.said('So we write'),
        tLet = S.said('The letter t'),
        tHere = S.said('Here is the first'),
        z0 = S.said('Zero is less'),
        z1 = S.said('less than t and'),
        z3 = S.said('less than or equal'),
        z4 = S.said('five Look'),
        tLook = S.said('Look at this'),
        tSm = S.said('It has a small'),
        tMe = S.said('That line means'),
        tIn = S.said('So five is in'),
        tNx = S.said('Now the next'),
        n0 = S.said('Five is less than t'),
        n1 = S.said('less than t There'),
        tNo = S.said('There is no'),
        tNot = S.said('So five is not'),
        tJust = S.said('This class starts'),
        tSo = S.said('So where does'),
        tOnly = S.said('In the first class only'),
        tOne = S.said('One block one home');
      let s = Board.board(t);
      const drop = K.ease.io(K.prog(t, tOnly, 0.9));
      let a = `<path d="M 100 ${FLOOR} H 1820" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>`;
      for (let i = 0; i <= 10; i++)
        a += HUD.T(X(i), FLOOR + 58, String(i), {
          size: i === 5 ? 70 : 46,
          fill: i === 5 ? W.RED_D : W.INK2,
        });
      const both = t > tBoth && t < tRule;
      a +=
        BL.box(X(0), X(5), FLOOR, 220, 1, W.SKY_D, {
          w: 11,
          fill: (t > tIn && t < tNx) || t > tOnly || both ? W.SKY_L : 'none',
        }) +
        BL.box(X(5), X(10), FLOOR, 220, 1, W.BRASS_D, { w: 11, fill: both ? W.BRASS_L : 'none' });
      a += `<path d="M ${X(5)} ${FLOOR} V ${FLOOR - 220}" stroke="${W.RED_D}" stroke-width="13" stroke-linecap="round"/>`;
      const fall = K.pop(t, tFr + 0.2, 0.5);
      a += BL.block(
        K.lerp(X(5), X(4.5) - 6, drop),
        K.lerp(FLOOR - 226, FLOOR - 6, K.ease.in(drop)) - (1 - fall) * 160,
        140,
        108,
        5,
        { size: 76, k: fall, col: BL.GOLD },
      );
      s += a;
      s += HUD.timedPill(t, 400, 170, 'exactly 5 minutes', S.said('exactly five'), {
        tone: 'brass',
        size: 58,
        out: tTwo - 0.2,
      });
      s += HUD.timedPill(t, 1500, 170, 'Which box?', tWh, {
        tone: 'red',
        size: 66,
        out: tRule - 0.1,
      });
      s += HUD.timedPill(t, 1500, 170, 'We need a rule', tRule, {
        tone: 'dark',
        size: 62,
        out: tTwo - 0.2,
      });
      s += HUD.timedPill(t, 960, 740, 'Two signs for each class', tTwo, {
        tone: 'brass',
        size: 66,
        out: tHere - 0.3,
      });
      s += ink(t, tLet, 960, 880, 't = the time, in minutes', {
        size: 54,
        fill: W.INK2,
        anchor: 'middle',
        out: tHere - 0.3,
      });
      s += Signs(t, L, BASE, SZ, W.SKY_D, [
        ['0', z0],
        ['<', z1],
        ['t', z1 + 0.5],
        ['≤', z3, [tLook, tNx, '#E3F6EF', W.GREEN_D]],
        ['5', z4],
      ]);
      s += Signs(t, R, BASE, SZ, W.BRASS_D, [
        ['5', n0],
        ['<', n1, [tNo, tSo, '#FBEAEA', W.RED_D]],
        ['t', n1 + 0.5],
        ['≤', tJust + 1.2],
        ['10', tJust + 1.2],
      ]);
      const note = (at, out, x, txt, tone) =>
        HUD.timedPill(t, x, 850, txt, at, { tone, size: 54, out });
      s += note(tSm, tMe - 0.1, L, 'a small line under it', 'green');
      s += note(tMe, tIn - 0.1, L, 'line = equal is allowed', 'green');
      s += note(tIn, null, L, '5 is in', 'green');
      s += note(tNo, tNot - 0.1, R, 'no line under it', 'red');
      s += note(tNot, tJust - 0.1, R, '5 is not allowed', 'red');
      s += note(tJust, null, R, 'starts just after 5', 'red');
      s += HUD.timedPill(t, 1450, 150, 'Where does exactly 5 go?', tSo, {
        tone: 'dark',
        size: 58,
        out: tOnly - 0.1,
      });
      s += HUD.timedPill(t, 1450, 150, 'In the first class only', tOnly, {
        tone: 'green',
        size: 58,
        out: tOne - 0.1,
      });
      s += HUD.timedPill(t, 1450, 150, 'One block, one home', tOne, { tone: 'dark', size: 62 });
      s += Board.kid(
        t,
        'youssef',
        by(t, [
          [0, P('think', 'puzzled', -20)],
          [tRule, P('pointUp', 'determined', -20)],
        ]),
        { x: 1780, a: tWh, out: tTwo + 1, h: 250, y: 520 },
      );
      return s;
    },
  });
})();
