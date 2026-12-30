/* Close-up views. Each returns SVG for a 1600 x 900 canvas and is redrawn after every action.
   data-act = what a click does, data-drop = where an inventory item can be used. */
(function () {
  const C = window.CONFIG, { R, P, L, O, E, T, F, dot, oval, at, hot, heart, symbols, cat, photoArt, icon, plant, candle, web, vine, polaroid, shadow, still, books: spines, itsy } = window.ART;
  // Shared close-up backdrop: papered wall, panelling, wooden boards and warm light
  const bg = (a, b) => {
    let s = `<rect width="1600" height="900" fill="${a}"/><rect width="1600" height="700" fill="url(#damask)"/><rect y="560" width="1600" height="140" fill="#000" opacity=".22"/>`;
    for (let x = 24; x < 1600; x += 160) s += R(x, 578, 136, 104, b, 5) + R(x + 16, 592, 104, 76, a, 4);
    s += R(-5, 548, 1610, 18, '#6e4048', 3) + `<rect y="700" width="1600" height="200" fill="${b}"/>`;
    [740, 792, 852].forEach((y, r) => { s += L(`M0 ${y}H1600`, '#1e1018', 3); for (let i = 0; i < 5; i++) s += L(`M${(i * 347 + r * 131) % 1600} ${y}v${48 + r * 6}`, '#1e1018', 3); });
    for (let i = 0; i < 40; i++) s += L(`M${(i * 263) % 1560} ${712 + (i * 71) % 180}q30 ${(i % 3) * 3 - 3} 70 0`, '#00000055', 2);
    return s + L('M0 700H1600', '#1e1018', 6) + dot(420, 230, 520, 'url(#warm)') + still(web(0, 0, 1.4) + web(1600, 0, -1.4));
  };
  const vignette = '<g pointer-events="none"><rect width="1600" height="900" fill="url(#night)" opacity=".6"/><rect width="1600" height="900" fill="url(#vignette)"/></g>';
  const string = () => L('M20 60Q200 150 400 70', '#1e1018', 3) + polaroid(100, 100, -6, '#e9a27c', heart(0, 30, .8, '#fff1e0')) + polaroid(200, 112, 4, '#7fb0c4') + polaroid(300, 98, -3, '#8fb3a0');
  const itemAt = (id, x, y, size = 120) => hot('take:' + id, `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="${size * .62}" fill="url(#glow)"/><g transform="translate(${x} ${y}) scale(${size / 100})">${icon(id).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`, C.items[id].name.replace('{cat}', C.names.cat));
  const free = (S, id) => !S.taken[id];
  const note = (x, y, w, lines, fill = '#fff1bf', size = 30) => R(x, y, w, lines.length * (size + 8) + 34, fill, 4) + lines.map((t, i) => T(x + w / 2, y + 40 + i * (size + 8), t, size)).join('');

  // A memory keepsake: always in its place, readable any time, with a soft glow until it has been read
  const keepsake = (S, id, x, y, art) => hot('memory:' + id, `<g transform="translate(${x} ${y})">${S.f['mem_' + id] ? '' : '<circle r="105" fill="url(#glow)" class="twinkle"/>'}${art}</g>`, 'Keepsake');

  const V = {};

  V.nightstand = (S) => {
    let s = bg('#6b3b4c', '#4a2a30') + still(string() + plant(1420, 790, 2.6) + candle(180, 700, 2.2) + shadow(800, 840, 520, 40)) + R(330, 370, 940, 40, '#9a6242', 8) + R(370, 410, 860, 420, '#85503a', 10);
    s += '<circle cx="520" cy="190" r="260" fill="url(#glow)"/>' + R(505, 250, 30, 120, '#c08a3e') + P('M420 260L470 110H570L620 260Z', '#f4c27a');
    s += hot('think:lamp', '<rect x="420" y="105" width="200" height="260" fill="transparent"/>', 'Lamp');
    s += hot('journal', R(930, 325, 210, 46, '#5b4a7d', 6) + R(940, 317, 190, 12, '#f6ead2') + T(1035, 357, 'her journal', 30, '#fff'), 'Journal');
    if (free(S, 'mug')) s += itemAt('mug', 670, 262);
    if (free(S, 'water')) s += itemAt('water', 810, 258);
    if (!S.f.drawerOpen) s += hot('drawer', R(450, 450, 700, 170, '#9a6242', 10) + O(800, 535, 22, '#e8c170'), 'Drawer');
    else {
      s += R(450, 450, 700, 190, '#2e1a1a', 8) + P('M420 640H1180L1150 720H450Z', '#9a6242') + O(800, 682, 18, '#e8c170');
      s += hot('note', `<g transform="rotate(-5 570 540)">${R(495, 480, 160, 120, '#fff1bf', 4)}${T(575, 530, 'Us, in', 30)}${T(575, 565, 'order...', 30)}</g>`, 'Folded note');
      if (free(S, 'piece1') && !S.f.albumDone) s += itemAt('piece1', 710, 480);
      if (free(S, 'torch')) s += itemAt('torch', 920, 475, 140);
    }
    return s;
  };

  V.bookshelf = (S) => {
    let s = bg('#5a3340', '#3a2228') + still(vine(230, 0, 14, 1) + plant(150, 780, 2.6) + candle(1450, 700, 2.2)) + R(280, 30, 1040, 850, '#6b3f30', 10) + R(315, 62, 970, 790, '#3f241f');
    [260, 550].forEach(y => s += R(300, y, 1000, 28, '#85503a'));
    const colors = { cup: '#a95d3c', heart: '#8c3b4a', moon: '#3f5f8a', cat: '#4f7d58' };
    ['moon', 'cup', 'cat', 'heart'].forEach((k, i) => {
      const n = S.books.indexOf(k), pulled = S.f.booksDone || n >= 0;
      const x = 430 + i * 115, y = pulled ? 305 : 280;
      s += hot('book:' + k, R(x, y, 90, pulled ? 245 : 270, colors[k], 8) + L(`M${x + 12} ${y + 30}h66M${x + 12} ${y + 205}h66`, '#e8c170', 5) + at(x + 45, y + 105, symbols[k], 1.4) + (pulled ? `<rect x="${x}" y="${y}" width="90" height="245" rx="8" fill="#ffd98a" opacity=".25"/>` : ''), k + ' book');
    });
    if (!S.f.booksDone) s += R(960, 350, 250, 200, '#54322a', 8) + R(980, 370, 210, 160, '#4a2a22', 6) + T(1085, 465, '· · · ·', 60, '#e8c170');
    else {
      s += R(960, 350, 250, 200, '#160d14', 8) + P('M960 350L920 375V575L960 550Z', '#54322a');
      if (free(S, 'piece2') && !S.f.albumDone) s += itemAt('piece2', 1025, 390);
    }
    s += P('M380 260L400 130H450L470 260Z', '#c9ced6') + L('M425 130q-40 -40 -15 -60M425 130q10 -55 45 -65', '#b9986a', 5) + O(410, 70, 13, '#d8a0b0') + O(470, 65, 13, '#d8a0b0');
    s += R(600, 180, 200, 80, '#3f7078', 6) + R(620, 120, 160, 60, '#c08a3e', 6) + O(1150, 190, 68, '#d9a35b') + O(1150, 190, 45, '#f6ead2') + L('M1150 190v-30M1150 190l22 12');
    if (free(S, 'ribbon')) s += itemAt('ribbon', 860, 125, 130);
    // the story so far, written out as each book is pulled
    const lines = S.f.booksDone ? C.puzzles.bookOrder : S.books;
    s += R(390, 592, 820, 250, '#fbf1da', 8) + T(800, 632, 'Our story', 34, '#8c3b4a');
    [0, 1, 2, 3].forEach(i => s += T(800, 680 + i * 46, `${i + 1}.  ${lines[i] ? C.memories[lines[i]].text : '. . . . . . . . . . . . . . .'}`, 38, lines[i] ? '#23141b' : '#a08f80'));
    return s;
  };
  function books(x, y, n) { let s = ''; for (let i = 0; i < n; i++) s += R(x + i * 52, y - 190 + (i % 3) * 20, 48, 190 - (i % 3) * 20, ['#5b4a7d', '#3f6b73', '#c08a3e'][i % 3], 4); return s; }

  V.desk = (S) => {
    const d = C.puzzles.boxDate, months = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
    let s = bg('#6b3b4c', '#9a6242') + still(plant(70, 700, 1.8) + candle(1520, 700, 1.8) + shadow(440, 775, 250, 22));
    let cal = R(130, 90, 450, 450, '#f6ead2', 10) + R(130, 90, 450, 80, '#b8485a', 10) + T(355, 143, months[d.month - 1], 46, '#fff');
    for (let n = 1; n <= new Date(2026, d.month, 0).getDate(); n++) { const x = 175 + ((n - 1) % 7) * 60, y = 225 + Math.floor((n - 1) / 7) * 62; cal += T(x, y, n, 28); if (n === d.day) cal += heart(x + 22, y - 26, .7) + `<ellipse cx="${x}" cy="${y - 9}" rx="30" ry="25" fill="none" stroke="#d9364f" stroke-width="5"/>`; }
    cal += T(355, 515, C.puzzles.boxDateLabel + ' ♥', 34, '#b8485a');
    s += hot('calendar', cal, 'Calendar');
    const c = C.puzzles.coffee, milk = { oat: 'OAT MILK', dairy: 'MILK', none: 'BLACK' }[c.milk];
    s += R(650, 80, 330, 440, '#b8875a', 10) + O(815, 105, 12, '#d9364f') +
      hot('receipt', R(705, 115, 220, 330, '#fffaf0') + T(815, 165, 'STARBUCKS', 36) + L('M730 190h170', '#999') + T(815, 240, '1 x "her usual"', 30) + T(815, 295, milk, 40, '#3f7078') + T(815, 340, 'extra love: 0.00', 24) + T(815, 410, '"he ordered for me!"', 26, '#b8485a'), 'Café receipt');
    s += hot('zoom:coffee', R(1090, 270, 300, 360, '#b9473f', 34) + R(1140, 420, 200, 180, '#3d2a2a', 12) + O(1160, 340, 26, '#f6ead2') + O(1240, 340, 26, '#f6ead2') + R(1205, 420, 70, 40, '#c9ced6') + T(1240, 680, 'coffee corner →', 40, '#fff2d8'), 'Coffee machine');
    if (free(S, 'treats')) s += itemAt('treats', 870, 620, 160);
    s += keepsake(S, 'cup', 735, 690, P('M-48 -55H48L36 60H-36Z', '#f4e3c8') + P('M-44 -22H44L39 30H-39Z', '#b98b5b') + R(-52, -68, 104, 16, '#8c3b4a', 4) + T(0, 14, 'Powai', 30));
    s += R(230, 640, 420, 130, '#e9d9bd', 8) + T(440, 700, 'to do: forgive him (maybe)', 34) + L('M300 735h280', '#a99', 3);
    return s;
  };

  V.coffee = (S) => {
    const f = S.f;
    let s = bg('#5a3340', '#85503a') + still(plant(130, 800, 2.2) + R(850, 120, 650, 500, '#3b1f2a', 18) + shadow(560, 724, 330, 30) + [0, 1, 2].map(i => { const y = 190 + i * 125, c = ['#e9d3a4', '#d8668a', '#3f7a82'][i]; return R(145, y, 100, 92, c, 18) + R(157, y - 18, 76, 22, '#a9783c', 6) + R(160, y + 28, 70, 36, '#fff6e6', 4) + T(195, y + 54, ['sugar', 'love', 'tea'][i], 26); }).join('') + R(110, 290, 180, 16, '#85503a', 3) + R(110, 416, 180, 16, '#85503a', 3) + R(110, 541, 180, 16, '#85503a', 3));
    s += R(300, 80, 520, 640, '#b9473f', 46) + R(370, 290, 380, 430, '#3d2a2a', 16) + T(560, 150, 'LITTLE BREW', 46, '#fff2d8');
    const lamp = (x, on, label) => O(x, 195, 14, on ? '#8ee08a' : '#5a2a2a') + T(x, 240, label, 26, '#fff2d8');
    s += lamp(420, f.mHandle, 'handle') + lamp(515, f.mBeans, 'beans') + lamp(610, f.mWater, 'water') + lamp(705, f.mMug, 'mug');
    s += R(490, 290, 140, 55, '#c9ced6', 10);
    s += hot('mslot', '<rect x="370" y="290" width="380" height="430" rx="16" fill="transparent"/>' +
      (f.mHandle ? R(500, 343, 120, 36, '#c9ced6', 10) + R(615, 352, 140, 22, '#1d1016', 10) : `<rect x="495" y="345" width="130" height="50" fill="none" stroke="#ffd98a" stroke-width="4" stroke-dasharray="12 9" rx="8"/>`) +
      (f.mMug || f.brewed ? at(490, 530, icon('mug').replace(/^<svg[^>]*>|<\/svg>$/g, ''), 1.8) : `<rect x="485" y="560" width="150" height="140" fill="none" stroke="#fff2d855" stroke-width="4" stroke-dasharray="12 9" rx="12"/>`) +
      (f.brewed ? L('M540 540q20-25 0-50M590 540q20-25 0-50', '#fff', 6) : ''), 'Coffee machine', 'machine');
    s += hot('brew', O(755, 370, 42, '#e8c170') + T(755, 381, 'BREW', 28), 'Brew button');
    if (!f.mHandle) s += hot('mnote', `<g transform="rotate(5 250 420)">${note(120, 350, 260, ['Handle: washed,', 'drying where', 'the sun comes in'])}</g>`, 'Sticky note');
    if (!f.mBeans) s += hot('bnote', `<g transform="rotate(-4 250 600)">${note(110, 560, 270, ['Good beans live', 'in the coat with', `${['', '', 'two', 'three', 'four'][C.puzzles.coatButtons]} buttons. Shh.`])}</g>`, 'Sticky note');
    // extras
    s += T(1180, 110, 'finishing touches', 46, '#fff2d8');
    const pick = (act, on, x, y, w, h, label, fill) => hot(act, R(x, y, w, h, fill, 14) + T(x + w / 2, y + h / 2 + 10, label, 30) + (on ? `<rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="18" fill="none" stroke="#ffd98a" stroke-width="8"/>` : ''), label);
    s += pick('milk:dairy', f.cMilk === 'dairy', 890, 150, 180, 130, 'cow milk', '#e8f0ff') + pick('milk:oat', f.cMilk === 'oat', 1100, 150, 180, 130, 'oat milk', '#e9d3a4') + pick('milk:none', f.cMilk === 'none', 1310, 150, 180, 130, 'no milk', '#c9ced6');
    s += T(930, 385, 'sugar', 36, '#fff2d8') + [0, 1, 2, 3].map(n => pick('sugar:' + n, f.cSugar === n, 1000 + n * 128, 335, 100, 90, String(n), '#fff6e6')).join('');
    s += pick('top:cinnamon', f.cTop === 'cinnamon', 890, 480, 140, 120, 'cinnamon', '#d99a62') + pick('top:cocoa', f.cTop === 'cocoa', 1050, 480, 140, 120, 'cocoa', '#b07a5e') + pick('top:cream', f.cTop === 'cream', 1210, 480, 140, 120, 'cream', '#fffaf0') + pick('top:none', f.cTop === 'none', 1370, 480, 140, 120, 'plain', '#c9ced6');
    s += hot('pour', R(990, 650, 420, 100, f.brewed ? '#8ee08a' : '#776', 50) + T(1200, 714, 'take the cup', 44), 'Take the cup');
    return s;
  };

  V.wardrobe = (S) => {
    let s = bg('#4a2c38', '#3a2228') + still(plant(150, 790, 2.6) + candle(1450, 720, 2.2) + vine(1340, 0, 12, -1)) + R(330, 30, 940, 850, '#7a4a38', 12);
    if (!S.f.wardrobeOpen) return s + hot('wopen', '<rect x="365" y="65" width="870" height="770" fill="transparent"/>' + R(365, 65, 430, 770, '#8d5942', 8) + R(805, 65, 430, 770, '#8d5942', 8) + O(765, 450, 18, '#e8c170') + O(835, 450, 18, '#e8c170') +
      R(420, 130, 320, 640, 'none', 8) + R(860, 130, 320, 640, 'none', 8), 'Wardrobe doors');
    s += R(365, 65, 870, 770, '#2b1820') + R(365, 225, 870, 24, '#85503a') + L('M390 285H1210', '#c9ced6', 10);
    s += hot('tin', R(690, 110, 220, 115, S.f.boxOpen ? '#56737a' : '#5f8f9a', 12) + (S.f.boxOpen ? R(690, 80, 220, 36, '#6fa3ad', 10) : R(755, 145, 90, 46, '#e8c170', 6) + T(800, 178, '????', 28)), 'Little tin box');
    if (S.f.boxOpen && free(S, 'piece3') && !S.f.albumDone) s += itemAt('piece3', 955, 108, 110);
    const coat = (x, col, n) => hot('coat:' + n, L(`M${x + 90} 285v30`, '#c9ced6', 6) + P(`M${x + 50} 315H${x + 130}L${x + 185} 420L${x + 150} 440L${x + 145} 400L${x + 160} 650H${x + 20}L${x + 35} 400L${x + 30} 440L${x - 5} 420Z`, col) + L(`M${x + 90} 325V645`) +
      [...Array(n)].map((_, i) => O(x + 108, 395 + i * 58, 13, '#f6ead2')).join(''), 'Coat with buttons');
    s += coat(420, '#8c3b4a', 2) + coat(710, '#c08a3e', 4) + coat(1000, '#3f6b73', 3);
    s += hot('dark', R(385, 670, 830, 150, '#0c070b', 8) + (S.level === 2 && !S.f.catTaken && !S.f.lit ? '<g class="blink" fill="#f6e27a"><ellipse cx="760" cy="745" rx="11" ry="14"/><ellipse cx="820" cy="745" rx="11" ry="14"/></g>' : ''), 'Dark space at the bottom', 'dark');
    if (S.f.lit && !S.f.catTaken) {
      s += '<path d="M400 690L1000 670V820Z" fill="#ffe98a" opacity=".3" pointer-events="none"/><g pointer-events="none">' + E(790, 790, 190, 42, '#c9567a') + '</g>';
      const x = S.f.catOut ? 960 : 720, y = S.f.catOut ? 690 : 660;
      s += hot('cat', at(x, y, itsy(S.f.catOut ? 'look' : 'alert'), 1.3), C.names.cat, 'cat');
      s += hot('tail', `<circle cx="${x + 190}" cy="${y + 85}" r="38" fill="transparent"/>`, 'Tail');
    }
    return s;
  };

  V.window = (S) => {
    let s = bg('#6b3b4c', '#4a2a30') + still(string() + vine(1420, 0, 13, -2) + candle(200, 700, 2.4)) + R(380, 40, 840, 690, '#6d4250', 14) + R(420, 80, 760, 620, 'url(#sky)') +
      '<circle cx="980" cy="230" r="85" fill="#fff2c4"/><circle cx="950" cy="208" r="76" fill="#2c2f63"/>' +
      [[500, 160], [640, 260], [760, 130], [1100, 420], [560, 400], [870, 330]].map(([x, y]) => `<circle class="twinkle" cx="${x}" cy="${y}" r="5" fill="#fff"/>`).join('') +
      L('M800 80V700M420 390H1180', '#6d4250', 20) + R(360, 700, 880, 55, '#8a5560', 8);
    s += still(F('M420 700L1180 700L1360 900L240 900Z', 'url(#beam)')) + P('M330 20H520Q560 350 470 730H330Z', '#a8455a') + L('M370 40q30 300 -10 670M430 40q40 280 0 660', '#64202f', 8);
    if (free(S, 'handle') && S.f.curtain) s += itemAt('handle', 1090, 590, 150);
    s += S.f.curtain ? P('M1270 20H1210Q1255 350 1230 730H1270Z', '#a8455a') : hot('curtain', P('M1270 20H1010Q960 400 1050 745H1270Z', '#a8455a') + L('M1100 60q-30 300 20 650M1190 60q-20 300 20 650', '#7a2f42', 8), 'Curtain');
    s += hot('think:sillcandle', '<rect x="160" y="560" width="90" height="160" fill="transparent"/>', 'Candle');
    s += P('M560 700L545 610H655L640 700Z', '#c96f4a') + P('M600 610Q520 560 550 500Q610 530 600 610Q610 480 680 500Q670 580 600 610Z', '#5f8f62');
    s += hot('think:sillplant', '<rect x="530" y="480" width="170" height="220" fill="transparent"/>', 'Plant');
    s += keepsake(S, 'moon', 950, 652, R(-42, -52, 84, 100, '#3f4a80', 6) + at(0, -6, symbols.moon, 1.6));
    if (free(S, 'feather')) s += itemAt('feather', 735, 590, 130);
    return s;
  };

  V.frame = (S) => {
    let s = bg('#7a4556', '#5a342a') + still(string() + plant(1400, 790, 2.6) + candle(230, 700, 2.4)) + O(800, 90, 14, '#999');
    if (S.f.frameMoved) {
      s += R(600, 230, 400, 320, '#6b3b4c', 8) + T(800, 300, 'nice try, detective', 40, '#e9b0a0');
      if (free(S, 'piece4') && !S.f.albumDone) s += itemAt('piece4', 730, 350, 150);
    }
    const t = S.f.frameMoved ? 'translate(520 80) rotate(14 300 250)' : 'translate(0 0) rotate(8 800 420)';
    s += `<g transform="${t}">` + hot('frame', R(550, 170, 500, 450, '#d9a35b', 14) + R(595, 215, 410, 360, '#cfe3e8') + heart(800, 430, 6) + T(800, 545, 'home', 60), 'Picture frame') + '</g>';
    return s;
  };

  V.album = (S) => {
    let s = bg('#3f5f66', '#2e474d') + still(candle(90, 790, 2.4) + plant(1520, 820, 2)) + R(180, 90, 1240, 720, '#8c3b4a', 24) + R(220, 120, 580, 660, '#f6ead2', 8) + R(800, 120, 580, 660, '#f6ead2', 8) + L('M800 120v660', '#b9986a', 6);
    s += `<g transform="rotate(-4 500 320)">${R(330, 210, 340, 240, '#fff')}<svg x="345" y="225" width="310" height="180" viewBox="0 0 310 180"><rect width="310" height="180" fill="#f2b880"/><circle cx="155" cy="120" r="55" fill="#ffe28a"/><rect y="120" width="310" height="60" fill="#5d8ca8"/></svg>${T(500, 435, 'our first trip', 30)}</g>`;
    s += `<g transform="rotate(3 500 610)">${R(350, 510, 300, 210, '#fff')}${at(440, 530, cat('look'), .9)}${T(500, 705, C.names.cat + ', unimpressed', 30)}</g>`;
    const frame = S.f.albumDone
      ? `<rect x="870" y="270" width="440" height="340" fill="#fff" stroke="#2a1a22" stroke-width="3"/><svg x="890" y="290" width="400" height="300" viewBox="0 0 400 300">${photoArt()}</svg>${heart(1310, 270, 2)}`
      : `<rect x="890" y="290" width="400" height="300" fill="#e5d3b0" stroke="#8c6a50" stroke-width="5" stroke-dasharray="18 12"/>${T(1090, 455, '?', 110, '#b8485a')}`;
    s += hot('slot', frame + T(1090, 665, '21st JUNE · OUR FIRST DATE', 42, '#8c3b4a'), 'Empty page', 'slot');
    s += keepsake(S, 'heart', 1090, 195, `<g transform="rotate(-6)">${R(-70, -42, 140, 86, '#f7c9cf', 8)}${heart(0, 10, 1.8)}</g>`);
    return s;
  };

  V.underbed = (S) => {
    let s = bg('#160d14', '#2e1a1a') + R(0, 0, 1600, 180, '#efe1cc') + P('M0 150H1600V240Q800 290 0 240Z', '#3f7078') + R(100, 180, 60, 600, '#5a342a') + R(1440, 180, 60, 600, '#5a342a');
    s += still(web(160, 240, 2) + web(1440, 240, -2) + dot(800, 250, 620, 'url(#warm)'));
    for (let i = 0; i < 26; i++) s += L(`M${160 + (i * 211) % 1260} ${420 + (i * 83) % 420}q20 -4 46 0`, '#5a3a3a', 3);
    s += hot('sock', P('M930 610h70v80q0 40-40 40h-80q-25-35 5-55l45-10Z', '#d8668a') + L('M935 640h60M935 665h60', '#fff', 8), 'Something');
    s += hot('dust', E(480, 720, 70, 35, '#776a70') + O(460, 710, 7, '#fff') + O(500, 710, 7, '#fff'), 'Dust bunny');
    s += R(620, 640, 190, 70, '#8c3b4a', 6) + R(640, 600, 160, 45, '#3f6b73', 6);
    return s;
  };

  V.rug = (S) => {
    let s = bg('#6b3f30', '#6b3f30');
    for (let i = 1; i < 9; i++) s += L(`M0 ${i * 105}H1600`, '#3a1f18', 4);
    s += E(760, 450, 640, 330, '#a8455a') + E(760, 450, 500, 250, '#d9a35b') + E(760, 450, 330, 160, '#3f7078') + heart(760, 500, 5);
    s += S.f.rugLifted ? P('M1180 640L1420 610L1330 760Z', '#4a2a30') + note(1180, 640, 260, ['swept under,', 'as promised'], '#fff1bf', 26) + P('M1180 640L1420 610L1260 500Z', '#7a2f42') : hot('rug', P('M1180 640L1420 610L1330 760Z', '#7a2f42'), 'Turned-up corner');
    return s;
  };

  V.catcorner = (S) => {
    let s = bg('#6b3b4c', '#6b3f30') + still(string() + plant(1460, 790, 2.4) + shadow(520, 700, 360, 80)) + E(520, 650, 320, 130, '#3f7078') + E(520, 620, 230, 80, '#efe1cc') + L('M420 610l90-20M560 640l80 10M470 650l60 20', '#e8862f', 6);
    s += hot('bowl', P('M960 720L1000 570H1280L1320 720Z', '#c9ced6') + E(1140, 570, 140, 34, '#5a342a') + T(1140, 670, C.names.cat, 50), 'Food bowl');
    s += R(130, 180, 90, 500, '#d9b98a', 10) + [...Array(16)].map((_, i) => L(`M132 ${210 + i * 29}l86 12`, '#a9845a', 6)).join('') + E(175, 180, 100, 30, '#3f7078');
    if (S.f.catDone) s += hot('pet', at(430, 430, itsy('happy'), 1.5), C.names.cat, 'cat');
    else if (S.level < 2) s += hot('pet', at(430, 430, itsy('happy'), 1.5), C.names.cat, 'cat');
    s += keepsake(S, 'cat', 800, 270, R(-90, -105, 180, 220, '#f8efdd', 4) + R(-74, -90, 148, 148, '#8fb3a0', 2) + at(-56, -68, cat('happy'), .8) + T(0, 95, 'Versova', 36));
    return s;
  };

  Object.keys(V).forEach(k => { const f = V[k]; V[k] = (S) => f(S) + vignette; });
  window.VIEWS = V;
})();
