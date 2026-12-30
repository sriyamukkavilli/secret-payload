/* All artwork is original SVG drawn in code, so there are no image files to break. */
(function () {
  const C = window.CONFIG;
  const INK = '#1e1018';
  const SKIN = { her: '#d6a272', herShade: '#b97f55', him: '#c08a5e', himShade: '#9d6c46' };
  const HAIR = '#17111a', SHINE = '#53445f';

  /* ---------- drawing helpers: every shape gets an ink line, soft shading and a hand-drawn wobble ---------- */
  const shaded = (fill) => !/^(none|transparent|url)/.test(fill) && !/^#[0-9a-f]{8}$/i.test(fill);
  const jit = (a, b) => ((Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1) - .5) * 2;
  const R = (x, y, w, h, fill, rx = 0, extra = '') => {
    if (w < 26 || h < 14) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${INK}" stroke-width="3" ${extra}/>`;
    const r = Math.min(Math.max(rx, 2), w / 2, h / 2), j = (n) => (jit(x + n, y + w) * Math.min(2.6, h / 40 + .8)).toFixed(1);
    const d = `M${x + r} ${y}q${w / 2 - r} ${j(1)} ${w - 2 * r} 0q${r} 0 ${r} ${r}q${j(2)} ${h / 2 - r} 0 ${h - 2 * r}q0 ${r} ${-r} ${r}q${-(w / 2 - r)} ${j(3)} ${-(w - 2 * r)} 0q${-r} 0 ${-r} ${-r}q${j(4)} ${-(h / 2 - r)} 0 ${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;
    return `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" ${extra}/>` + (shaded(fill) && !extra ? `<path d="${d}" fill="url(#shade)"/>` : '');
  };
  const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" ${extra}/>` + (shaded(fill) && !extra ? `<path d="${d}" fill="url(#shade)"/>` : '');
  const L = (d, color = INK, w = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const E = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="3" ${extra}/>` + (shaded(fill) && !extra && rx > 9 ? `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#shade)"/>` : '');
  const O = (cx, cy, r, fill, extra = '') => E(cx, cy, r, r, fill, extra);
  const T = (x, y, s, size = 22, color = INK, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" font-family="'Patrick Hand', Georgia, serif" ${extra}>${s}</text>`;
  const F = (d, fill, o = 1) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`; // flat, no outline
  const dot = (cx, cy, r, fill, o = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" opacity="${o}"/>`;
  const oval = (cx, cy, rx, ry, fill, o = 1) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${o}"/>`;
  const shadow = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#shadow)"/>`;
  const still = (s) => `<g pointer-events="none">${s}</g>`;
  const hot = (act, inner, label, drop) => `<g class="hot" data-act="${act}" ${drop ? `data-drop="${drop}"` : ''} tabindex="0" role="button" aria-label="${label}"><title>${label}</title>${inner}</g>`;
  const at = (x, y, inner, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

  const heart = (x, y, s, fill = '#e2566f') => at(x, y, P('M0 8C-22 -8 -14 -28 0 -14C14 -28 22 -8 0 8Z', fill), s);
  const symbols = {
    cup: P('M-14 -10H12V4Q12 14 -1 14Q-14 14 -14 4Z', '#fff4df') + L('M12 -5Q24 -4 12 6', '#fff4df', 4) + L('M-6 -18q6-5 0-10M5 -18q6-5 0-10', '#fff4df'),
    heart: heart(0, 6, 1, '#fff4df'),
    moon: P('M6 -20C-22 -18 -22 18 6 20C-8 8 -8 -8 6 -20Z', '#fff4df'),
    cat: P('M-16 -18L-6 -9H6L16 -18V4Q16 18 0 18Q-16 18 -16 4Z', '#fff4df') + O(-6, 0, 2, INK) + O(6, 0, 2, INK)
  };

  /* ---------------- CHARACTERS ----------------
     Heads are centred on (0,0). Both share the same face builder so they match.
     moods: annoyed | unimpressed | curious | surprised | warmer | happy | veryhappy | love */
  function face(mood, who) {
    const boy = who === 'him', skin = SKIN[who], w = boy ? 4.5 : 3.5;
    const brows = {
      annoyed: 'M-36 -24Q-24 -22 -11 -13M36 -24Q24 -22 11 -13', unimpressed: 'M-35 -20Q-23 -22 -11 -19M11 -19Q23 -22 35 -20',
      curious: 'M-36 -27Q-23 -38 -11 -29M11 -20Q23 -23 35 -19', surprised: 'M-35 -30Q-23 -40 -11 -31M11 -31Q23 -40 35 -30',
      warmer: 'M-35 -22Q-23 -28 -11 -23M11 -23Q23 -28 35 -22', happy: 'M-35 -23Q-23 -31 -11 -24M11 -24Q23 -31 35 -23',
      veryhappy: 'M-35 -24Q-23 -33 -11 -26M11 -26Q23 -33 35 -24', love: 'M-35 -22Q-23 -28 -11 -24M11 -24Q23 -28 35 -22'
    }[mood];
    const eye = (s) => {
      const x = 23 * s, big = mood === 'surprised' || mood === 'curious';
      if (mood === 'veryhappy' || mood === 'love') return L(`M${x - 12} 5Q${x} -10 ${x + 12} 5`, INK, 5) + L(`M${x + 12 * s} 4l${5 * s} -2`, INK, 3);
      const rx = boy ? 10.5 : 12.5, ry = big ? 15.5 : boy ? 11 : 13.5;
      let e = `<ellipse cx="${x}" cy="2" rx="${rx}" ry="${ry}" fill="#fffaf3"/>` + oval(x, 3.5, rx - 2.5, mood === 'surprised' ? 8 : ry - 2.5, '#4a2414') +
        oval(x, 3.5, rx - 6, mood === 'surprised' ? 4.5 : ry - 6.5, '#120808') + dot(x + 3.5, -2.5, 3.6, '#fff') + dot(x - 3, 8, 1.8, '#fff');
      if (mood === 'annoyed' || mood === 'unimpressed') {
        const inner = mood === 'annoyed' ? 1 : -3, outer = mood === 'annoyed' ? -8 : -3;
        const lx = s < 0 ? outer : inner, rxl = s < 0 ? inner : outer;
        e += F(`M${x - 14} -18H${x + 14}V${rxl}L${x - 14} ${lx}Z`, skin) + L(`M${x - 13} ${lx}L${x + 13} ${rxl}`, INK, 4);
      } else e += L(`M${x - rx} 0Q${x} ${-ry - 6} ${x + rx} 0`, INK, boy ? 3.5 : 4.5);
      if (!boy) e += L(`M${x + 11 * s} -6l${7 * s} -5M${x + 12 * s} -1l${7 * s} -1`, INK, 2.5);
      return e;
    };
    const lip = boy ? '#8d4a3e' : '#b8455a';
    const mouth = {
      annoyed: P('M-9 34Q0 25 9 34Q0 31 -9 34Z', lip), unimpressed: L('M-10 33Q0 31 11 33', lip, 4), curious: E(3, 34, 5.5, 6.5, '#7d2f3f'),
      surprised: E(0, 36, 9, 12, '#7d2f3f') + oval(0, 42, 6, 4, '#e8808a'), warmer: L('M-11 30Q0 39 11 30', lip, 4),
      happy: P('M-15 28Q0 34 15 28Q10 46 0 46Q-10 46 -15 28Z', '#7d2f3f') + oval(0, 40, 7, 4, '#e8808a'),
      veryhappy: P('M-18 26Q0 32 18 26Q14 52 0 52Q-14 52 -18 26Z', '#7d2f3f') + oval(0, 44, 9, 5, '#e8808a') + F('M-14 29Q0 33 14 29L13 33Q0 37 -13 33Z', '#fff'),
      love: L('M-12 30Q-6 39 0 31Q6 39 12 30', lip, 4)
    }[mood];
    const rosy = { annoyed: .3, unimpressed: .28, curious: .32, surprised: .4, warmer: .45, happy: .55, veryhappy: .65, love: .8 }[mood] * (boy ? .6 : 1);
    let extra = '';
    if (mood === 'annoyed') extra = L('M36 -52q8 3 9 11M54 -52q-8 3 -9 11M36 -34q8 -3 9 -11M54 -34q-8 -3 -9 -11', '#e0344c', 4);
    if (mood === 'curious') extra = T(62, -44, '?', 40, '#ffd98a');
    if (mood === 'surprised') extra = L('M58 -46l12 -10M64 -32l15 -3M48 -58l5 -14', '#ffd98a', 4);
    if (mood === 'love') extra = heart(66, -40, .8) + heart(-68, -22, .55);
    return oval(-36, 22, 13, 8.5, '#e4546a', rosy) + oval(36, 22, 13, 8.5, '#e4546a', rosy) + L(brows, HAIR, w) + eye(-1) + eye(1) +
      L(boy ? 'M2 12q4 8 -4 9' : 'M1 16q3 4 -3 5', SKIN[who + 'Shade'], 3) + mouth + extra;
  }

  const JACKET = '#9a6b43', SHIRT = '#eef0f2', KHAKI = '#8d8266', CREAMP = '#c9bb9c', GOLD = '#f4c766';
  function head(mood) {
    // long, straight black hair with a centre parting
    return P('M-72 -10C-86 -106 86 -106 72 -10C80 40 64 80 74 122Q54 138 34 126L22 92L-22 92L-34 126Q-54 138 -74 122C-64 80 -80 40 -72 -10Z', HAIR) +
      L('M-68 20Q-60 74 -64 116M68 20Q60 74 64 116M-50 70Q-48 100 -44 122M50 70Q48 100 44 122', SHINE, 3) +
      R(-14, 46, 28, 34, SKIN.herShade, 6) +
      P('M-61 -6C-61 -52 -32 -62 0 -62C32 -62 61 -52 61 -6C63 38 34 63 0 63C-34 63 -63 38 -61 -6Z', SKIN.her) +
      face(mood, 'her') +
      P('M0 -72C-42 -76 -72 -48 -66 8C-66 30 -70 56 -60 84Q-44 60 -52 20C-52 -8 -46 -32 -22 -46C-12 -52 -4 -60 0 -72Z', HAIR) +
      P('M0 -72C42 -76 72 -48 66 8C66 30 70 56 60 84Q44 60 52 20C52 -8 46 -32 22 -46C12 -52 4 -60 0 -72Z', HAIR) +
      L('M-4 -68Q-34 -64 -52 -38M4 -68Q34 -64 52 -38', SHINE, 5) + L('M0 -74V-62', SKIN.herShade, 2) +
      O(-60, 30, 7, GOLD) + O(60, 30, 7, GOLD) + O(-60, 30, 2.5, '#8a6420') + O(60, 30, 2.5, '#8a6420');
  }

  const BEARD = '#1f1514';
  function boyFace(mood) {
    const closed = mood === 'veryhappy' || mood === 'love', wide = mood === 'surprised' || mood === 'curious';
    const lift = { annoyed: [-1, 5], unimpressed: [3, 3], curious: [-7, 0], surprised: [-7, -7], warmer: [-1, -1], happy: [-2, -2], veryhappy: [-3, -3], love: [-1, -1] }[mood] || [0, 0];
    const eye = (s) => {
      const x = 21.5 * s, o = (dx) => x + dx * s; // o() mirrors: positive = towards the ear
      if (closed) return L(`M${o(-10)} -1Q${x} -8 ${o(12)} -2`, INK, 4);
      const top = wide ? -12 : -8;
      return `<path d="M${o(-11)} 0Q${o(-2)} ${top - 2} ${o(12)} -4Q${o(4)} 7 ${o(-11)} 0Z" fill="#f4ebe0"/>` + oval(x, wide ? -2.5 : -2, 5, wide ? 6 : 4.6, '#3b2113') + dot(x, -2, 2.3, '#100807') + dot(x + 2, -4, 1.4, '#fff') +
        L(`M${o(-12)} 0Q${o(-2)} ${top} ${o(13)} -4.5`, INK, 3.6) + L(`M${o(-10)} ${top - 1}Q${o(0)} ${top - 7} ${o(12)} ${top - 2}`, SKIN.himShade, 2) + L(`M${o(-8)} 4Q${x} 7 ${o(8)} 2`, SKIN.himShade, 1.4);
    };
    // thick brows, low by the nose and arched towards the temple
    const brow = (s, d) => F(`M${7 * s} ${-15 + d}Q${18 * s} ${-21 + d / 2} ${28 * s} ${-22 + d / 3}Q${38 * s} -21 ${42 * s} -14Q${34 * s} -17 ${27 * s} ${-16 + d / 3}Q${17 * s} ${-14 + d / 2} ${8 * s} ${-9 + d}Z`, HAIR);
    const lips = '#a9635a';
    const mouth = {
      annoyed: L('M-12 47Q0 42 12 47', '#5a2a26', 3.2), unimpressed: L('M-11 45H12', '#5a2a26', 3.2), curious: E(2, 46, 5, 5, '#6d2a30'),
      surprised: E(0, 48, 7, 9, '#6d2a30'), warmer: L('M-13 42Q-2 50 9 46Q14 44 16 38', '#5a2a26', 3.2), happy: P('M-14 42Q0 46 15 40Q9 54 0 54Q-9 54 -14 42Z', '#6d2a30') + F('M-10 44Q0 46 11 42L8 47Q0 49 -8 47Z', '#fff'),
      veryhappy: P('M-15 41Q0 46 16 39Q11 57 0 57Q-11 57 -15 41Z', '#6d2a30') + F('M-11 43Q0 46 12 41L9 47Q0 49 -9 47Z', '#fff'), love: L('M-13 43Q-1 50 15 40', '#5a2a26', 3.2)
    }[mood] || L('M-13 42Q-2 49 16 39', '#5a2a26', 3.2);
    const blush = { love: .45, veryhappy: .3, happy: .18 }[mood] || 0;
    return brow(-1, lift[0]) + brow(1, lift[1]) + eye(-1) + eye(1) +
      // long straight nose with a rounded tip
      L('M-4 -8Q-5 6 -7 17', SKIN.himShade, 2.4) + oval(1, 13, 2.4, 9, '#f3cda6', .25) + L('M-9 17Q-14 24 -6 24.5Q0 30 6 24.5Q14 24 9 17', '#7d4f33', 2.6) + dot(-6, 23.5, 1.7, '#5a3322') + dot(6, 23.5, 1.7, '#5a3322') +
      F('M-45 17Q-36 27 -23 37Q-37 33 -45 17ZM45 17Q36 27 23 37Q37 33 45 17Z', SKIN.himShade, .35) +
      mouth + L('M-7 52Q1 55 9 51', lips, 3.4) +
      F('M-19 41Q-15 33 -4 34Q0 36 4 34Q15 33 19 40Q11 37 0 39Q-11 37 -19 41Z', BEARD, .82) + F('M-6 58Q0 60 6 58L4 63Q0 65 -4 63Z', BEARD, .8) +
      (blush ? oval(-32, 17, 10, 6, '#d9536a', blush) + oval(32, 17, 10, 6, '#d9536a', blush) : '');
  }
  function boyHead(mood) {
    // short, thick, tousled black hair; long face, high cheekbones, light beard along a defined jaw
    const FACE = 'M-49 -24C-49 -55 -29 -66 0 -66C29 -66 49 -55 49 -24C51 -8 52 3 50 13C48 27 43 38 36 48L20 68Q12 77 0 77Q-12 77 -20 68L-36 48C-43 38 -48 27 -50 13C-52 3 -51 -8 -49 -24Z';
    return R(-23, 44, 46, 42, SKIN.himShade, 8) + E(-52, 3, 9, 15, SKIN.him) + E(52, 3, 9, 15, SKIN.him) + L('M-53 -3q-4 7 1 12M53 -3q4 7 -1 12', SKIN.himShade, 2) +
      P(FACE, SKIN.him) +
      // soft stubble along the jaw, a little denser on the chin
      F('M-49 6L-45 14C-41 30 -33 41 -24 47Q-14 55 0 55Q14 55 24 47C33 41 41 30 45 14L49 6L50 13C48 27 43 38 36 48L20 68Q12 77 0 77Q-12 77 -20 68L-36 48C-43 38 -48 27 -50 13Z', BEARD, .34) +
      F('M-18 62Q-9 55 0 58Q9 55 18 62Q17 74 0 77Q-17 74 -18 62Z', BEARD, .46) +
      boyFace(mood) +
      P('M-53 -2C-64 -30 -64 -56 -52 -68Q-60 -82 -44 -82Q-48 -98 -28 -92Q-22 -110 -4 -96Q8 -112 20 -97Q40 -106 40 -88Q60 -90 52 -72Q66 -60 60 -36Q58 -20 53 -2C52 -22 48 -32 44 -40Q34 -50 20 -46Q10 -56 -4 -48Q-18 -54 -26 -46Q-40 -48 -44 -38C-50 -28 -52 -16 -53 -2Z', HAIR) +
      L('M-42 -66Q-36 -82 -20 -84M-12 -68Q-4 -90 14 -90M18 -66Q30 -82 44 -76M-26 -56Q-10 -72 6 -66', SHINE, 3.4);
  }

  const hand = (x, y, skin = SKIN.her) => E(x, y, 13, 11, skin);
  // black top, beaded neckline and an open tan shirt-jacket
  const herTop = () => P('M52 132Q100 106 148 132Q160 185 164 236H36Q40 185 52 132Z', JACKET) + P('M78 120Q100 134 122 120L128 236H72Z', '#1d1a20') +
    [...Array(9)].map((_, i) => dot(80 + i * 5, 130 + Math.sin(i / 8 * 3.14) * 16, 3.6, '#8d8a99')).join('') + dot(100, 154, 4, '#e8e6ef') + L('M72 130L66 232M128 130L134 232', '#6b4528', 3);
  function girlSitting(mood) {
    const crossed = ['annoyed', 'unimpressed'].includes(mood);
    const arms = crossed
      ? P('M42 140Q18 208 92 212L152 194L140 168L86 182L80 134Z', '#8a5d39') + hand(150, 180) + P('M158 140Q184 208 108 214L50 196L60 168L114 182L120 134Z', JACKET) + hand(56, 180)
      : P('M44 140Q16 196 58 228L88 214L64 188L80 134Z', JACKET) + P('M156 140Q184 196 142 228L112 214L136 188L120 134Z', JACKET) + hand(84, 220) + hand(116, 220);
    return shadow(100, 274, 130, 20) + herTop() +
      P('M22 232Q62 206 100 220Q138 206 178 232Q218 270 164 282L100 260L36 282Q-18 270 22 232Z', CREAMP) + L('M48 236Q80 250 100 236Q122 250 152 236M100 222v32', '#a89f8c', 3) +
      E(34, 278, 25, 13, '#f7e6d2') + E(166, 278, 25, 13, '#f7e6d2') + arms + at(100, 68, `<g class="breathe">${head(mood)}</g>`);
  }
  function girlStanding(mood) {
    return shadow(100, 430, 90, 16) + P('M68 250L62 420H94L100 292L106 420H138L132 250Z', CREAMP) + E(74, 424, 24, 11, '#3a2a26') + E(126, 424, 24, 11, '#3a2a26') +
      P('M60 130Q100 108 140 130Q146 200 152 272H48Q54 200 60 130Z', JACKET) + P('M80 122Q100 136 120 122L124 268H76Z', '#1d1a20') +
      [...Array(9)].map((_, i) => dot(81 + i * 4.8, 132 + Math.sin(i / 8 * 3.14) * 16, 3.6, '#8d8a99')).join('') +
      P('M62 138L32 238L54 248L80 165Z', '#8a5d39') + P('M138 138L168 238L146 248L120 165Z', '#8a5d39') + hand(42, 250) + hand(158, 250) + at(100, 62, head(mood));
  }
  function boyStanding(mood) {
    return shadow(100, 440, 100, 16) + P('M62 262L58 428H94L100 310L106 428H142L138 262Z', KHAKI) + E(70, 432, 28, 12, '#3a2a26') + E(130, 432, 28, 12, '#3a2a26') +
      P('M50 130Q100 106 150 130L146 275H54Z', SHIRT) + L('M68 138V270M84 132V270M116 132V270M132 138V270', '#a9b6c6', 2) + L('M100 140V272', '#8c97a8', 3) + F('M82 120L100 144L118 120L108 116L100 126L92 116Z', SKIN.him) +
      P('M54 136L28 240L54 250L76 165Z', '#dfe3e8') + P('M146 136L172 240L146 250L124 165Z', '#dfe3e8') + hand(40, 252, SKIN.him) + hand(160, 252, SKIN.him) + O(159, 236, 11, '#1d1a20') + O(159, 236, 6, '#d99a7a') + at(100, 58, boyHead(mood));
  }

  /* ---------------- THE KISS (side profiles) ---------------- */
  const PROFILE = 'M-50 -40C-20 -76 48 -72 58 -22L59 -4Q62 4 76 12Q82 19 66 21L64 30Q68 34 66 38L64 50Q62 72 30 73Q-10 76 -36 54Q-62 18 -50 -40Z';
  const closedEye = L('M28 -3Q40 8 52 -3', INK, 4.5) + L('M30 2l-6 5M39 5l-3 7M50 1l1 7', INK, 2.5) + L('M27 -19Q41 -27 54 -18', HAIR, 4.5);
  function herProfile() {
    return P('M0 -76C-62 -92 -92 -40 -82 20C-92 80 -104 130 -78 176Q-40 190 -6 166C-24 130 -10 80 -6 30Z', HAIR) + R(-22, 40, 42, 56, SKIN.herShade, 10) +
      P(PROFILE, SKIN.her) + oval(30, 23, 16, 10, '#e4546a', .7) + closedEye + P('M63 30Q75 28 77 35Q72 40 64 39Q74 43 72 48Q68 55 60 49Q62 40 63 30Z', '#b8455a') +
      P('M-60 30C-92 -36 -54 -92 8 -84C50 -80 66 -48 58 -22C34 -28 14 -44 4 -64C0 -22 -12 12 -24 56C-30 100 -34 130 -52 150Q-74 90 -60 30Z', HAIR) +
      L('M-54 -46Q-30 -78 4 -76M-48 30Q-52 80 -58 112', SHINE, 4) + O(-22, 40, 8, GOLD) + O(-22, 40, 3, '#8a6420');
  }
  const HIS_PROFILE = 'M-46 -44C-20 -72 44 -70 52 -28L57 -10Q55 -3 61 3L77 19Q79 26 68 26L64 31Q70 34 67 38L65 46Q69 54 65 66Q61 76 50 77L32 74C10 68 -12 60 -28 50Q-58 16 -46 -44Z';
  function hisProfile() {
    return R(-24, 40, 48, 58, SKIN.himShade, 8) + P(HIS_PROFILE, SKIN.him) +
      F('M-36 -2C-32 28 -6 46 22 46Q40 42 50 34L62 31L65 46Q69 54 65 66Q61 76 50 77L32 74C10 68 -12 60 -28 50Q-44 30 -44 4Z', BEARD, .36) + F('M50 57Q60 55 67 58Q67 68 63 72Q58 78 50 77L40 75Q44 63 50 57Z', BEARD, .5) +
      L('M27 -2Q38 7 50 -2', INK, 4) + F('M20 -16Q38 -27 57 -15Q40 -18 22 -9Z', HAIR) + oval(30, 18, 13, 7, '#d9536a', .28) +
      P('M62 32Q72 31 74 37Q69 40 63 39Q70 43 68 47Q63 51 59 46Z', '#a9635a') + F('M49 31Q62 22 74 32Q66 30 60 34Q55 32 49 31Z', BEARD, .85) +
      E(-22, 8, 12, 17, SKIN.him) + L('M-24 1q10 4 2 16', SKIN.himShade, 3) +
      P('M-42 14C-64 -12 -72 -54 -50 -70Q-60 -86 -38 -84Q-38 -102 -16 -92Q-4 -108 12 -94Q32 -106 36 -88Q58 -92 52 -72Q62 -62 56 -44Q44 -52 26 -48Q12 -54 0 -42Q-12 -32 -12 -16L-20 -6L-28 -18Q-40 -12 -42 14Z', HAIR) +
      L('M-48 -52Q-40 -80 -14 -82M-20 -62Q-2 -86 20 -82M8 -62Q30 -78 46 -70', SHINE, 4);
  }
  function kissScene() {
    const her = P('M556 900Q562 600 630 540Q668 510 706 536Q766 570 772 660L780 900Z', JACKET) + P('M672 522Q720 546 748 610L752 900H690Q700 640 672 522Z', '#1d1a20') +
      [...Array(8)].map((_, i) => dot(682 + i * 8, 530 + i * 10 + Math.sin(i / 7 * 3.14) * 12, 6, '#a5a2b0')).join('') + at(640, 400, `<g transform="rotate(-12) scale(2)">${herProfile()}</g>`);
    const him = P('M842 900L846 610Q864 494 945 468Q1040 470 1066 580L1092 900Z', SHIRT) + L('M884 540V900M925 490V900M970 480V900M1015 500V900', '#a9b6c6', 4) + L('M900 500Q862 620 868 900', '#8c97a8', 5) +
      at(918, 343, `<g transform="scale(-1 1) rotate(12) scale(2)">${hisProfile()}</g>`);
    const armHim = P('M892 604Q800 668 712 634L702 690Q800 732 920 690Z', '#dfe3e8') + hand(704, 662, SKIN.him) + O(742, 668, 17, '#1d1a20') + O(742, 668, 9, '#d99a7a');
    const armHer = P('M706 660Q800 646 872 566L906 600Q838 708 730 716Z', '#8a5d39') + hand(890, 580);
    const hearts = [[800, 250, 3.2], [700, 210, 1.8], [905, 190, 2.1], [620, 290, 1.4], [1040, 260, 1.7], [760, 170, 1.2], [860, 120, 1.5]]
      .map(([x, y, s], i) => `<g class="burst" style="animation-delay:${2.3 + i * .18}s">${heart(x, y, s, i % 2 ? '#ff8ba0' : '#e2566f')}</g>`).join('');
    return `<g class="kiss-him">${him}</g><g class="kiss-her">${her}</g><g class="kiss-him">${armHim}</g><g class="kiss-her">${armHer}</g>${hearts}`;
  }

  // Itsy, sitting; roughly 150 x 135 with the origin at top-left.  mood: look | happy | alert
  function cat(mood = 'look') {
    const GINGER = '#c9844a', STRIPE = '#955628', WHITE = '#fbf7f0', PINK = '#eba89c';
    const eye = (x) => mood === 'happy' ? L(`M${x - 10} 47q10 -10 20 0`, INK, 4)
      : `<g class="catblink">${E(x, 45, 10.5, mood === 'alert' ? 12.5 : 11, '#aab574')}${oval(x, 45, mood === 'alert' ? 7.5 : 5.2, mood === 'alert' ? 9.5 : 8.6, '#15100c')}${dot(x + 3, 41, 2.8, '#fff')}${dot(x - 3, 49, 1.3, '#fff')}</g>`;
    const tail = `<g class="tail">${P('M106 108Q156 124 150 80Q147 60 130 62Q124 70 136 76Q140 100 100 92Z', GINGER)}${L('M146 82l-12 4M142 100l-9 -9M126 107l-2 -13', STRIPE, 5)}</g>`;
    const body = P('M40 70Q14 126 46 129H96Q134 128 108 76Q96 62 74 66Z', GINGER) + L('M104 84l-13 6M113 98l-15 3M112 114l-13 -2', STRIPE, 5) +
      F('M46 74Q68 66 92 80Q98 106 90 127H50Q34 106 46 74Z', WHITE) + P('M55 94Q52 118 50 126Q58 134 68 127L68 98Z', WHITE) + P('M75 98L76 127Q86 134 94 126Q90 114 88 94Z', WHITE) +
      L('M55 125v6M62 126v6M81 126v6M88 125v6', '#cbbba8', 2) + E(108, 122, 13, 8, WHITE);
    const head = `<g class="cathead"><g class="twitch">${P('M30 40L22 -8L62 22Z', GINGER)}${F('M30 30L27 4L49 22Z', PINK)}</g>${P('M110 40L118 -8L78 22Z', GINGER)}${F('M110 30L113 4L91 22Z', PINK)}
      ${P('M26 46Q28 16 70 16Q112 16 114 46Q118 66 100 80Q88 90 70 90Q52 90 40 80Q22 66 26 46Z', GINGER)}
      ${F('M70 22Q75 36 78 50Q96 56 108 66Q98 88 70 89Q42 88 32 66Q44 56 62 50Q65 36 70 22Z', WHITE)}${oval(82, 66, 7, 4.5, GINGER, .9)}
      ${L('M58 20q1 9 5 15M70 18v8M82 20q-1 9 -5 15M29 50l12 3M111 50l-12 3M31 60l10 1M109 60l-10 1', STRIPE, 3.6)}${eye(49)}${eye(91)}
      ${P('M64 61Q70 58 76 61L70 68Z', '#e28a88')}${L('M70 68q-3 8 -11 5M70 68q3 8 11 5')}${L('M38 66L4 60M38 73L8 80M102 66l34 -6M102 73l30 7', '#efe6d8', 1.8)}</g>`;
    const collar = P('M42 80Q70 96 98 80L97 90Q70 106 43 90Z', '#211d24') + [[50, 87], [60, 92], [80, 92], [90, 87]].map(([x, y]) => dot(x, y, 2, '#e8e2ea')).join('') + O(70, 101, 6.5, '#2b272e') + dot(68, 99, 1.8, '#bbb');
    return tail + body + head + collar;
  }

  // Itsy plus whatever she is doing right now (being petted, eating, or playing)
  function itsy(mood) {
    const act = window.ART.catAct;
    if (!act) return `<g class="breathe">${cat(mood)}</g>`;
    if (act === 'eat') return `<g class="eating">${cat('happy')}</g>` + E(70, 133, 34, 9, '#3f7a82') + [[56, 129], [66, 127], [77, 129], [86, 128]].map(([x, y]) => dot(x, y, 4.5, '#a86c46')).join('') +
      T(146, 26, 'nom nom', 26, '#fff2d8', 'class="nom"') + T(-10, 58, 'nom', 22, '#fff2d8', 'class="nom" style="animation-delay:.5s"');
    if (act === 'play') return `<g class="playing">${cat('alert')}</g><g class="swing">${L('M150 -40L112 0', '#c79a62', 6)}${L('M112 0q-22 8 -8 22t-14 18', '#d9364f', 4)}${P('M112 2Q108 -30 140 -34Q142 -2 112 2Z', '#4fa3a5')}</g>` + T(6, 6, '!!', 34, '#ffd98a', 'class="nom"');
    return `<g class="petted">${cat('happy')}</g>` + `<g class="nom">${heart(136, 20, .9)}${heart(6, 34, .6)}</g>` + T(70, -22, 'prrrr', 24, '#fff2d8');
  }

  const photoArt = () => {
    const d = C.puzzles.boxDate;
    return `<rect width="400" height="300" fill="#9fd0e0"/>${dot(335, 52, 30, '#ffd86b')}${oval(70, 50, 46, 17, '#fff', .8)}
    ${F('M0 190Q120 130 230 185T400 170V300H0Z', '#7fae62')}${F('M230 185Q310 120 400 150V200Z', '#679a58')}${F('M40 240L200 200L370 250L210 300Z', '#d9646a')}<path d="M118 220L290 275M285 225L125 280" stroke="#fff3e0" stroke-width="7" fill="none"/>
    ${P('M92 162Q140 140 188 162L194 240H86Z', JACKET)}${F('M122 152Q140 164 158 152L162 240H118Z', '#1d1a20')}${at(140, 112, head('veryhappy'), .66)}
    ${P('M216 158Q262 138 308 158L314 240H210Z', SHIRT)}${L('M238 164v72M262 160v76M286 164v72', '#a9b6c6', 2)}${at(262, 110, boyHead('veryhappy'), .66)}
    ${at(158, 176, cat('happy'), .62)}
    ${T(200, 292, `our first date · ${String(d.day).padStart(2, '0')}.${String(d.month).padStart(2, '0')}`, 24, '#fff')}`;
  };

  // The four torn quarters. i: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right
  const quarter = (i) => `<svg viewBox="${(i % 2) * 200} ${Math.floor(i / 2) * 150} 200 150" preserveAspectRatio="none" width="100%" height="100%">${photoArt()}</svg>`;

  /* ---------------- ITEM ICONS (100 x 100) ---------------- */
  function icon(id) {
    const n = { piece1: 0, piece2: 1, piece3: 2, piece4: 3 }[id];
    const art = n !== undefined
      ? `<g transform="translate(10 18)"><svg width="80" height="62" viewBox="${(n % 2) * 200} ${Math.floor(n / 2) * 150} 200 150">${photoArt()}</svg><path d="M0 0H80V62L68 56L56 63L42 55L28 62L14 54L0 60Z" fill="none" stroke="#fff6e6" stroke-width="4"/></g>`
      : ({
        photo: `<g transform="translate(6 18)"><rect width="88" height="68" fill="#fff6e6"/><svg x="5" y="5" width="78" height="58" viewBox="0 0 400 300">${photoArt()}</svg></g>`,
        handle: E(34, 50, 24, 20, '#c9ced6') + E(34, 46, 17, 11, '#6b7280') + R(54, 44, 40, 13, '#3d2a2a', 6),
        beans: P('M24 30L30 14H70L76 30V88H24Z', '#b98b5b') + R(30, 42, 40, 30, '#fff1d8', 3) + E(50, 57, 9, 13, '#5a3522') + L('M50 45q-8 12 0 24', '#fff1d8'),
        mug: R(20, 30, 50, 55, '#f4e3c8', 10) + L('M70 42q22 2 0 28', INK, 7) + P('M30 52l6-12 8 9h4l8-9 4 12q-2 14-15 14t-15-14Z', '#f09a3e'),
        water: P('M36 10H62L58 34Q80 50 76 90H22Q18 50 40 34Z', '#cfe9f2') + P('M25 58Q50 66 74 58L76 90H22Z', '#7cc0dc'),
        coffee: R(22, 40, 48, 46, '#f4e3c8', 10) + L('M70 52q20 2 0 24', INK, 7) + E(46, 41, 24, 7, '#b9804f') + L('M36 30q8-8 0-18M52 30q8-8 0-18', '#fff', 4),
        torch: R(12, 40, 52, 22, '#d9534f', 6) + P('M62 34L84 28V74L62 68Z', '#c9ced6') + P('M84 30L98 18V86L84 72Z', '#ffe98a'),
        ribbon: L('M14 80C10 40 50 60 46 36C42 12 88 14 84 44C80 70 58 62 66 88', '#d9364f', 10),
        feather: L('M14 90L56 48', '#c79a62', 8) + P('M52 52Q50 14 90 8Q92 48 52 52Z', '#4fa3a5') + L('M54 50L84 16'),
        toy: L('M10 92L52 50', '#c79a62', 8) + P('M50 52Q48 14 88 8Q90 48 50 52Z', '#4fa3a5') + L('M50 52C20 30 60 20 30 8M50 52c30 10 6 32 40 36', '#d9364f', 6),
        treats: R(22, 30, 56, 60, '#8fb3a0', 8) + R(28, 18, 44, 14, '#c9ced6', 4) + T(50, 58, 'DIET', 22) + P('M34 72q12-10 24 0l10-7v16l-10-7q-12 10-24-2Z', '#f09a3e'),
        cat: at(4, 8, cat('happy'), .6)
      })[id];
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${art}</svg>`;
  }

  /* ---------------- DECORATIONS ---------------- */
  const BOOK = ['#8c3b4a', '#2f6068', '#b37b32', '#53406f', '#3f6e4c', '#9a5232'];
  function books(x, y, n, seed, maxW = 1e9) {
    let s = '', cx = x;
    for (let i = 0; i < n; i++) {
      const w = 15 + ((i * seed) % 4) * 4, h = 62 + ((i * seed * 3) % 5) * 6;
      if (cx + w > x + maxW) break;
      s += R(cx, y - h, w, h, BOOK[(i + seed) % 6], 2) + L(`M${cx + 3} ${y - h + 11}h${w - 6}M${cx + 3} ${y - 12}h${w - 6}`, '#e8c170', 2);
      cx += w + 1;
    }
    return s;
  }
  const leaf = (x, y, a, s = 1, c = '#4f8a5c') => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${P('M0 0Q12 -18 32 -4Q16 12 0 0Z', c)}${L('M3 -1L24 -4', '#2f5a3c', 2)}</g>`;
  const plant = (x, y, s = 1) => at(x, y, [[-4, -40, -150], [6, -46, -40], [0, -62, -100], [-8, -26, 175], [10, -30, 0], [2, -52, -70]].map(([a, b, r], i) => leaf(a, b, r, 1.15, i % 2 ? '#3f7550' : '#5b9466')).join('') +
    L('M0 -4V-55M0 -20L-10 -34M0 -30L12 -40', '#2f5a3c', 3) + P('M-24 -12H24L17 26H-17Z', '#b9663f') + R(-28, -18, 56, 10, '#cd784a', 3), s);
  const vine = (x, y, n, sway) => { let s = '', px = x, py = y, d = `M${x} ${y}`; for (let i = 0; i < n; i++) { const nx = px + jit(x, i) * 14 + sway, ny = py + 24; d += `Q${px + 8} ${py + 12} ${nx} ${ny}`; s += leaf(nx, ny, i % 2 ? 20 : 160, .7, i % 3 ? '#487d55' : '#5f9a69'); px = nx; py = ny; } return L(d, '#2f5a3c', 3) + s; };
  const candle = (x, y, s = 1) => at(x, y, `<circle cy="-42" r="46" fill="url(#glow)" class="flicker"/>` + R(-9, -30, 18, 32, '#f1ddb8', 3) + L('M-6 -30q0 9 4 11', '#fff4da', 3) + `<g class="flicker">${F('M0 -52Q10 -38 0 -32Q-10 -38 0 -52Z', '#ffb347')}${F('M0 -44Q4 -37 0 -34Q-4 -37 0 -44Z', '#fff1a8')}</g>` + E(0, 3, 17, 5, '#a9803f'), s);
  const web = (x, y, sx) => `<g transform="translate(${x} ${y}) scale(${sx} 1)" opacity=".35">${L('M0 0L150 24M0 0L112 84M0 0L48 140M0 0L170 0M0 0V160', '#efe2ea', 1.2)}${L('M50 0Q42 10 49 8Q40 26 37 27Q22 40 16 46Q8 44 0 52M104 0Q90 20 101 15Q84 44 78 58Q50 62 33 96Q16 82 0 104', '#efe2ea', 1.2)}</g>`;
  const polaroid = (x, y, a, fill, inner = '') => `<g transform="translate(${x} ${y}) rotate(${a})">${R(-24, 0, 48, 56, '#f8efdd', 2)}<rect x="-19" y="5" width="38" height="36" fill="${fill}"/>${inner}${R(-5, -8, 10, 16, '#c99a62', 2)}</g>`;
  const motes = () => [...Array(16)].map((_, i) => `<circle class="mote" style="animation-delay:-${(i * 1.3).toFixed(1)}s" cx="${560 + (i * 137) % 520}" cy="${240 + (i * 89) % 460}" r="${1.5 + (i % 3)}" fill="#fff3cf"/>`).join('');

  /* ---------------- THE ROOM ---------------- */
  function room(S, mood) {
    const p = C.room, lvl = S.level, A = (k, inner) => at(p[k].x, p[k].y, inner), d = C.puzzles.boxDate;
    const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUNE', 'JULY', 'AUG', 'SEPT', 'OCT', 'NOV', 'DEC'][d.month - 1];

    // shell: wallpaper, wainscot panelling, side walls, ceiling beam
    let s = `<rect width="1600" height="630" fill="url(#wall)"/><rect width="1600" height="630" fill="url(#damask)"/>`;
    s += `<rect y="470" width="1600" height="155" fill="#3d2030"/>`;
    for (let x = 30; x < 1600; x += 112) s += R(x, 488, 92, 118, '#4c2a39', 4) + R(x + 12, 500, 68, 94, '#43232f', 3);
    s += R(-5, 462, 1610, 16, '#6e4048', 3) + R(-5, 608, 1610, 22, '#57313a', 3);
    s += F('M0 0L38 40V626L0 690Z', '#1a0b16', .55) + F('M1600 0L1580 40V626L1600 690Z', '#1a0b16', .55) + L('M38 40V626M1580 40V626');
    s += R(-5, -5, 1610, 34, '#3a1f1c') + L('M0 10Q400 16 800 9T1600 12M0 20Q500 24 900 19T1600 22', '#23100f', 2);
    [70, 560, 1010, 1500].forEach(x => { s += R(x, 22, 30, 24, '#4a2822', 3); });
    s += L('M1250 29l12 30l-7 16l10 22M300 470l-6 26l9 20', '#2a111c', 2);

    // floor boards in perspective
    s += `<rect y="628" width="1600" height="272" fill="url(#floor)"/>`;
    for (let i = -9; i <= 9; i++) s += L(`M${800 + i * 108} 628L${800 + i * 205} 900`, '#2c1410', 3);
    [[650, 2], [688, 3], [740, 3], [806, 4], [884, 4]].forEach(([y, w], r) => { for (let i = 0; i < 9; i++) { const x = ((i * 389 + r * 157) % 1600); s += L(`M${x} ${y}h${60 + r * 12}`, '#2c1410', w); } });
    for (let i = 0; i < 70; i++) { const x = (i * 263) % 1580, y = 640 + (i * 97) % 250; s += L(`M${x} ${y}q${18 + i % 20} ${jit(i, 3) * 5} ${42 + i % 30} 0`, i % 3 ? '#3a1c14' : '#a86a48', 1.4); }
    // soft shadows under furniture
    s += shadow(155, 684, 165, 26) + shadow(450, 706, 190, 26) + shadow(905, 755, 330, 46) + shadow(1270, 728, 110, 22) + shadow(1458, 708, 160, 28);

    // wall decorations (not clickable)
    let deco = web(0, 28, 1) + web(1600, 28, -1);
    deco += L('M296 118Q440 176 612 122', '#2a1520', 2.5) + polaroid(336, 135, -7, '#e9a27c', dot(0, 26, 9, '#ffe28a')) + polaroid(394, 148, 4, '#7fb0c4', F('M-19 41L-4 20L8 34L19 24V41Z', '#3f6b73')) +
      polaroid(458, 148, -3, '#c7869a', heart(0, 30, .8, '#fff1e0')) + polaroid(522, 141, 6, '#8fb3a0', at(-19, 10, cat('happy'), .27)) + polaroid(576, 130, -5, '#5b4a86', dot(6, 17, 8, '#fff2c4'));
    deco += at(1205, 135, O(0, 0, 46, '#8a5a3a') + O(0, 0, 35, '#f4e8cf') + [...Array(12)].map((_, i) => `<circle cx="${Math.sin(i * .5236) * 29}" cy="${-Math.cos(i * .5236) * 29}" r="2" fill="#5a3522"/>`).join('') + L('M0 0V-22M0 0L16 8') + dot(0, 0, 4, '#8c3b4a'));
    // shelf with keepsakes
    deco += L('M1150 344l8 30M1310 344l-8 30', '#2a1520', 6) + R(1130, 330, 200, 16, '#85503a', 3) + plant(1165, 303, .9) + books(1204, 330, 3, 5) + candle(1290, 328, .9);
    deco += T(1205, 420, 'home is you', 34, '#f0c9a8', 'opacity=".8" transform="rotate(-4 1205 420)"');
    // hanging plant
    deco += L('M575 42L553 96M575 42L597 96', '#c99a62', 2.5) + P('M548 94H602L592 126H558Z', '#b9663f') + vine(556, 100, 5, -2) + vine(594, 100, 7, 2) + leaf(575, 94, -90) + leaf(564, 92, -140) + leaf(588, 92, -40);
    // fairy lights
    deco += L('M0 40Q200 110 400 45T800 45T1200 45T1600 45', '#1e1018', 2.5);
    for (let i = 1; i < 24; i++) { const x = i * 66.6, t = (x % 400) / 400, y = 46 + 130 * t * (1 - t); deco += `<g class="twinkle" style="animation-delay:${i % 5 * .4}s">${dot(x, y + 8, 22, 'url(#glow)')}${oval(x, y + 7, 5, 8, ['#ffd98a', '#ffb3a0', '#ffe9b8'][i % 3])}</g>`; }
    s += still(deco);

    // window with deep frame, panes, city and draped curtains
    let w = R(-6, -8, 312, 352, '#4e2a33', 8) + R(6, 4, 288, 328, '#8a5358', 5) + R(18, 18, 264, 304, 'url(#sky)') + dot(205, 88, 62, 'url(#glow)') + dot(205, 88, 34, '#fff2c4') + dot(192, 79, 30, '#2e3066') + dot(214, 100, 4, '#e8d59a');
    w += [[60, 60], [110, 130], [240, 170], [80, 220], [160, 45], [250, 40], [45, 140], [190, 180]].map(([x, y], i) => `<circle class="twinkle" style="animation-delay:${i * .3}s" cx="${x}" cy="${y}" r="${1.5 + i % 3}" fill="#fff"/>`).join('');
    w += oval(80, 120, 62, 9, '#8a78b0', .35) + oval(215, 195, 70, 8, '#8a78b0', .3);
    w += F('M18 262h30v-30h26v18h14v-48l20-16l20 16v60h18v-40h30v55h16v-70h38v44h18v-26h34v97H18Z', '#1b1a38');
    w += [[30, 250], [60, 270], [98, 215], [112, 232], [98, 250], [150, 240], [200, 210], [214, 232], [200, 254], [262, 250]].map(([x, y]) => `<rect x="${x}" y="${y}" width="7" height="10" fill="#ffd98a"/>`).join('');
    w += L('M150 18V322M18 170H282', '#6d4250', 10) + L('M150 18V322M18 170H282', '#9a6266', 3) + F('M30 30L90 30L30 120Z', '#fff', .09) + F('M164 186L220 186L164 262Z', '#fff', .08);
    w += P('M-32 -12H62Q70 90 34 196Q22 214 30 232Q58 290 46 352H-34Z', '#9c3750') + P('M332 -12H238Q230 90 266 196Q278 214 270 232Q242 290 254 352H334Z', '#9c3750');
    w += L('M-8 0Q4 110 -14 200M22 0Q40 100 12 196M0 240Q-4 300 -16 348M24 250Q30 300 20 348M308 0Q296 110 314 200M278 0Q260 100 288 196M300 240Q304 300 316 348M276 250Q270 300 280 348', '#64202f', 5);
    w += L('M-30 212Q4 226 36 210M330 212Q296 226 264 210', '#f4c766', 8) + R(-48, -28, 396, 18, '#3a2228', 8) + O(-52, -19, 11, '#c99a62') + O(352, -19, 11, '#c99a62');
    w += R(-16, 330, 332, 24, '#a06a66', 4) + candle(62, 328, .75) + plant(238, 312, .62) + books(120, 330, 3, 3);
    s += A('window', hot('zoom:window', w, 'Window'));

    // calendar showing the special date
    let cal = L('M60 -18L12 4M60 -18L108 4', '#2a1520', 2) + dot(60, -18, 4, '#c99a62') + R(4, 4, 120, 120, '#1a0b16', 4, 'opacity=".35"') + R(0, 0, 120, 120, '#f6ead2', 4) + R(0, 0, 120, 30, '#b8485a', 4) + T(60, 23, MON, 24, '#fff');
    cal += [0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4, 5, 6].map(c => r * 7 + c + 1).filter(n => n <= 30).map(n => { const x = 15 + ((n - 1) % 7) * 15, y = 46 + Math.floor((n - 1) / 7) * 17; return n === d.day ? T(x, y + 5, n, 17, '#c8324a', 'font-weight="bold"') + `<ellipse cx="${x}" cy="${y}" rx="11" ry="10" fill="none" stroke="#d9364f" stroke-width="3"/>` + heart(x + 10, y - 9, .34) : dot(x, y, 2.6, '#7b6258'); }).join('')).join('');
    s += A('calendar', hot('zoom:desk', cal, 'Calendar'));
    // corkboard
    s += still(R(498, 228, 104, 134, '#8a5a3a', 6) + R(505, 235, 90, 120, '#c29164', 3) + R(512, 244, 42, 52, '#fff6e6') + L('M518 258h28M518 268h24M518 278h28', '#8a7568', 2) + R(548, 290, 40, 55, '#ffe9a8') + heart(568, 325, .8) + L('M533 250L568 296L520 330', '#c8324a', 1.5) + O(533, 250, 5, '#d9364f') + O(568, 296, 5, '#3f6b73') + O(520, 330, 5, '#e8c170'));

    // bookshelf
    let b = R(-10, -14, 250, 22, '#4a2a22', 4) + R(0, 0, 230, 465, '#74432f', 6) + R(16, 16, 198, 430, '#2c1712', 3) + L('M7 20Q4 200 8 440M223 20q3 200 -1 420', '#4a2418', 2);
    b += books(22, 118, 9, 3, 186) + books(30, 228, 6, 5, 110) + books(70, 338, 6, 7, 140) + books(20, 446, 9, 2, 188);
    b += O(182, 204, 21, '#d9a35b') + O(182, 204, 13, '#f4e8cf') + L('M182 204v-9M182 204l7 4') + R(140, 214, 24, 14, '#2f6068', 2);
    b += O(46, 314, 22, '#5f8f9a') + F('M30 306q14 -8 24 2q-4 12 -14 10q-4 -8 -10 -12Z', '#6da067') + L('M46 292v44', '#e8c170', 2);
    b += [118, 228, 338].map(y => R(8, y, 214, 14, '#95603f', 2) + F(`M16 ${y + 14}H214V${y + 24}H16Z`, '#000', .3)).join('') + R(-6, 452, 242, 20, '#5a342a', 4);
    b += plant(176, -24, 1.1) + candle(52, -14, .9) + vine(214, 2, 6, 3);
    s += A('bookshelf', hot('zoom:bookshelf', b, 'Bookshelf'));

    // desk + coffee corner
    let desk = R(8, 140, 26, 144, '#5e3226', 3) + R(266, 140, 26, 144, '#5e3226', 3) + R(-8, 116, 316, 28, '#a86c46', 5) + L('M6 126q70 -5 140 0t146 -2', '#74432f', 2) + R(160, 144, 118, 82, '#8d5640', 3) + R(170, 154, 98, 28, '#9a6248', 3) + R(170, 188, 98, 28, '#9a6248', 3) + O(219, 168, 6, '#e8c170') + O(219, 202, 6, '#e8c170');
    desk += F('M84 58L22 118H176Z', '#ffe7a0', .22) + E(52, 117, 26, 7, '#3d2a2a') + L('M52 114L38 58L76 30', '#2e1d22', 8) + O(38, 58, 6, '#c99a62') + P('M66 12L112 38L86 66Z', '#e8b85c') + oval(96, 53, 8, 12, '#fff3b0');
    desk += R(96, 108, 66, 10, '#2f6068', 2) + R(100, 98, 60, 10, '#f1e2c4', 2) + L('M112 96l34 -14', '#c8324a', 5) + R(128, 72, 4, 4, '#000') + R(16, 90, 22, 28, '#3f6b73', 3) + L('M21 90l-3 -24M27 90V60M33 90l5 -22', '#d9b06a', 4);
    let cm = R(178, 18, 108, 100, '#a93f38', 14) + R(188, 8, 88, 16, '#c9ced6', 5) + R(196, 68, 72, 48, '#2a1a1e', 5) + O(204, 46, 9, '#f6ead2') + L('M204 46l4 -5', '#8c3b4a', 2) + O(234, 46, 9, '#f6ead2') + dot(262, 46, 5, '#8ee08a') + R(216, 68, 32, 13, '#c9ced6', 3) + R(222, 94, 24, 20, '#f4e3c8', 4) + L('M186 30q-2 40 2 76', '#e0776c', 4) + `<g class="steam">${L('M212 4q12 -12 0 -26M244 2q12 -12 0 -26', '#ffffff77', 4)}</g>`;
    // her cup sleeve keepsake, visible from the room (glows until it has been read)
    desk += (S.f.mem_cup ? '' : '<circle cx="80" cy="98" r="30" fill="url(#glow)" class="twinkle"/>') + P('M68 84H92L88 118H72Z', '#f4e3c8') + P('M69 94H91L89.5 108H70.5Z', '#b98b5b') + R(65, 79, 30, 7, '#8c3b4a', 2);
    s += A('desk', hot('zoom:desk', desk, 'Desk') + hot('zoom:coffee', cm, 'Coffee machine'));

    // wardrobe
    const ajar = lvl >= 2 && !S.f.catTaken;
    let wd = R(-14, -30, 253, 24, '#4a2a22', 6) + P('M10 -30Q112 -82 215 -30Z', '#6b3f30') + heart(112, -40, .9, '#c99a62') + R(0, -8, 225, 548, '#7d4c38', 8) + R(14, 20, 97, 458, '#915c43', 4) + R(114, 20, 97, 458, '#915c43', 4);
    [26, 126].forEach(x => { wd += R(x, 36, 73, 190, '#7d4c38', 34) + R(x + 9, 48, 55, 166, '#8a563f', 26) + R(x, 262, 73, 196, '#7d4c38', 6) + R(x + 10, 274, 53, 172, '#8a563f', 4); });
    wd += L('M40 70q8 60 -2 120M150 290q-6 70 3 140M64 300q6 50 -2 110', '#6a3b2a', 2) + O(97, 248, 8, '#e8c170') + O(128, 248, 8, '#e8c170') + L('M97 256v12M128 256v12', '#c99a62', 3) + R(14, 488, 197, 40, '#693d2e', 4) + O(112, 508, 7, '#e8c170') + R(6, 538, 30, 18, '#4a2a22', 3) + R(188, 538, 30, 18, '#4a2a22', 3);
    if (ajar) wd += P('M112 22L154 40V462L112 476Z', '#10080e') + '<g class="blink" fill="#f6e27a"><ellipse cx="124" cy="420" rx="5" ry="7"/><ellipse cx="141" cy="420" rx="5" ry="7"/></g>';
    s += A('wardrobe', hot('zoom:wardrobe', wd, 'Wardrobe'));

    // crooked frame
    s += A('frame', L(S.f.frameMoved ? 'M70 -16L14 4M70 -16L126 4' : 'M70 -16L22 -6M70 -16L134 16', '#c9bfb0', 2) + hot('zoom:frame', `<g transform="rotate(${S.f.frameMoved ? 0 : 9} 70 60)">` + R(-6, -6, 152, 132, '#a9783c', 6) + R(4, 4, 132, 112, '#e0b465', 4) + R(18, 18, 104, 84, '#cfe3e8', 2) + F('M18 88q30 -24 56 -6t48 -8v28H18Z', '#8fb37a') + heart(70, 68, 1.5) + [[2, 2], [138, 2], [2, 118], [138, 118]].map(([x, y]) => dot(x, y, 5, '#f6d58a')).join('') + '</g>' + O(70, -16, 5, '#b9b9b9'), 'Picture frame'));

    // bed
    let bed = P('M12 250V96Q76 20 148 96V250Z', '#74432f') + P('M28 244V106Q78 52 132 106V244Z', '#8d5640') + heart(80, 112, 1, '#5a342a') + L('M44 120v100M116 120v100M62 130v60M98 130v60', '#5a342a', 3) + R(0, 76, 28, 296, '#5a342a', 8) + O(14, 72, 17, '#8d5640') + R(508, 180, 30, 192, '#5a342a', 8) + O(523, 174, 17, '#8d5640');
    const under = R(34, 290, 476, 62, '#160a12') + L('M60 346l30 -6M430 342l40 6', '#3a2630', 3);
    let top = R(22, 188, 498, 114, '#f1e3cd', 24) + P('M44 196Q46 154 112 160Q184 160 180 200Q182 228 112 224Q40 230 44 196Z', '#fff6e8') + L('M60 196q14 -12 30 -8M150 210q14 -4 20 -14', '#c9b49c', 2) + P('M110 214Q112 184 160 188Q212 188 206 214Q208 236 158 234Q108 236 110 214Z', '#eeb9a6');
    top += P('M20 234Q150 210 270 230T524 236V312Q500 328 476 314Q440 336 396 318Q350 340 300 320Q250 340 196 320Q150 338 110 318Q60 336 20 312Z', '#356a73');
    top += F('M108 224Q150 218 190 224V316Q150 330 108 318Z', '#b8566a', .85) + F('M270 230Q310 236 350 236V318Q310 334 270 320Z', '#d0a055', .85) + F('M430 236Q470 234 508 236V314Q470 328 430 320Z', '#b8566a', .85);
    top += L('M24 270Q270 250 520 270M108 226v92M190 224v96M270 232v90M350 236v84M430 236v84', '#f1e3cd55', 2) + L('M24 244Q150 222 270 242T520 248', '#f6d9b4', 4);
    top += [66, 150, 230, 310, 390, 468].map((x, i) => heart(x, 280 + (i % 2) * 10, .55, '#f0c3ad')).join('');
    s += A('bed', bed + hot('zoom:underbed', under, 'Under the bed') + top);
    if (!S.f.standing) s += A('girl', hot('talk', girlSitting(mood), C.names.her, 'girl'));
    s += A('album', hot('zoom:album', `<g transform="rotate(-8 60 30)">${R(-4, 2, 128, 64, '#5e2432', 6)}${R(0, -2, 120, 62, '#8c3b4a', 6)}${R(8, 5, 50, 46, '#f6ead2', 2)}${R(62, 5, 50, 46, '#f6ead2', 2)}${R(14, 11, 38, 26, '#f2b880', 1)}${S.f.albumDone ? R(68, 11, 38, 26, '#9fd0e0', 1) + heart(87, 30, .6) : T(87, 38, '?', 30, '#b8485a')}</g>`, 'Photo album'));

    // bedside table with lamp
    let ns = R(0, 52, 132, 150, '#8a543d', 8) + R(-10, 40, 152, 20, '#a86c46', 5) + R(12, 72, 108, 52, '#9a6248', 4) + R(12, 134, 108, 52, '#9a6248', 4) + O(66, 98, 8, '#e8c170') + O(66, 160, 8, '#e8c170') + R(8, 200, 16, 28, '#5e3226', 2) + R(108, 200, 16, 28, '#5e3226', 2);
    ns += dot(42, -20, 120, 'url(#glow)') + E(42, 40, 24, 6, '#a9803f') + P('M36 40Q22 20 38 4H48Q62 20 50 40Z', '#c08a3e') + P('M10 6L24 -44H62L76 6Z', '#f6c87e') + L('M14 -2H72M26 -40L20 2M58 -40L66 2', '#d99a52', 2) + L('M58 6v22', '#c99a62', 2) + dot(58, 30, 3, '#e8c170') + (S.taken.mug ? '' : R(86, 14, 24, 27, '#f4e3c8', 6) + L('M110 20q10 2 0 14')) + R(82, 40, 38, 8, '#2f6068', 2);
    s += A('nightstand', hot('zoom:nightstand', ns, 'Bedside table'));

    // rug + cat corner
    let rug = [...Array(30)].map((_, i) => { const a = i * .2094; return L(`M${280 + Math.cos(a) * 288} ${60 + Math.sin(a) * 67}l${Math.cos(a) * 16} ${Math.sin(a) * 9}`, '#e8c9a0', 2.5); }).join('') +
      E(280, 60, 290, 68, '#97364c') + E(280, 60, 252, 57, '#d09a52') + E(280, 60, 206, 45, '#97364c') + E(280, 60, 150, 31, '#2f6068') + E(280, 60, 70, 14, '#d09a52') +
      [...Array(14)].map((_, i) => { const a = i * .4488; return at(280 + Math.cos(a) * 229, 60 + Math.sin(a) * 51, F('M0 -6L7 0L0 6L-7 0Z', '#f1ddb8'), 1); }).join('') + P('M500 20l55-8 -8 34Z', '#6b2638');
    s += A('rug', hot('zoom:rug', rug, 'Floor rug'));
    s += A('catcorner', hot('zoom:catcorner', E(70, 82, 82, 34, '#2f6068') + E(70, 74, 62, 24, '#3f7a82') + E(70, 72, 48, 17, '#efe1cc') + L('M46 70l24 -6M78 80l22 2M40 78l14 6', '#e8862f', 2.5) +
      P('M160 92L170 70H216L228 92Z', '#c9ced6') + E(193, 71, 24, 6, '#5a342a') + [[182, 69], [192, 72], [203, 69]].map(([x, y]) => dot(x, y, 3.5, '#a86c46')).join('') + T(194, 90, C.names.cat, 20, '#8c3b4a') + T(120, 126, `${C.names.cat}'s spot`, 24, '#fff2d8'), 'Cat corner'));
    if (lvl < 2) s += at(p.catcorner.x + 22, p.catcorner.y - 24, hot('pet', itsy('happy'), C.names.cat, 'cat'), .72);
    if (window.ART.flee) s += still(`<g class="flee">${at(p.catcorner.x + 22, p.catcorner.y - 22, cat('alert'), .7)}</g>`);

    // bits of life on the floor
    s += still(shadow(620, 752, 60, 10) + E(600, 742, 30, 12, '#d8668a') + E(636, 752, 30, 12, '#d8668a') + oval(592, 740, 12, 6, '#f7e6d2') + oval(628, 750, 12, 6, '#f7e6d2') +
      shadow(300, 690, 56, 9) + R(268, 668, 70, 14, '#53406f', 2) + R(274, 654, 62, 14, '#b37b32', 2) + R(270, 640, 56, 14, '#3f6e4c', 2) +
      O(470, 770, 21, '#c8566a') + L('M452 764q20 -10 36 4M456 780q14 -22 30 -18M470 750q10 20 0 40M489 776q30 20 60 6t46 14', '#8c3b4a', 2) +
      plant(1558, 800, 2.1) + plant(34, 832, 1.9));

    // Little things he can have thoughts about (invisible tap areas over the decorations)
    const spot = (k, x, y, w, h, label) => hot('think:' + k, `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>`, label);
    s += spot('polaroids', 310, 120, 260, 88, 'Polaroids') + spot('clock', 1158, 88, 94, 94, 'Clock') + spot('shelf', 1130, 265, 200, 80, 'Little shelf') + spot('sign', 1105, 390, 200, 46, 'Handwriting on the wall') +
      spot('cork', 498, 228, 104, 134, 'Pinboard') + spot('slippers', 568, 728, 98, 40, 'Slippers') + spot('yarn', 446, 746, 50, 50, 'Yarn ball') + spot('plants', 0, 720, 95, 150, 'Plant') + spot('plants', 1510, 700, 90, 160, 'Plant');

    // For the finale she gets off the bed and comes over, and he is there too
    if (S.f.standing && !S.f.noPeople) s += at(660, 330, hot('talk', `<g class="${window.ART.arrive ? 'arrive-girl' : ''}">${girlStanding(mood)}</g>`, C.names.her, 'girl'), 1.2) + still(at(875, 318, `<g class="${window.ART.arrive ? 'arrive-boy' : ''}">${boyStanding(S.f.ended ? 'love' : 'happy')}</g>`, 1.2));

    if (lvl >= 2 && !S.f.catTaken) {
      const paws = [[475, 800], [560, 842], [660, 820], [760, 850], [860, 815], [965, 835], [1065, 800], [1170, 815], [1270, 775], [1360, 745], [1420, 715]];
      s += paws.map(([x, y], i) => `<g pointer-events="none" opacity=".85" transform="translate(${x} ${y + (i % 2) * 14}) rotate(75) scale(.85)" fill="#ffe4bd" stroke="#1e1018" stroke-width="1.5"><ellipse cy="6" rx="11" ry="9"/><circle cx="-12" cy="-6" r="5"/><circle cx="-4" cy="-12" r="5"/><circle cx="7" cy="-11" r="5"/><circle cx="14" cy="-3" r="5"/></g>`).join('');
    }
    if (S.f.catDone) s += at(p.girl.x + 205, p.girl.y + 150, hot('pet', itsy('happy'), C.names.cat, 'cat'), .9);

    // light and atmosphere
    s += still(F('M645 100L905 100L1120 900L380 900Z', 'url(#beam)') + '<rect width="1600" height="900" fill="url(#night)"/>' +
      `<g style="mix-blend-mode:screen">${dot(1247, 480, 260, 'url(#warm)')}${dot(380, 470, 210, 'url(#warm)')}</g>` + motes() + '<rect width="1600" height="900" fill="url(#vignette)"/>');
    return s;
  }

  window.ART = { kissScene, itsy, R, P, L, O, E, T, F, dot, oval, at, hot, heart, symbols, head, boyHead, girlSitting, girlStanding, boyStanding, cat, photoArt, quarter, icon, room, books, plant, candle, web, vine, polaroid, shadow, still, motes };
})();
