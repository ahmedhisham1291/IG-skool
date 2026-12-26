// Scene 4, two with the student: a tin with r = 3 cm and h = 10 cm, 245.0 cm2; then a tube open at
// both ends, 5 cm across and 18 cm long: only the rectangle, 283 cm2 to 3 significant figures.
(() => {
  const W = Work;
  const { small: Q, tube: B } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tT = S.said('A tin has'),
        tH = S.said('and a height'),
        tSk = S.said('First, a sketch'),
        tHow = S.said('How many circles'),
        tTwo = S.said('Two.'),
        tC = S.said('One circle is'),
        tCv = S.said('Twenty-eight'),
        tN = S.said('Next, the length'),
        tD = S.said('What is the diameter'),
        tSix = S.said('Six.'),
        tP = S.said('Pi times six'),
        tPv = S.said('is eighteen point'),
        tM = S.said('Times the height'),
        tMv = S.said('is one hundred and eighty-eight'),
        tAdd = S.said('Now add'),
        tV = S.said('Two hundred and forty-five'),
        n2 = S.said('Next, a cardboard'),
        bA = S.said('It is five'),
        bL = S.said('and eighteen'),
        bO = S.said('It is open'),
        bH = S.said('So how many'),
        bN = S.said('None'),
        bR = S.said('Only the'),
        bP = S.said('Pi times five'),
        bV = S.said('Two hundred and eighty-three'),
        b3 = S.said('to three');
      let s = Board.board(t, { label: 'With me' }) + Tin.split;
      const kA = 1 - W.fadeIn(t, n2 - 0.1, 0.3),
        kB = W.fadeIn(t, n2 + 0.3, 0.4);
      const L = Tin.lines(t, 950);
      if (kA > 0) {
        let a = '';
        const c0 = 1 - K.fade(t, tSk, 0.4);
        a += Tin.grp(c0, Tin.shadow(460, 760, 180) + Tin.cyl(460, 750, 160, 533, 'plain'));
        a += Tin.grp(
          c0,
          Tin.radius(t, tT + 1, 460, 217, 160) +
            Tin.pill(t, tT + 1.4, 470, 120, `radius ${Q.r} cm`, 'plain', 56) +
            Tin.dim(t, tH, 250, 750, 250, 217) +
            Tin.pill(t, tH + 0.4, 190, 480, `${Q.h} cm`, 'sky', 54),
        );
        const u = 35,
          x = 460,
          y = 484,
          r = Q.r * u,
          h = Q.h * u,
          len = 2 * Math.PI * r;
        a += Tin.net(x, y, u, Q, {
          show: (p) => K.fade(t, p === 'rect' ? tSk + 0.3 : p === 'top' ? tHow + 0.4 : tTwo, 0.5),
          hot:
            t > tC && t < tN
              ? 'top'
              : t > tM && t < tAdd
                ? 'rect'
                : t > tAdd && t < tV
                  ? null
                  : null,
        });
        a += Tin.radius(t, tC, x, y - h / 2 - r, r);
        a += St.ink(t, tC + 0.4, x + r + 18, y - h / 2 - r + 16, `${Q.r} cm`, Tin.J(50));
        a += Tin.mid(t, tSk + 1, x - len / 2 + 80, y + 10, `${Q.h} cm`, 50, W.SKY_D);
        a += Tin.dim(t, tPv, x - len / 2, y + h / 2 - 28, x + len / 2, y + h / 2 - 28, {
          col: W.RED_D,
        });
        a += Tin.mid(t, tPv + 0.3, x + 20, y + h / 2 - 52, `${Q.around} cm`, 54, W.RED_D);
        a += Tin.mid(t, tMv, x + 40, y - 30, `${Q.side} cm²`, 58);
        a +=
          L(tHow, 130, 'circles?', 54, W.INK2) +
          St.ink(t, tTwo, 1190, 130, '2', Tin.J(66, W.GREEN_D));
        a +=
          L(tC, 226, `π × ${Q.r}²`, 74) +
          St.ink(t, tCv, 1190, 226, `= ${Q.circle} cm²`, Tin.J(74, W.BRASS_D));
        a += L(tN, 330, 'the length of the rectangle', 52, W.INK2);
        a +=
          L(tD, 416, 'diameter?', 60) +
          St.ink(t, tSix, 1260, 416, `${Q.d} cm`, Tin.J(66, W.GREEN_D));
        a +=
          L(tP, 510, `π × ${Q.d}`, 74) +
          St.ink(t, tPv, 1190, 510, `= ${Q.around} cm`, Tin.J(74, W.RED_D));
        a +=
          L(tM, 604, `× ${Q.h}`, 74) +
          St.ink(t, tMv, 1190, 604, `= ${Q.side} cm²`, Tin.J(74, W.SKY_D));
        a += L(tAdd + 0.6, 730, `2 × ${Q.circle} + ${Q.side}`, 74);
        a += L(tV, 860, `= ${Q.total} cm²`, 108, W.GREEN_D);
        s += Tin.grp(kA, a);
      }
      if (kB > 0) {
        const u = 31,
          x = 200,
          y = 760,
          r = (B.d / 2) * u,
          h = B.l * u,
          len = B.d * Math.PI * u,
          rx = 372;
        let b = Tin.shadow(x, y + 6, r) + Tin.cyl(x, y, r, h, 'card');
        b += Tin.dim(t, bA, x - r, y + 56, x + r, y + 56, { col: W.RED_D });
        b += Tin.mid(t, bA + 0.3, x, y + 120, `${B.d} cm`, 52, W.RED_D);
        b += Tin.dim(t, bL, x - r - 28, y, x - r - 28, y - h);
        b += Tin.mid(t, bL + 0.3, x + 6, y - h / 2, `${B.l} cm`, 48, '#FFFFFF');
        b += Tin.mid(t, bO, x, y - h - 60, 'open', 52, W.INK2);
        b += Tin.grp(
          W.fadeIn(t, bR, 0.5),
          `<rect x="${rx}" y="${y - h}" width="${len}" height="${h}" fill="#E3C39B" stroke="${Tin.OUT}" stroke-width="5"/>`,
        );
        b += Tin.mid(t, bR + 0.6, rx + len / 2, y + 60, `π × ${B.d}`, 54, W.RED_D);
        b += Tin.mid(t, bR + 0.9, rx + 70, y - h / 2, `${B.l} cm`, 46, W.SKY_D);
        b += Tin.mid(t, bV, rx + len / 2 + 40, y - h / 2 + 90, `${B.area} cm²`, 62);
        b += L(n2 + 0.4, 150, 'a tube, open at both ends', 58, W.INK2);
        b += L(bH, 270, 'circles?', 60) + St.ink(t, bN, 1210, 270, 'none!', Tin.J(72, W.RED_D));
        b += L(bR, 390, 'only the rectangle', 72, W.SKY_D);
        b += L(bP, 540, `π × ${B.d} × ${B.l}`, 84);
        b += L(bV, 700, `= ${B.area} cm²`, 116, W.GREEN_D);
        b += L(b3, 800, '(to 3 significant figures)', 56, W.INK2);
        s += Tin.grp(kB, b);
      }
      return s;
    },
  });
})();
