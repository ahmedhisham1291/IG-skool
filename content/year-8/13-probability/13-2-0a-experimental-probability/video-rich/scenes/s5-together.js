// Scene 5, two friends and one spinner: add the reds, add the spins. 60 in 200 is 0.3, but a fair
// spinner should give about 40: this one may be biased.
(() => {
  const W = Work;
  const { ink } = St;
  const { eq, spinner, group, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tHas = S.said('It has five'),
        tRed = S.said('and one of them'),
        tY = S.said('Yassir spins'),
        y40 = S.said('forty times', tY),
        y14 = S.said('fourteen times'),
        tM = S.said('Mohamed spins'),
        m160 = S.said('one hundred and sixty', tM),
        m46 = S.said('forty-six times'),
        tHow = S.said('How do we put'),
        tAR = S.said('Add the reds'),
        t60 = S.said('is sixty', tAR),
        tAS = S.said('Add the spins'),
        t200 = S.said('is two hundred', tAS),
        tD = S.said('Sixty divided'),
        t3 = S.said('zero point three'),
        tC = S.said('Now compare'),
        tTh = S.said('In theory'),
        tTh2 = S.said('zero point two', tTh),
        tT = S.said('times two hundred'),
        t40 = S.said('is forty', tT),
        tGot = S.said('We got sixty'),
        tNot = S.said('That is not close'),
        tBi = S.said('So the spinner may'),
        tMe = S.said('Biased means'),
        tUn = S.said('A fair spinner');
      let s = Board.board(t, { label: 'Put the results together' });
      const big = 1 - K.ease.io(K.prog(t, tY - 0.3, 0.8));
      const who = t > tY && t < tM ? tY : t > tM && t < tHow ? tM : null;
      s += group(
        vis(t, 0.2),
        spinner(t, {
          x: K.lerp(300, 960, big),
          y: K.lerp(360, 480, big),
          r: K.lerp(200, 320, big),
          labels: ['', '', '', '', ''],
          cols: ['#D9534F', '#E4E8EE', '#F8FAFC', '#E4E8EE', '#F8FAFC'],
          a: who ? who + 0.2 : t > tHow ? tM - 20 : null,
          stop: 0,
          d: 2,
          rest: 200,
        }) +
          (t > tRed
            ? HUD.T(
                K.lerp(300, 960, big) + K.lerp(200, 320, big) * 0.38,
                K.lerp(360, 480, big) - K.lerp(200, 320, big) * 0.5,
                'red',
                { size: K.lerp(44, 62, big), fill: '#FFFFFF' },
              )
            : ''),
      );
      s += ink(t, tHas, 960, 895, '5 equal parts, 1 red', {
        ...J(64),
        anchor: 'middle',
        out: tY - 0.2,
      });
      const tot = (t0) => ({ a: t0, size: 66, fill: '#FBF1D9', ink: W.BRASS_D });
      const on = (a, b) => (t > a && t < b ? '#FBF1D9' : null);
      s += Lab.table(t, {
        x: 580,
        y: 130,
        cols: [330, 250, 250],
        h: 104,
        head: 78,
        a: tY,
        rows: [
          { cells: ['', 'red', 'spins'] },
          {
            a: tY,
            cells: [
              { text: 'Yassir', size: 52 },
              { text: 14, a: y14, size: 66, fill: on(tAR, tAS) },
              { text: 40, a: y40, size: 66, fill: on(tAS, tD) },
            ],
          },
          {
            a: tM,
            cells: [
              { text: 'Mohamed', size: 52 },
              { text: 46, a: m46, size: 66, fill: on(tAR, tAS) },
              { text: 160, a: m160, size: 66, fill: on(tAS, tD) },
            ],
          },
          {
            a: tHow,
            cells: [
              { text: 'together', size: 52, fill: '#FBF1D9' },
              { text: 60, ...tot(t60) },
              { text: 200, ...tot(t200) },
            ],
          },
        ],
      });
      s += ink(t, S.said('Fourteen plus'), 1460, 250, '14 + 46 = 60', {
        ...J(60),
        ans: t60,
        out: tC,
      });
      s += ink(t, S.said('Forty plus'), 1460, 350, '40 + 160', { ...J(60), out: tC });
      s += ink(t, t200, 1460, 430, '= 200', { ...J(60), out: tC });
      s += ink(t, tD, 90, 690, 'experiment', { size: 46, fill: W.INK2 });
      s += eq(t, tD, 370, 675, [['60', '200']], { size: 82 });
      s += ink(t, t3, 550, 704, '=  0.3', J(84, W.GREEN_D));
      s += ink(t, tTh, 90, 850, 'theory', { size: 46, fill: W.INK2 });
      s += eq(t, S.said('one part', tTh), 370, 835, [['1', '5']], { size: 82 });
      s += ink(t, tTh2, 550, 864, '=  0.2', J(84, W.GREEN_D));
      const X = 980;
      s += ink(t, tT - 0.8, X, 650, '0.2 × 200  =', { ...J(64) });
      s += ink(t, t40, X + 380, 650, '40 reds', J(64, W.SKY_D));
      s += ink(t, S.said('So we expect'), X, 745, 'expected: about 40', J(60, W.SKY_D));
      s += ink(t, tGot, X, 830, 'we got: 60', J(60, W.RED_D));
      s += ink(t, tNot, X + 340, 830, 'not close!', J(60, W.RED_D));
      s += HUD.timedPill(t, 1645, 200, 'maybe biased', tBi, { tone: 'red', size: 52 });
      s += ink(t, tMe, 1640, 330, 'biased = not fair', { ...J(52, W.RED_D), anchor: 'middle' });
      s += ink(t, S.said('Some results'), 1640, 400, 'some results', {
        size: 44,
        anchor: 'middle',
      });
      s += ink(t, S.said('Some results'), 1640, 455, 'come too often', {
        size: 44,
        anchor: 'middle',
      });
      s += ink(t, tUn, 1210, 910, 'unbiased = fair', { ...J(52, W.GREEN_D), anchor: 'middle' });
      return s;
    },
  });
})();
