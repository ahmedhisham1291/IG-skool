// Scene 5, the common mistake: Hussein draws the Year 8 club votes (categories) as points joined
// by a line. Halfway between chess and drama is nothing. Reorder the clubs: the line changes
// shape, the data do not. The fix: a bar chart, separate bars with gaps.
(() => {
  const W = Work;
  const { P, by, ink, verdict } = St;
  const Y = D.yearClubs;
  const ORDER_B = [4, 0, 1, 3, 2]; // the same clubs in another order: Art, Chess, Drama, Robotics, Football
  if ([...ORDER_B].sort().join() !== '0,1,2,3,4') throw new Error('s5: order');
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tDraws = S.said('Hussein draws'),
        tPlots = S.said('He plots a point'),
        tJoins = S.said('joins the points'),
        tChess = S.said('Chess to drama'),
        tAsks = S.said('Rehab asks'),
        tHalf = S.said('halfway between chess'),
        tNobody = S.said('Nobody knows'),
        tNames = S.said('Categories are names'),
        tMeans = S.said('A line between them'),
        tOrder = S.said('Put the clubs'),
        tShape = S.said('the line changes shape'),
        tDataNot = S.said('The data do not'),
        tUse = S.said('For categories, use'),
        tSave = S.said('Save lines'),
        tDel = S.said('Hussein deletes');
      const poses = {
        hussein: by(t, [
          [0, P('stand', 'determined', 25)],
          [tDraws, P('present', 'proud', 55)],
          [tNobody, P('think', 'puzzled', 25)],
          [tUse, P('stand', 'listening', 25)],
          [tDel, P('stand', 'deadpan', 25)],
        ]),
        rehab: by(t, [
          [0, P('armsFolded', 'listening', 10)],
          [tAsks, P('handsOnHips', 'deadpan', -25)],
          [tNames, P('point', 'explaining', 50)],
          [tSave, P('armsFolded', 'smug', 10)],
        ]),
        omar: by(t, [
          [0, P('stand', 'listening', -20)],
          [tNobody, P('shrug', 'deadpan', -25)],
          [tOrder, P('think', 'thinking', -20)],
          [tUse, P('stand', 'listening', -20)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.6, 1.45, -4.8], to: [-0.5, 1.4, -4.4] });
      s += W.sheet(1040, 40, 820, 880, W.fadeIn(t, 0.2, 0.5));
      s += W.head(1080, 96, 'Common mistake', 'Club votes, all of Year 8', W.fadeIn(t, 0.3), {
        size: 36,
      });
      const o = {
        x: 1160,
        y: 700,
        w: 640,
        h: 380,
        max: 40,
        tick: 10,
        yTitle: 'Number of students',
        yt: 54,
      };
      s += Ch.axes(o, W.fadeIn(t, tDraws, 0.5));
      // where each club sits: order A, then (from tOrder) order B
      const slot = o.w / 5;
      const mv = K.ease.io(K.prog(t, tOrder + 0.4, 1.4));
      const xOf = (i) => {
        const a = o.x + slot * (i + 0.5),
          b = o.x + slot * (ORDER_B.indexOf(i) + 0.5);
        return a + (b - a) * mv;
      };
      // the bar chart (the fix), behind the line
      const kb = W.fadeIn(t, tUse, 0.5);
      if (kb > 0)
        Y.freq.forEach((v, i) => {
          const g = K.ease.io(K.prog(t, tUse + 0.2 + i * 0.2, 0.6)),
            h = (o.h * v * g) / o.max,
            bw = slot * 0.6;
          s += `<rect x="${(xOf(i) - bw / 2).toFixed(1)}" y="${(o.y - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${Ch.COL[0]}" stroke="${W.INK}" stroke-width="2"/>`;
        });
      // club names under the axis
      Y.names.forEach(
        (n, i) => (s += ink(t, tDraws + 0.3, xOf(i), o.y + 34, n, { anchor: 'middle', size: 22 })),
      );
      // the points, then the line through them in the order they stand
      const kl = 1 - W.fadeIn(t, tDel + 0.4, 0.6);
      if (kl > 0) {
        const pts = Y.freq.map((v, i) => [xOf(i), Ch.yOf(o, v), i]).sort((a, b) => a[0] - b[0]);
        const u = K.ease.io(K.prog(t, tJoins, 1.6));
        let g = '';
        if (u > 0) {
          const n = pts.length - 1,
            m = n * u,
            q = [];
          for (let i = 0; i <= Math.floor(m); i++) q.push(pts[i]);
          if (Math.floor(m) < n) {
            const A = pts[Math.floor(m)],
              B = pts[Math.floor(m) + 1],
              fr = m - Math.floor(m);
            q.push([A[0] + (B[0] - A[0]) * fr, A[1] + (B[1] - A[1]) * fr]);
          }
          g += `<polyline points="${q.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}" fill="none" stroke="${W.RED_D}" stroke-width="5" stroke-linejoin="round" opacity="${mv > 0 && mv < 1 ? 0.15 : 1}"/>`;
        }
        pts.forEach(([x, y, i]) => {
          const k = W.fadeIn(t, tPlots + 0.3 + i * 0.2, 0.3);
          if (k > 0)
            g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(9 * k).toFixed(1)}" fill="${W.RED_D}" stroke="#FFFFFF" stroke-width="2"/>`;
        });
        // halfway between chess and drama: nothing there
        const kh = W.fadeIn(t, tHalf, 0.5) * (1 - W.fadeIn(t, tOrder, 0.4));
        if (kh > 0) {
          const a = [xOf(0), Ch.yOf(o, Y.freq[0])],
            b = [xOf(1), Ch.yOf(o, Y.freq[1])];
          const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          g += `<g opacity="${kh.toFixed(3)}"><circle cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="16" fill="none" stroke="${W.BRASS}" stroke-width="4"/>`;
          g += `<path d="M ${m[0].toFixed(1)} ${(m[1] - 18).toFixed(1)} V ${(o.y - o.h - 22).toFixed(1)}" stroke="${W.BRASS}" stroke-width="3"/>`;
          g += HUD.T(m[0] - 20, o.y - o.h - 34, 'halfway between chess and drama = ?', {
            anchor: 'start',
            fam: 'Inter',
            weight: 600,
            size: 24,
            fill: W.BRASS_D,
          });
          g += '</g>';
        }
        s += `<g opacity="${kl.toFixed(3)}">${g}</g>`;
      }
      s += HUD.timedPill(t, 1480, 470, 'Same data, new shape', tShape, {
        tone: 'brass',
        size: 30,
        out: tUse - 0.2,
      });
      s += verdict(t, tMeans, 1080, 800, false, 'Line between categories: means nothing', {
        size: 30,
      });
      s += verdict(t, tUse, 1080, 860, true, 'Bar chart: separate bars, with gaps', { size: 30 });
      s += ink(t, tSave, 1460, 230, 'Lines: for things in order, like time', {
        anchor: 'middle',
        size: 26,
        fill: W.INK2,
      });
      return s;
    },
  });
})();
