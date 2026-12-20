// Look C, illustrated teens, shot like a short documentary: mostly a large clean board written
// in marker, with hard cuts to three teen figures (Mohamed, Nadeen, Hana from the shared cast,
// drawn at 12 to 14 year old proportions) reacting with small gestures. No bouncing, no squash.
window.Look = (() => {
  const { steps, factors, T, C, prog, ease, out, mix, f, text, notFactor } = K;
  const Fg = window.TeenFigure;
  const WALL = '#E4EAF1',
    WALL2 = '#D3DCE7';

  // ----- the board (world units: 1600 by 900) ---------------------------------------------
  let cid = 0;
  // marker writing: the item is revealed left to right from time `at` over `d` seconds
  function write(t, at, d, svg, x, y, w, h) {
    const u = prog(t, at, d);
    if (u <= 0) return '';
    if (u >= 1) return svg;
    const id = `wr${cid++}`;
    return `<clipPath id="${id}"><rect x="${f(x)}" y="${f(y)}" width="${f(w * u)}" height="${f(h)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
  }
  const LX = 330,
    RX = 430,
    Y0 = 236,
    STEP = 54;
  const rowY = (i) => Y0 + i * STEP;
  function board(t) {
    let s = `<rect x="-24" y="-24" width="1648" height="948" rx="10" fill="#AEB9C7"/><rect x="0" y="0" width="1600" height="900" rx="4" fill="#FBFAF7"/>`;
    s += `<rect x="0" y="0" width="1600" height="900" fill="url(#sheen)"/>`;
    s += write(
      t,
      0.5,
      1.0,
      text(80, 120, 'Factors of 120', { size: 66, weight: 600, anchor: 'start' }),
      70,
      50,
      480,
      90,
    );
    s += write(
      t,
      1.4,
      0.4,
      `<path d="M 82 146 q 200 -8 420 0" stroke="${C.brass}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      70,
      130,
      450,
      30,
    );
    s += write(
      t,
      T.order + 0.2,
      0.9,
      text(980, 120, 'Test 1, 2, 3 … in order', {
        size: 38,
        weight: 500,
        anchor: 'start',
        fill: C.ink2,
      }),
      970,
      80,
      520,
      60,
    );
    s += write(
      t,
      T.partner + 0.2,
      0.8,
      text(980, 176, 'Write each partner', {
        size: 38,
        weight: 500,
        anchor: 'start',
        fill: C.skyDeep,
      }),
      970,
      136,
      520,
      60,
    );
    steps.forEach((st, i) => {
      const y = rowY(i);
      if (st.ok) {
        s += write(
          t,
          st.t,
          0.25,
          text(LX, y, String(st.d), { size: 46, weight: 600, anchor: 'end' }),
          LX - 90,
          y - 46,
          100,
          60,
        );
        s += write(
          t,
          st.t + 0.2,
          0.15,
          text(LX + 50, y - 3, '×', { size: 36, fill: C.ink2 }),
          LX + 30,
          y - 40,
          40,
          50,
        );
        s += write(
          t,
          st.t + 0.4,
          0.35,
          text(RX, y, String(st.q), { size: 46, weight: 600, anchor: 'start', fill: C.skyDeep }),
          RX - 4,
          y - 46,
          110,
          60,
        );
      } else {
        s += write(
          t,
          st.t,
          0.25,
          text(LX, y - 4, String(st.d), { size: 36, weight: 500, anchor: 'end', fill: C.red }),
          LX - 60,
          y - 40,
          70,
          50,
        );
        const note = `120 ÷ ${st.d} = ${st.q} r ${st.r}`;
        s += write(
          t,
          st.t + 0.35,
          0.8,
          text(RX, y - 6, note, { size: 30, fam: 'Inter', anchor: 'start', fill: '#7A8799' }),
          RX - 4,
          y - 38,
          300,
          46,
        );
        const no = st.d === 7 ? notFactor.t0 : st.t + 0.9 * (st.d === 9 ? 2 : 1);
        s += write(
          t,
          no,
          0.3,
          `<path d="M ${RX + 300} ${y - 26} l 18 18 m 0 -18 l -18 18" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>`,
          RX + 296,
          y - 30,
          30,
          30,
        );
      }
    });
    // the stop: 12 would be next; it is already on the right (the partner of 10)
    const i12 = steps.findIndex((x) => x.ok && x.q === K.stopAt);
    const y12 = rowY(steps.length);
    s += write(
      t,
      T.stop + 0.3,
      0.3,
      text(LX, y12, '12', { size: 46, weight: 600, anchor: 'end', fill: C.brassDeep }),
      LX - 70,
      y12 - 46,
      80,
      60,
    );
    s += write(
      t,
      T.stop + 1.4,
      0.6,
      `<ellipse cx="${RX + 27}" cy="${rowY(i12) - 16}" rx="50" ry="34" fill="none" stroke="${C.brass}" stroke-width="4" transform="rotate(-6 ${RX + 27} ${rowY(i12) - 16})"/>`,
      RX - 30,
      rowY(i12) - 56,
      120,
      80,
    );
    s += write(
      t,
      T.stop + 2.0,
      0.5,
      `<path d="M ${LX + 12} ${y12 - 24} C ${LX + 60} ${y12 - 30} ${RX - 30} ${rowY(i12) + 50} ${RX + 14} ${rowY(i12) + 18}" fill="none" stroke="${C.brass}" stroke-width="3.5" stroke-linecap="round"/>`,
      LX - 30,
      rowY(i12),
      180,
      120,
    );
    // left meets right: down the left, up the right
    const m = ease(prog(t, T.met, 1.0));
    if (m > 0) {
      const a = Y0 - 50,
        z = rowY(steps.length - 1);
      const yd = mix(a, z, m),
        yu = mix(z, a, m);
      s += `<path d="M 200 ${a} V ${f(yd)} M 188 ${f(yd - 14)} L 200 ${f(yd)} L 212 ${f(yd - 14)}" fill="none" stroke="${C.brass}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<path d="M 790 ${z} V ${f(yu)} M 778 ${f(yu + 14)} L 790 ${f(yu)} L 802 ${f(yu + 14)}" fill="none" stroke="${C.sky}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += write(
        t,
        T.met + 0.6,
        0.9,
        text(LX + 40, y12, 'stop', { size: 40, weight: 600, anchor: 'start', fill: C.brassDeep }),
        LX + 36,
        y12 - 40,
        120,
        56,
      );
    }
    // the total, on the right half of the board
    const lines = [factors.slice(0, 8).join(', ') + ',', factors.slice(8).join(', ')];
    lines.forEach((l, i) => {
      s += write(
        t,
        T.total + 0.2 + i * 0.9,
        0.9,
        text(900, 420 + i * 64, l, { size: 42, weight: 500, anchor: 'start' }),
        890,
        380 + i * 64,
        660,
        60,
      );
    });
    s += write(
      t,
      T.total + 2.0,
      0.8,
      text(900, 620, '16 factors, 8 pairs', { size: 60, weight: 600, anchor: 'start' }),
      890,
      560,
      600,
      80,
    );
    s += write(
      t,
      T.total + 2.6,
      0.6,
      `<path d="M 902 650 q 250 -10 500 0" stroke="${C.brass}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      890,
      636,
      520,
      30,
    );
    return s;
  }

  // ----- the people ---------------------------------------------------------------------
  const blink = (t, every, off) => {
    const u = ((t + off) % every) / every;
    return u > 0.96 ? Math.sin(((u - 0.96) / 0.04) * Math.PI) : 0;
  };
  const breath = (t, seed) => Math.sin(t * 1.6 + seed) * 1.5;
  const lerp2 = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k), k < 0.5 ? p[2] : q[2]];
  const FOLD = { L: [34, -330, 'fist'], R: [-32, -318, 'fist'] };
  const REST = { L: [-66, -244, 'fist'], R: [66, -244, 'fist'] };

  function room(wide) {
    let s = `<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${WALL}"/><stop offset="1" stop-color="${WALL2}"/></linearGradient><rect width="1920" height="1080" fill="url(#wall)"/>`;
    if (wide)
      s += `<rect y="930" width="1920" height="150" fill="#C9D2DE"/><path d="M 0 930 H 1920" stroke="#AEB9C7" stroke-width="2"/>`;
    return s;
  }
  // A close shot of one or two kids, the board's edge soft behind them.
  function closeShot(t, people, o = {}) {
    let s = room(false);
    s += `<filter id="soft"><feGaussianBlur stdDeviation="10"/></filter><g filter="url(#soft)" opacity="0.8"><rect x="-80" y="120" width="${o.boardW || 360}" height="640" fill="#FBFAF7" stroke="#AEB9C7" stroke-width="24"/><rect x="1500" y="180" width="260" height="200" fill="#CFAE76" opacity="0.5"/></g>`;
    for (const p of people)
      s += `<g transform="translate(${p.x} ${p.y}) scale(${p.s})">${Fg.thin(Fg.figure(p.id, p.pose), 0.62)}</g>`;
    if (o.tag) {
      const a = out(prog(t, o.tagAt, 0.4)) * (1 - prog(t, o.tagAt + 1.6, 0.3));
      s += `<g opacity="${a.toFixed(3)}"><rect x="${o.tagX}" y="760" width="6" height="64" fill="${C.brass}"/>${text(o.tagX + 24, 790, o.tag[0], { size: 34, weight: 600, anchor: 'start' })}${text(o.tagX + 24, 822, o.tag[1], { size: 24, fam: 'Inter', anchor: 'start', fill: C.ink2 })}</g>`;
    }
    return s;
  }

  // ----- shots ------------------------------------------------------------------------
  // board shots: the board centre in view (bx, by) and a scale, drifting slowly
  function boardShot(t, t0, t1, from, to, yFollow) {
    const k = ease(prog(t, t0, t1 - t0));
    const bx = mix(from[0], to[0], k),
      by = yFollow ?? mix(from[1], to[1], k),
      sc = mix(from[2], to[2], k);
    let s = room(false);
    s += `<g transform="translate(960 470) scale(${sc.toFixed(4)}) translate(${f(-bx)} ${f(-by)})">${board(t)}</g>`;
    return s;
  }
  // the camera height that keeps the row being written in view, eased between rows
  function camY(t, min, lead) {
    let y = rowY(0);
    steps.forEach((st, j) => {
      if (j) y = mix(y, rowY(j), ease(prog(t, st.t - 0.2, 0.5)));
    });
    return Math.max(min, y - lead);
  }

  // the cut to Mohamed: after 7's division is on the board, until 8 is being written
  const MO0 = steps[6].t + 1.9,
    MO1 = steps[7].t + 0.3;
  function draw(t) {
    cid = 0;
    let s = `<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.5"/><stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#DCE2EA" stop-opacity="0.35"/></linearGradient>`;
    if (t < T.order) {
      // wide: the room, the board, three kids beside it
      const z = 1 + 0.03 * prog(t, 0, T.order);
      s += `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(-960 -540)">${room(true)}`;
      s += `<g transform="translate(110 150) scale(0.7)">${board(t)}</g>`;
      const kidsAt = [
        ['hana', 1420, -8],
        ['mohamed', 1600, 10],
        ['nadeen', 1780, -12],
      ];
      kidsAt.forEach(([id, x, turn], i) => {
        const pose = {
          face: 'listening',
          turn,
          blink: blink(t, 3.1 + i * 0.5, i),
          shift: breath(t, i) * 1.4,
          hands: id === 'mohamed' ? FOLD : REST,
          front: id === 'mohamed' ? ['L', 'R'] : [],
        };
        s += `<ellipse cx="${x}" cy="968" rx="70" ry="10" fill="#0A1A30" opacity="0.12"/><g transform="translate(${x} 966) scale(0.98)">${Fg.figure(id, pose)}</g>`;
      });
      s += '</g>';
    } else if (t < steps[0].t)
      s += boardShot(t, T.order, steps[0].t, [700, 250, 1.3], [640, 260, 1.36]);
    else if (t < MO0) {
      s += boardShot(t, steps[0].t, MO0, [520, 360, 1.18], [520, 360, 1.18], camY(t, 360, 60));
    } else if (t < MO1) {
      // Mohamed, not impressed by 7: a small shake of the head, then arms folded
      const u = t - MO0;
      const fold = ease(prog(u, 1.3, 0.7));
      const pose = {
        face: u < 1.1 ? 'focused' : 'unimpressed',
        turn: -14 + Math.sin(prog(u, 1.0, 0.8) * Math.PI * 2) * 5,
        tilt: -2,
        blink: blink(t, 2.6, 0.4),
        shift: 2,
        hands: { L: lerp2(REST.L, FOLD.L, fold), R: lerp2(REST.R, FOLD.R, fold) },
        front: fold > 0.3 ? ['L', 'R'] : [],
      };
      s += closeShot(t, [{ id: 'mohamed', x: 800, y: 1700, s: 3.0, pose }], {
        tag: ['Mohamed', 'Year 8'],
        tagAt: MO0 + 0.2,
        tagX: 1260,
      });
    } else if (t < T.stop) {
      s += boardShot(t, MO1, T.stop, [520, 560, 1.18], [520, 600, 1.18], camY(t, 560, 80));
    } else if (t < T.met) s += boardShot(t, T.stop, T.met, [470, 700, 1.5], [450, 720, 1.6]);
    else if (t < T.total) {
      // Nadeen gestures at the board; Hana nods
      const u = t - T.met;
      const g = ease(prog(u, 0.1, 0.6));
      const nad = {
        face: 'amused',
        turn: -18,
        blink: blink(t, 3.0, 1.2),
        shift: -3,
        hands: { L: lerp2(REST.L, [-230, -372, 'open'], g), R: REST.R },
        front: ['L'],
      };
      const nod = Math.sin(prog(u, 0.7, 0.9) * Math.PI * 2) * 5 * (1 - prog(u, 1.4, 0.4));
      const han = {
        face: u > 0.6 ? 'pleased' : 'listening',
        turn: -22,
        tilt: nod * 0.5,
        nod: Math.max(0, nod),
        blink: blink(t, 2.8, 0.2),
        shift: 2,
        hands: FOLD,
        front: ['L', 'R'],
      };
      s += closeShot(
        t,
        [
          { id: 'nadeen', x: 760, y: 1500, s: 2.05, pose: nad },
          { id: 'hana', x: 1320, y: 1470, s: 2.05, pose: han },
        ],
        { boardW: 260, tag: ['Nadeen and Hana', 'Year 8'], tagAt: T.met + 0.1, tagX: 1500 },
      );
    } else s += boardShot(t, T.total, T.end, [820, 460, 1.02], [900, 470, 1.08]);
    // a soft vignette over every shot
    s += `<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#0A1A30" stop-opacity="0"/><stop offset="1" stop-color="#0A1A30" stop-opacity="0.22"/></radialGradient><rect width="1920" height="1080" fill="url(#vig)"/>`;
    return s;
  }
  return { draw };
})();
