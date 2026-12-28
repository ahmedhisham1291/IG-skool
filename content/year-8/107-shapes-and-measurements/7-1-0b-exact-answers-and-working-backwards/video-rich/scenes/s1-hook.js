// Scene 1, hook: one tin of paint covers 48 m2. Omar holds the rope in the middle, Layla walks round
// with the chalk. How long is the rope? The area is known, the radius is not.
(() => {
  const { P, H, by } = St;
  const { paint: A } = D;
  const G = { x: 800, y: 640, rx: 560, ry: 225 };
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tCircle = S.said('They want to paint'),
        tTin = S.said('The tin says'),
        tRope = S.said('Omar has'),
        tHold = S.said('He will hold'),
        tWalk = S.said('and Layla will'),
        tLong = S.said('But how long'),
        tRad = S.said('The rope is the radius'),
        tArea = S.said('This time we'),
        tWant = S.said('and we want'),
        tBack = S.said('We have to');
      // Layla goes once round while the voice says it; her chalk draws the edge
      const u = K.ease.io(K.prog(t, tWalk, 5.2));
      const a = -2 * Math.PI * u + 0.35;
      let s = Circ.yard();
      const k0 = Circ.p(t, tCircle, tWalk + 5);
      s += `<g opacity="${k0.toFixed(3)}"><ellipse cx="${G.x}" cy="${G.y}" rx="${G.rx}" ry="${G.ry}" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-dasharray="20 22"/></g>`;
      const paint = K.ease.io(K.prog(t, tArea, 1.4));
      if (t > tWalk)
        s += Circ.ground(G.x, G.y, G.rx, G.ry, {
          a0: a,
          u,
          fill: paint > 0 ? '#E9A23B' : null,
          grow: paint,
        });
      const lx = G.x + G.rx * Math.cos(a),
        ly = G.y + G.ry * Math.sin(a);
      const walking = t > tWalk && u < 1;
      const ropeK = Circ.p(t, tHold);
      const rope = `<g opacity="${ropeK.toFixed(3)}"><path d="M ${G.x + 26} ${G.y - 68} Q ${((G.x + lx) / 2).toFixed(1)} ${((G.y + ly) / 2 - 24).toFixed(1)} ${lx.toFixed(1)} ${(ly - 62).toFixed(1)}" fill="none" stroke="#8A5F3C" stroke-width="9" stroke-linecap="round"/></g>`;
      const omar = Board.kid(
        t,
        'omar',
        by(t, [
          [0, P('stand', 'happy', 10)],
          [tRope, P('present', 'proud', 15)],
          [tHold, P('stand', 'determined', 15)],
          [tLong, P('think', 'thinking', 10)],
          [tArea, P('stand', 'listening', 15)],
        ]),
        { x: G.x, y: G.y + 14, h: 230, a: 0.2 },
      );
      const dir = Math.sin(a) > 0 ? 90 : -90;
      const layla = Board.kid(
        t,
        'layla',
        walking
          ? { ...Cast.walk(t * 7), turn: dir, face: 'happy' }
          : by(t, [
              [0, P('stand', 'happy', -20)],
              [tHold, H('marker', 'happy', -30)],
              [tLong, P('stand', 'puzzled', -20)],
              [tArea, P('stand', 'listening', -20)],
            ]),
        { x: lx, y: ly + 14, h: 230, a: 0.2 },
      );
      s += ly < G.y ? layla + rope + omar : omar + rope + layla;
      s += Board.kid(
        t,
        'rehab',
        by(t, [
          [0, P('stand', 'happy', -20)],
          [tTin, P('point', 'explaining', 40)],
          [tRope, P('stand', 'listening', -25)],
          [tLong, P('shrug', 'puzzled', -20)],
          [tWant, P('stand', 'thinking', -20)],
        ]),
        { x: 1500, y: 930, h: 250, a: 0.2 },
      );
      s += Circ.tin(1705, 900, 190, `${A.A} m²`);
      s += HUD.timedPill(t, 1560, 500, `covers ${A.A} m²`, tTin, {
        size: 58,
        tone: 'brass',
        out: tRope,
      });
      s += HUD.banner(t, 0.2, 'One tin, one big circle', { y: 130, size: 62, out: tRope - 0.3 });
      s += HUD.timedPill(t, 960, 130, 'How long is the rope?', tLong, {
        size: 62,
        tone: 'dark',
        out: tRad - 0.2,
      });
      s += HUD.timedPill(t, 960, 130, 'the rope = the radius', tRad, {
        size: 62,
        tone: 'sky',
        out: tArea - 0.2,
      });
      s += HUD.timedPill(t, 560, 130, `area = ${A.A} m²`, tArea, { size: 62, tone: 'brass' });
      s += HUD.timedPill(t, 1330, 130, 'radius = ?', tWant, { size: 62, tone: 'red' });
      s += HUD.timedPill(t, 960, 270, 'work backwards', tBack, { size: 58, tone: 'dark' });
      return s;
    },
  });
})();
