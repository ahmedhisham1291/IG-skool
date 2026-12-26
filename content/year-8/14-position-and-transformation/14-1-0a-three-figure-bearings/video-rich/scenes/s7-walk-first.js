// Scene 7, think: walk north first and the bearing of the well grows; walk south and it shrinks.
(() => {
  const { P, by } = St;
  const { tent, well, tentNorth, tentSouth } = D.P;
  const { ease, prog, mix } = K;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tWalk = S.said('This time Hana'),
        tFace = S.said('Now she turns to face'),
        tIs = S.said('Is her new bearing'),
        tWatch = S.said('Watch the arrow'),
        tBig = S.said('The bearing is bigger'),
        tSouth = S.said('And if she'),
        tLess = S.said('She turns less'),
        tSmall = S.said('The bearing is smaller');
      const up = ease.io(prog(t, tWalk + 0.6, tFace - tWalk - 0.6)),
        down = ease.io(prog(t, tSouth, tLess - tSouth - 0.4));
      const at = t < tSouth ? mix(tent, tentNorth, up) : mix(tentNorth, tentSouth, down);
      const b = D.bearing(at, well);
      let s = Mp.land(t);
      s += Mp.line(tentNorth, tentSouth, 1, { dash: '4 18', col: Work.INK2, w: 5 });
      s += Mp.line(tent, well, 1, { op: 0.28 });
      s += Mp.line(at, well, 1);
      s += Mp.turn(at, b, { r: 110 });
      s += Mp.north(at, 1, { h: 180 });
      s += Mp.place('tent', 0.55) + Mp.place('well');
      s += `<circle cx="${at[0].toFixed(1)}" cy="${at[1].toFixed(1)}" r="13" fill="${Work.INK}" stroke="#fff" stroke-width="4"/>`;
      const label = Math.abs(b - 70) < 0.6 ? '070°' : b > 70 ? 'more than 070°' : 'less than 070°';
      const quiet = t > tWalk + 0.6 && t < tWatch;
      s += Mp.halo(at[0] + 330, at[1] - 60 + (b > 72 ? 130 : -60), quiet ? '?' : label, { size: 54, fill: Work.BRASS_D });
      const moving = (t < tSouth && up > 0 && up < 1) || (t >= tSouth && down > 0 && down < 1);
      s += Mp.kid(t, 'hana', moving ? { ...Cast.walk(t * 7), turn: t < tSouth ? 180 : 0, face: 'listening' } : by(t, [
        [0, P('stand', 'listening', 20)],
        [tIs, P('think', 'thinking', 25)],
        [tBig, P('thumbsUp', 'happy', 25)],
        [tSmall, P('thumbsUp', 'happy', 25)],
      ]), [at[0] - 110, at[1] + 80], { h: 190 });
      s += HUD.timedPill(t, 1450, 640, 'Bigger or smaller?', tIs, { size: 58, tone: 'dark', out: tBig - 0.2 });
      s += HUD.timedPill(t, 1450, 640, 'Walk north: bigger', tBig, { size: 52, tone: 'green' });
      s += HUD.timedPill(t, 1450, 760, 'Walk south: smaller', tSmall, { size: 52, tone: 'green' });
      return s;
    },
  });
})();
