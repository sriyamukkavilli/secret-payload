/* Game engine: login, saving, inventory, puzzles, dialogue, ending. */
(function () {
  const C = window.CONFIG, A = window.ART, V = window.VIEWS;
  const $ = (id) => document.getElementById(id);
  const fill = (t) => String(t).replace(/\{cat\}/g, C.names.cat);

  /* ---------- state & saving ---------- */
  const fresh = () => ({ level: 0, f: {}, taken: {}, inv: [], books: [], mistakes: 0, started: false });
  let S = fresh(), view = null, selected = null, queue = [], after = null, tempMood = null, lineMood = null, moodTimer, lineTimer, catTimer;
  function load() { try { const d = JSON.parse(localStorage.getItem(C.saveKey)); if (d && d.f) S = Object.assign(fresh(), d); } catch (e) {} }
  function save() { try { localStorage.setItem(C.saveKey, JSON.stringify(S)); } catch (e) {} }

  /* ---------- sound (synthesised, no files) ---------- */
  let ctx, sound = false, musicTimer;
  function tone(freq, when = 0, dur = .18, vol = .08, type = 'sine') {
    if (!sound || !ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + when;
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  }
  const sfx = {
    click: () => tone(330, 0, .08), take: () => { tone(523); tone(784, .08); }, no: () => { tone(200, 0, .2, .08, 'triangle'); tone(160, .12, .25, .08, 'triangle'); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .35)), meow: () => { tone(700, 0, .15, .06, 'triangle'); tone(520, .13, .3, .06, 'triangle'); }
  };
  function toggleSound() {
    sound = !sound; $('soundBtn').textContent = sound ? '🔊' : '🔇';
    if (sound) { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
      const notes = [262, 330, 392, 494, 440, 392, 330, 294]; let i = 0;
      musicTimer = setInterval(() => tone(notes[i++ % notes.length], 0, 1.6, .025), 900);
    } else clearInterval(musicTimer);
  }

  /* ---------- mood & dialogue ---------- */
  const mood = () => lineMood || tempMood || (S.f.ended ? 'veryhappy' : S.f.catDone ? 'veryhappy' : S.level >= 2 ? 'happy' : S.level === 1 ? 'warmer' : S.taken.piece1 || S.taken.piece2 || S.taken.piece3 || S.taken.piece4 ? 'curious' : S.f.albumSeen ? 'unimpressed' : 'annoyed');
  function react(m, ms = 3500) { tempMood = m; clearTimeout(moodTimer); render(); moodTimer = setTimeout(() => { tempMood = null; render(); }, ms); }
  // say([[who, text], ...], then)
  function say(lines, then) {
    if (after) { const f = after; after = null; f(); }
    queue = lines.slice(); after = then || null; next();
  }
  const think = (t) => say([['you', t]]);
  const her = (t) => say([['her', t]]);
  function next() {
    const box = $('dialogue'), line = queue.shift();
    clearTimeout(lineTimer);
    if (!line) { box.classList.add('hidden'); if (lineMood) { lineMood = null; render(); } const f = after; after = null; if (f) f(); return; }
    const [who, text, m, fx] = line;
    $('herActs').classList.add('hidden');
    if ((m || null) !== lineMood) { lineMood = m || null; render(); }
    $('speaker').textContent = who === 'hint' ? 'Hint Panel' : fill(who === 'cat' ? C.names.cat : C.names[who]);
    $('line').textContent = fill(text);
    box.className = 'who-' + who;
    lineTimer = setTimeout(next, 3000 + fill(text).length * 65); // fades on its own; tapping it skips ahead
    if (fx) showFx(fx);
    $('portrait').innerHTML = who === 'her' ? `<svg viewBox="-92 -100 184 184">${A.head(mood())}</svg>` : who === 'cat' ? `<svg viewBox="0 0 160 130">${A.cat('look')}</svg>` : who === 'hint' ? '<span>💡</span>' : `<svg viewBox="-86 -112 172 192">${A.boyHead(S.f.ended ? 'love' : 'curious')}</svg>`;
  }

  /* ---------- rendering ---------- */
  function render() {
    const svg = $('scene');
    // the inner <svg> trims anything drawn past the edge of the picture
    svg.innerHTML = `<svg width="1600" height="900" viewBox="0 0 1600 900" overflow="hidden">${view ? V[view](S) : A.room(S, mood())}</svg>`;
    $('backBtn').classList.toggle('hidden', !view);
    if (view) $('herActs').classList.add('hidden'); else drawFx();
    $('game').classList.toggle('zoomed', !!view);
    renderInv(); renderObjectives();
  }
  function renderInv() {
    const el = $('inventory'); el.innerHTML = '';
    for (let i = 0; i < Math.max(8, S.inv.length); i++) {
      const id = S.inv[i], b = document.createElement('button');
      b.className = 'slot' + (id && id === selected ? ' selected' : '');
      if (id) { b.dataset.item = id; b.innerHTML = A.icon(id); b.title = fill(C.items[id].name); b.setAttribute('aria-label', b.title); b.addEventListener('pointerdown', startDrag); b.addEventListener('keydown', e => { if (e.key === 'Enter') tapItem(id); }); }
      else b.disabled = true;
      el.appendChild(b);
    }
    $('selBar').classList.toggle('hidden', !selected);
    if (selected) $('selName').textContent = fill(C.items[selected].name);
  }
  function renderObjectives() {
    const done = [S.f.albumDone, S.f.coffeeDone, S.f.catDone, S.f.ended];
    $('objList').innerHTML = C.objectives.map((o, i) => i > S.level ? '<li class="locked">???</li>' : `<li class="${done[i] ? 'done' : ''}">${fill(o)}</li>`).join('');
  }
  function zoom(name, el) {
    const wrap = $('sceneWrap'); sfx.click();
    if (el && !view) { const r = el.getBoundingClientRect(), w = wrap.getBoundingClientRect(); wrap.style.transformOrigin = `${r.left + r.width / 2 - w.left}px ${r.top + r.height / 2 - w.top}px`; }
    wrap.classList.add('zooming');
    setTimeout(() => { view = name; wrap.classList.remove('zooming'); render(); wrap.classList.add('arrive'); setTimeout(() => wrap.classList.remove('arrive'), 350); onEnter(name); }, 260);
  }
  function onEnter(name) {
    if (name === 'album' && !S.f.albumSeen) { S.f.albumSeen = true; save(); say(C.text.albumFirst); }
    else if (name === 'catcorner' && S.level === 2 && !S.f.catDone) think('Food untouched. And little paw prints lead away across the floor...');
    else if (name === 'wardrobe' && S.level === 2 && !S.f.catTaken && S.f.wardrobeOpen && !S.f.lit) think('Something is breathing down there. It\'s too dark to see.');
    else if (C.text.enter[name] && !S.f['seen_' + name] && !after) { S.f['seen_' + name] = true; save(); think(C.text.enter[name]); }
  }

  /* ---------- items ---------- */
  function give(id) { S.taken[id] = true; if (!S.inv.includes(id)) S.inv.push(id); sfx.take(); save(); render(); toast('Picked up: ' + fill(C.items[id].name)); }
  function drop(...ids) { S.inv = S.inv.filter(i => !ids.includes(i)); if (ids.includes(selected)) selected = null; }
  const pieces = ['piece1', 'piece2', 'piece3', 'piece4'];
  const isPiece = (id) => pieces.includes(id);
  function combine(a, b) {
    selected = null;
    if ([a, b].includes('cat') && [a, b].includes('treats')) { renderInv(); sfx.meow(); return think('She eats a treat straight out of my hand, from inside my arms. No shame.'); }
    if ([a, b].includes('cat') && [a, b].includes('toy')) { renderInv(); sfx.meow(); return think('She bats the feather while I hold her. I am the furniture now.'); }
    if (isPiece(a) && isPiece(b)) { renderInv(); return tryJigsaw(); }
    const c = C.combos.find(c => (c.a === a && c.b === b) || (c.a === b && c.b === a));
    if (c) { drop(a, b); give(c.gives); return think(c.say); }
    sfx.no(); renderInv(); think(C.comboFail[S.mistakes++ % C.comboFail.length]);
  }
  function tryJigsaw() {
    const n = pieces.filter(p => S.inv.includes(p)).length;
    if (n < 4) return think(`I have ${n} of 4 pieces. I should find the rest before taping anything.`);
    openJigsaw();
  }

  /* using an item on something with data-drop */
  function useOn(item, target) {
    selected = null; renderInv();
    if (target === 'girl') return giveHer(item);
    if (target === 'slot') {
      if (item === 'photo') { drop('photo'); S.f.albumDone = true; S.level = 1; save(); render(); sfx.win(); react('happy', 6000); toast('New objective: ' + C.objectives[1]); return say(C.text.albumDone); }
      if (isPiece(item)) return tryJigsaw();
      return think('That doesn\'t go in an album.');
    }
    if (target === 'machine') {
      const map = { handle: 'mHandle', beans: 'mBeans', water: 'mWater', mug: 'mMug' };
      if (!map[item]) { sfx.no(); return think('The machine would like to keep its dignity.'); }
      drop(item); S.f[map[item]] = true; save(); sfx.take(); render();
      return think({ handle: 'Click. The handle locks in.', beans: 'Beans in. It smells illegal how good.', water: 'Water tank filled.', mug: 'Her mug, centred perfectly.' }[item]);
    }
    if (target === 'dark') {
      if (item === 'torch' && S.level === 2 && !S.f.catTaken) { S.f.lit = true; save(); render(); sfx.meow(); return say([['cat', 'Mrrrow.'], ['you', `Found you! But ${C.names.cat} is sitting on a jumper and will not move. She needs persuading.`]]); }
      if (item === 'treats' && S.level === 2 && !S.f.catTaken) return think('I rustle the jar. Two eyes blink. I still need to SEE her.');
      return think(S.level === 2 && !S.f.lit ? 'I need to SEE in there first.' : 'Nothing to do with that here.');
    }
    if (target === 'cat') {
      if (item === 'toy') return playWith();
      if (item === 'treats') return feed();
      if (item === 'feather' || item === 'ribbon') return think('One polite swat. She wants something feathery AND wiggly.');
      sfx.no(); return think(C.text.catWrong[item] || C.text.catWrong.default);
    }
    think('That doesn\'t do anything here.');
  }

  /* ---------- Itsy: petting, playing and feeding ---------- */
  const hiding = () => S.level === 2 && !S.f.catTaken && !S.f.catDone;
  const turn = (key) => { const list = C.text[key]; S.turns = S.turns || {}; const n = S.turns[key] || 0; S.turns[key] = n + 1; save(); return list[n % list.length]; };
  function catDoes(act) { A.catAct = act; clearTimeout(catTimer); render(); catTimer = setTimeout(() => { A.catAct = null; render(); }, 2800); }
  function playWith() {
    sfx.meow();
    if (!hiding()) { catDoes('play'); return think(turn('play')); }
    S.f.catOut = true; save(); catDoes('play');
    say([['cat', '!!!'], ['you', S.f.catFed ? 'Fed AND entertained. She will allow a cuddle now. Scoop!' : 'The ribbon has her. She is out! But she keeps sniffing my pockets...']]);
  }
  function feed() {
    sfx.take();
    if (!hiding()) { catDoes('eat'); return say([['cat', 'Nom nom!'], ['you', turn('feed')]]); }
    S.f.catFed = true; save(); catDoes('eat');
    say([['cat', 'Nom nom!'], ['you', S.f.catOut ? 'Snack accepted. NOW she will let me pick her up.' : 'She ate it. She also has not moved an inch. A toy might tempt her out.']]);
  }

  function giveHer(item) {
    const t = C.text;
    if (item === 'coffee') return judgeCoffee();
    if (item === 'cat') {
      drop('cat'); S.f.catDone = true; S.level = 3; save(); view = null; render(); sfx.win(); sfx.meow();
      return say(t.catDone, finale);
    }
    if (item === 'photo') return her('Oh! Is that...? Put it where it belongs. In the album.');
    sfx.no(); S.mistakes++; save(); react('unimpressed', 2500);
    her(t.wrongGift[isPiece(item) ? 'piece' : item] || t.wrongGift.default);
  }
  function judgeCoffee() {
    const want = C.puzzles.coffee, got = S.f.cup, t = C.text;
    if (S.level < 1) return say([...t.coffeeEarly.slice(0, 1), ['her', 'Coffee can\'t tape a photo back together. Keep it warm and fix my album.']]);
    let bad = null;
    if (got.milk !== want.milk) bad = got.milk === 'dairy' ? t.coffeeWrong.milkDairy : got.milk === 'none' ? t.coffeeWrong.milkNone : t.coffeeWrong.topping;
    else if (got.sugar !== want.sugar) bad = got.sugar > want.sugar ? t.coffeeWrong.sugarMore : t.coffeeWrong.sugarLess;
    else if (got.topping !== want.topping) bad = t.coffeeWrong.topping;
    drop('coffee');
    if (bad) {
      S.mistakes++; S.taken.mug = false; save(); react('unimpressed'); sfx.no(); give('mug'); react('unimpressed');
      const read = S.f.readReceipt || S.f.readJournal;
      return say([...(read ? [] : t.coffeeEarly), ['her', bad], ['you', 'Back to the machine. Maybe she left clues about how she likes it.']]);
    }
    S.f.coffeeDone = true; S.level = 2; save(); A.flee = true; render(); setTimeout(() => { A.flee = false; }, 1800); sfx.win(); react('happy', 9000);
    view = null; render(); toast('New objective: ' + fill(C.objectives[2])); say(t.coffeeDone);
  }

  /* ---------- little affectionate moments ---------- */
  let fx = null, fxTimer;
  function showFx(kind) { fx = kind; clearTimeout(fxTimer); render(); fxTimer = setTimeout(() => { fx = null; render(); }, 2600); }
  // Floating hearts / huff / blush beside her, wherever she is sitting or standing
  function drawFx() {
    const her = fx && $('scene').querySelector('[data-drop="girl"]'); if (!her) return;
    const b = her.getBBox(), x = b.x + b.width / 2, y = b.y + 30;
    const mark = { heart: ['\u2665', '#ff7b9c'], huff: ['\u{1F4A2}', '#ff6b5e'], shy: ['\u2740', '#ffb3c1'] }[fx];
    her.classList.add('her-' + fx);
    her.parentNode.insertAdjacentHTML('beforeend', `<g class="herfx" pointer-events="none">${[[-95, 30, 46], [92, 0, 58], [60, -45, 38]].map(([dx, dy, size], i) => `<text x="${x + dx}" y="${y + dy}" font-size="${size}" fill="${mark[1]}" text-anchor="middle" style="animation-delay:${i * .2}s">${mark[0]}</text>`).join('')}</g>`);
  }
  const herStage = () => S.f.catDone || S.f.ended ? 'happy' : S.level >= 2 ? 'worried' : S.level === 1 ? 'thaw' : 'cold';
  function affection(kind) {
    if (busy()) return;
    const t = C.text.her, list = t[kind][herStage()];
    S.turns = S.turns || {};
    const key = `her_${kind}_${herStage()}`, n = S.turns[key] || 0; S.turns[key] = n + 1; save(); sfx.click();
    const [reply, face, effect, thought] = list[n % list.length];
    const lines = [['her', reply, face, effect]];
    if (thought) lines.push(['you', thought]);
    if (kind === 'compliment') { const c = S.turns.compliments || 0; S.turns.compliments = c + 1; save(); lines.unshift(['you', t.compliments[c % t.compliments.length]]); }
    say(lines);
  }
  function offerAffection() {
    if (after) return;
    $('herActs').innerHTML = Object.entries(C.text.her.labels).map(([k, label]) => `<button type="button" data-her="${k}">${label}</button>`).join('');
    $('herActs').classList.remove('hidden');
    clearTimeout(lineTimer); lineTimer = setTimeout(next, 10000);
  }

  /* ---------- clicks on the scene ---------- */
  const acts = {
    zoom: (n, el) => zoom(n, el),
    talk: () => { if (S.f.ended) { her(C.text.afterKiss); return offerAffection(); } const set = C.text.talk[Math.min(S.level, 2)]; S.talkN = (S.talkN || 0) + 1; sfx.click(); const l = set[(S.talkN - 1) % set.length]; say([l]); if (S.level === 0) react('annoyed', 2000); offerAffection(); },
    pet: () => { sfx.meow(); catDoes('pet'); say([['cat', turn('pet')], ['you', turn('petThought')]]); },
    think: (k) => { sfx.click(); S.turns = S.turns || {}; const list = C.text.thoughts[k], n = S.turns['t_' + k] || 0; S.turns['t_' + k] = n + 1; save(); think(list[n % list.length]); },
    take: (id) => { give(id); },
    drawer: () => { S.f.drawerOpen = true; save(); sfx.click(); render(); },
    note: () => { S.f.readNote = true; save(); modal(`<div class="paper">${C.puzzles.bookNote.map(l => `<p>${fill(l)}</p>`).join('')}</div>`); },
    journal: () => { sfx.click(); openJournal(0); if (!S.f.seen_journal) { S.f.seen_journal = true; save(); think('Her journal. I value my life too much. Not without a reason. ...This is a reason.'); } },
    memory: (k) => {
      S.f['mem_' + k] = true; save(); sfx.take(); render();
      const found = Object.keys(C.memories).filter(m => S.f['mem_' + m]).length;
      modal(`<div class="keepsake-card">${symbolSvg(k)}<p>${C.memories[k].text}</p></div><p class="small">Keepsake found: ${found} of 4</p>`);
    },
    receipt: () => { S.f.readReceipt = true; save(); think('A receipt she KEPT. So that\'s the milk she takes.'); },
    calendar: () => think(C.text.calendarNote),
    book: (k) => {
      if (S.f.booksDone) return showStory();
      if (S.books.includes(k)) { S.books = S.books.filter(b => b !== k); sfx.click(); save(); return render(); }
      if (!S.f['mem_' + k]) { sfx.no(); return think(S.f.readNote ? 'I haven\'t found the keepsake for this one yet.' : 'These four books mean something. I should find that memory first.'); }
      S.books.push(k); sfx.take();
      const order = C.puzzles.bookOrder;
      if (S.books.length < order.length) { save(); return render(); }
      if (S.books.every((b, i) => b === order[i])) { S.f.booksDone = true; save(); render(); sfx.win(); return showStory(); }
      S.books = []; S.mistakes++; save(); render(); sfx.no();
      think('That\'s not how it happened. The books slide back. Let me remember properly...');
    },
    wopen: () => { S.f.wardrobeOpen = true; save(); sfx.click(); render(); onEnter('wardrobe'); },
    tin: () => { if (S.f.boxOpen) return think('Open and empty-ish.'); openLock(); },
    coat: (n) => {
      if (+n === C.puzzles.coatButtons && !S.taken.beans) { give('beans'); return say([['you', 'There they are. The secret beans.'], ['you', C.text.thoughts.coats[0]]]); }
      acts.think('coats');
    },
    dark: () => think(S.level < 2 ? 'Shoes. Darkness. The natural order.' : S.f.catTaken ? 'Just a very flattened jumper.' : S.f.lit ? 'She\'s watching me.' : 'Two eyes! I need a light.'),
    cat: () => {
      sfx.meow();
      if (!S.f.catOut) return say([['cat', 'Mrp?'], ['you', 'She looks at me. She does not move. Something wiggly might work.']]);
      if (!S.f.catFed) { catDoes('pet'); return say([['cat', 'Mrrow?'], ['you', 'She will take a chin scratch, but not a lift. That face says SNACK FIRST.']]); }
      S.f.catTaken = true; give('cat'); think('Got her! Time to take her home.');
    },
    tail: () => {
      sfx.meow(); const wasOut = S.f.catOut; S.f.catOut = false; save();
      const svg = $('scene'); svg.classList.add('shake'); setTimeout(() => svg.classList.remove('shake'), 500); render();
      say([['cat', 'HISS. (Not the tail.)'], ['you', wasOut ? 'She bolted back onto the jumper. Toy again.' : 'Lesson learned.']]);
    },
    curtain: () => { S.f.curtain = true; save(); sfx.click(); render(); },
    frame: () => { S.f.frameMoved = !S.f.frameMoved; save(); sfx.click(); render(); if (S.f.frameMoved && !S.taken.piece4 && !S.f.albumDone) think('Something was tucked behind it!'); },
    slot: () => { if (S.f.albumDone) return think('Best page in the book.'); tryJigsaw(); },
    mslot: () => think(S.f.mHandle && S.f.mBeans && S.f.mWater && S.f.mMug ? 'A very smug little machine.' : 'It needs a handle, beans, water and a mug. Drag them on.'),
    mnote: () => think('"Where the sun comes in." She means the window.'),
    bnote: () => think('Beans in a coat. Count the buttons.'),
    brew: () => {
      const miss = [['mHandle', 'the filter handle'], ['mBeans', 'beans'], ['mWater', 'water'], ['mMug', 'her mug']].filter(([k]) => !S.f[k]).map(x => x[1]);
      if (S.f.brewed) return think('Already brewed. Add the finishing touches.');
      if (miss.length) { sfx.no(); return think('The machine sulks. Missing: ' + miss.join(', ') + '.'); }
      S.f.brewed = true; save(); render(); sfx.win(); think('Brrrrr. Coffee! Now, milk, sugar and topping... how does she take it?');
    },
    milk: (v) => setCup('cMilk', v), sugar: (v) => setCup('cSugar', +v), top: (v) => setCup('cTop', v),
    pour: () => {
      const f = S.f;
      if (!f.brewed) { sfx.no(); return think('There\'s no coffee yet.'); }
      if (f.cMilk === undefined || f.cSugar === undefined || f.cTop === undefined) return think('Choose milk, sugar and topping first.');
      f.cup = { milk: f.cMilk, sugar: f.cSugar, topping: f.cTop }; f.brewed = false; f.mMug = false;
      delete f.cMilk; delete f.cSugar; delete f.cTop; view = null; give('coffee'); think('One coffee. Now to deliver it without spilling my dignity.');
    },
    sock: () => think(S.level === 2 ? 'Not a cat. A sock. The paw prints go the other way.' : 'One sock. Its partner is presumed lost.'),
    dust: () => think('A dust bunny. I shall name him nothing and leave.'),
    rug: () => { S.f.rugLifted = true; save(); render(); think('A very small pile of secrets. No clues, just crumbs.'); }
  };
  const symbolSvg = (k) => `<svg viewBox="-28 -28 56 56">${A.O(0, 0, 26, '#8c3b4a')}${A.symbols[k]}</svg>`;
  function showStory() {
    modal(`<h3>Our story</h3><ol class="story">${C.puzzles.bookOrder.map(k => `<li>${symbolSvg(k)}<span>${C.memories[k].text}</span></li>`).join('')}</ol><p class="small">Click. A hidden panel in the shelf swings open.</p>`);
  }
  function openJournal(i) {
    const pages = C.journal, pg = pages[i], c = C.puzzles.coffee;
    const lines = pg.coffee ? [`Sugar: ${['none. I am sweet enough.', 'ONE. Two is showing off.', 'TWO. I deserve it.', 'THREE. Do not judge me.'][c.sugar]}`,
      `On top: ${{ cinnamon: 'a little cinnamon cloud.', cocoa: 'cocoa dust, like a tiny winter.', cream: 'a whipped cream mountain.', none: 'nothing. Leave it alone.' }[c.topping]}`,
      'Milk: whatever he ordered for me at Starbucks. I kept the receipt.'] : pg.lines;
    if (pg.coffee) { S.f.readJournal = true; save(); }
    modal(`<div class="journal"><h3>${pg.title}</h3>${lines.map(l => `<p>${fill(l)}</p>`).join('')}</div>
      <div class="pager"><button id="prevPg" ${i ? '' : 'disabled'}>← Back</button><span>Page ${i + 1} of ${pages.length}</span><button id="nextPg" ${i < pages.length - 1 ? '' : 'disabled'}>Next →</button></div>`);
    $('prevPg').onclick = () => openJournal(i - 1); $('nextPg').onclick = () => openJournal(i + 1);
  }
  function setCup(k, v) { S.f[k] = v; save(); sfx.click(); render(); }

  // While a story moment is playing, taps only move the dialogue on, so nothing gets skipped.
  const busy = () => { if (!after) return false; next(); return true; };
  function activate(el) {
    if (after && !selected && el.dataset.act === 'pet') { sfx.meow(); return catDoes('pet'); }
    if (busy()) return;
    const [name, arg] = el.dataset.act.split(':');
    if (selected) {
      const t = el.closest('[data-drop]');
      if (t) return useOn(selected, t.dataset.drop);
      if (name === 'zoom') return zoom(arg, el);
      selected = null; renderInv();
    }
    if (acts[name]) acts[name](arg, el);
  }

  /* ---------- tap / drag inventory ---------- */
  function tapItem(id) {
    sfx.click();
    if (selected && selected !== id) return combine(selected, id);
    if (selected === id) { selected = null; return renderInv(); }
    selected = id; renderInv();
  }
  function startDrag(e) {
    e.preventDefault();
    if (busy()) return;
    const id = e.currentTarget.dataset.item, x0 = e.clientX, y0 = e.clientY; let ghost = null;
    const move = (ev) => {
      if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) { ghost = document.createElement('div'); ghost.id = 'ghost'; ghost.innerHTML = A.icon(id); document.body.appendChild(ghost); }
      if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; }
    };
    const end = (ev) => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
      if (!ghost) { if (ev.type === 'pointerup') tapItem(id); return; }
      ghost.remove();
      const hit = document.elementFromPoint(ev.clientX, ev.clientY);
      if (!hit) return;
      const slot = hit.closest('[data-item]'), target = hit.closest('[data-drop]');
      if (slot && slot.dataset.item !== id) combine(id, slot.dataset.item);
      else if (target) useOn(id, target.dataset.drop);
      else if (hit.closest('.hot')) { sfx.no(); think('That doesn\'t belong there.'); }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }

  /* ---------- modals & mini puzzles ---------- */
  function modal(html) { $('modalBody').innerHTML = html; $('modal').classList.remove('hidden'); }
  let modalDone = null;
  function closeModal() { $('modal').classList.add('hidden'); $('modalBody').innerHTML = ''; const f = modalDone; modalDone = null; if (f) f(); }

  function openLock() {
    const code = String(C.puzzles.boxDate.day).padStart(2, '0') + String(C.puzzles.boxDate.month).padStart(2, '0');
    const d = [0, 0, 0, 0];
    modal(`<h3>A little tin box</h3><p>Scratched on the lid: <i>"day, then month"</i></p><div class="dials">${d.map((_, i) => `<div><button data-up="${i}" aria-label="up">▲</button><span id="d${i}">0</span><button data-down="${i}" aria-label="down">▼</button></div>`).join('')}</div><button id="openBox" class="primary">Open</button><p id="lockMsg"></p>`);
    $('modalBody').querySelectorAll('[data-up],[data-down]').forEach(b => b.onclick = () => {
      const up = b.dataset.up !== undefined, i = +(up ? b.dataset.up : b.dataset.down);
      d[i] = (d[i] + (up ? 1 : 9)) % 10; $('d' + i).textContent = d[i]; sfx.click();
    });
    $('openBox').onclick = () => {
      if (d.join('') !== code) { sfx.no(); $('lockMsg').textContent = 'It stays shut. Think of the date on the calendar.'; return; }
      S.f.boxOpen = true; save(); sfx.win(); closeModal(); render(); think('Click! It opens.');
    };
  }

  function openJigsaw() {
    let order = [2, 3, 1, 0], rot = [2, 0, 1, 3], pick = null; // order[slot] = quarter number
    modal(`<h3>Put us back together</h3><p>Tap two pieces to swap them. Tap ⟳ to turn a piece.</p><div id="jig"></div>`);
    const draw = () => {
      $('jig').innerHTML = order.map((q, i) => `<button class="tile${pick === i ? ' picked' : ''}" data-i="${i}" data-q="${q}" data-r="${rot[q] % 4}" aria-label="photo piece"><div style="transform:rotate(${rot[q] * 90}deg)${rot[q] % 2 ? ' scale(.75,1.3333)' : ''}">${A.quarter(q)}</div><span class="turn">⟳</span></button>`).join('');
      $('jig').querySelectorAll('.tile').forEach(b => b.onclick = (e) => {
        if ($('jig').classList.contains('solved')) return;
        const i = +b.dataset.i; sfx.click();
        if (e.target.classList.contains('turn')) rot[order[i]]++;
        else if (pick === null) pick = i;
        else if (pick === i) pick = null;
        else { [order[pick], order[i]] = [order[i], order[pick]]; pick = null; }
        draw();
        if (order.every((q, i) => q === i && rot[q] % 4 === 0)) {
          $('jig').classList.add('solved'); sfx.win();
          setTimeout(() => { closeModal(); drop(...pieces); give('photo'); think('There it is. Now it needs to go back in the album.'); }, 1200);
        }
      });
    };
    draw();
  }

  function hint() {
    const f = S.f, has = (i) => S.inv.includes(i);
    if (S.level === 0) {
      if (!f.albumSeen) return 'Look at the album on the bed.';
      if (has('photo')) return 'Drag the restored photo onto the empty page of the album.';
      if (!S.taken.piece1) return 'Try the drawer in the bedside table.';
      if (!S.taken.piece2) {
        const missing = Object.values(C.memories).find((m, i) => !f['mem_' + Object.keys(C.memories)[i]]);
        if (f.booksDone) return 'The secret panel on the bookshelf is open. Take what is inside.';
        if (missing) return `Our books need our memories. Look for ${missing.where}.`;
        return 'On the bookshelf, pull the books in the order it happened: coffee, cats, moon, then heart.';
      }
      if (!S.taken.piece3) return 'There is a locked tin in the wardrobe. The code is the date of your first date: check the calendar.';
      if (!S.taken.piece4) return 'One picture on the wall is hanging crooked.';
      return 'You have all four pieces. Drag one onto another.';
    }
    if (S.level === 1) {
      if (has('coffee')) return 'Drag the cup onto her.';
      if (!f.mHandle && !has('handle')) return 'The handle is drying in the sun: check behind the window curtain.';
      if (!f.mBeans && !has('beans')) return 'Count coat buttons in the wardrobe.';
      if (!f.mMug && !has('mug') && !f.brewed) return 'Her mug is on the bedside table.';
      if (!f.mWater && !has('water')) return 'There is water on the bedside table.';
      if (!f.brewed) return 'Drag the things onto the coffee machine, then press BREW.';
      return 'Her milk is on a café receipt by the desk. Sugar and topping are in her journal.';
    }
    if (S.level === 2) {
      if (has('cat')) return `Drag ${C.names.cat} onto her.`;
      if (!has('torch') && !f.lit) return 'You will want a light. Try the bedside drawer.';
      if (!f.lit) return 'Follow the paw prints to the wardrobe and shine the torch into the dark space.';
      if (f.catOut && f.catFed) return 'Tap Itsy to pick her up.';
      if (f.catOut) return has('treats') ? 'She is hungry. Drag the cat treats onto her.' : 'She wants a snack. The cat treats are on the desk.';
      if (has('toy')) return 'Drag the feather teaser onto her. Feed her too, or she will not be picked up.';
      if (!has('feather')) return 'Something feathery is by the window.';
      if (!has('ribbon')) return 'Something wiggly is on the bookshelf.';
      return 'Combine the feather and the ribbon.';
    }
    return 'Just enjoy it.';
  }

  function toast(t) { const el = $('toast'); el.textContent = fill(t); el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2600); }

  /* ---------- ending ---------- */
  function finale() {
    view = null; S.f.standing = true; save(); A.arrive = true; render(); setTimeout(() => { A.arrive = false; }, 1500);
    say(C.text.finale, showKiss);
  }
  let endTimer;
  function showKiss() {
    S.f.ended = true; save(); selected = null; view = null; lineMood = null; tempMood = null; closeModal(); render(); sfx.win();
    const score = Math.max(90, 100 - S.mistakes);
    const hearts = [...Array(28)].map((_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${2.4 + (i % 9) * .45}s;font-size:${18 + (i % 4) * 10}px">♥</i>`).join('');
    const backdrop = A.room({ ...S, f: { ...S.f, standing: true, noPeople: true } }, 'love');
    $('ending').innerHTML = `<div class="hearts">${hearts}</div><div class="endwrap"><svg id="kiss" viewBox="370 90 850 610" preserveAspectRatio="xMidYMid slice"><g pointer-events="none">${backdrop}<rect width="1600" height="900" fill="#2a0c24" opacity=".45"/>${A.kissScene()}</g></svg>
      <div class="endtext"><h1>${C.text.final.title}</h1><p>${C.text.final.sub}</p><p class="score">Affection: ${score}% &nbsp;♥&nbsp; Reward: one (1) kiss, redeemable in real life</p></div><div id="endBtns"></div></div>`;
    $('ending').classList.remove('hidden');
    // The buttons only exist once the kiss has played, so a stray tap can never skip it
    clearTimeout(endTimer);
    endTimer = setTimeout(() => {
      $('endBtns').innerHTML = '<button class="primary" id="againBtn">Play again</button> <button class="ghostbtn" id="replayBtn">Watch the kiss again</button> <button class="ghostbtn" id="stayBtn">Stay in the room</button>';
      $('againBtn').onclick = restart;
      $('replayBtn').onclick = showKiss;
      $('stayBtn').onclick = () => $('ending').classList.add('hidden');
    }, 5000);
  }

  function restart() {
    S = fresh(); S.started = true; view = null; selected = null; tempMood = null; lineMood = null; queue = []; after = null;
    modalDone = null; clearTimeout(endTimer); clearTimeout(lineTimer); clearTimeout(catTimer); A.catAct = null; fx = null; clearTimeout(fxTimer); $('herActs').classList.add('hidden'); A.flee = A.arrive = false; save(); closeModal(); $('ending').classList.add('hidden'); $('dialogue').classList.add('hidden'); render(); showTutorial();
  }

  /* ---------- opening tutorial ---------- */
  function showTutorial(resume) {
    const t = C.text.tutorial;
    $('hintBtn').classList.add('pulse');
    modal(`<div class="tutorial"><svg class="face" viewBox="-92 -100 184 200">${A.head('annoyed')}</svg>
      <h2>${t.title}</h2><p>${t.story}</p><p class="mission">${t.mission}</p><p>${t.how}</p>
      <p class="hintline"><b>${t.hint}</b><br>${t.hintHow}</p><button class="primary" id="startBtn">${t.button}</button>${resume ? ' <button class="ghostbtn" id="freshBtn">Start from the beginning</button>' : ''}</div>`);
    $('startBtn').onclick = closeModal;
    if (resume) $('freshBtn').onclick = () => { modalDone = null; restart(); };
    modalDone = resume || (() => { S.started = true; save(); say(C.text.intro); });
  }

  /* ---------- start up ---------- */
  function startGame(fromPassword) {
    $('login').classList.add('hidden'); $('game').classList.remove('hidden');
    load(); render();
    toast('Your mission starts now.');
    $('hintBtn').classList.toggle('pulse', !S.hintSeen);
    const resume = () => {
      if (S.f.ended) showKiss();
      else if (S.f.catDone) finale();
      else toast('Welcome back. Your mission continues.');
    };
    // The briefing opens every visit through the password screen; saved progress is kept behind it
    if (!S.started) showTutorial();
    else if (fromPassword) showTutorial(resume);
    else resume();
    const w = $('stage'); w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2;
  }

  async function fingerprint(text) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
  }
  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!window.crypto || !crypto.subtle) { $('loginMsg').textContent = 'Please open this page with https.'; return; }
    if (await fingerprint($('user').value.trim() + '\n' + $('pass').value) === C.login.key) {
      try { sessionStorage.setItem('little-things-in', '1'); } catch (x) {}
      $('loginCard').classList.add('unlocked'); $('loginMsg').textContent = '';
      setTimeout(() => startGame(true), 1100);
    } else {
      $('loginMsg').textContent = 'Hmm. That\'s not quite right.';
      const c = $('loginCard'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
    }
  });
  $('scene').addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (el) activate(el); });
  $('scene').addEventListener('keydown', (e) => { if (e.key === 'Enter') { const el = e.target.closest('[data-act]'); if (el) activate(el); } });
  $('dialogue').addEventListener('click', next);
  $('herActs').addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest('[data-her]'); if (b) affection(b.dataset.her); });
  $('backBtn').onclick = () => { if (busy()) return; const w = $('sceneWrap'); sfx.click(); view = null; render(); w.classList.add('arrive'); setTimeout(() => w.classList.remove('arrive'), 350); };
  $('soundBtn').onclick = toggleSound;
  $('hintBtn').onclick = () => { if (busy()) return; S.hintSeen = true; save(); $('hintBtn').classList.remove('pulse'); say([['hint', hint()]]); };
  $('restartBtn').onclick = () => { modal('<h3>Start over?</h3><p>All progress will be lost. She will be annoyed again.</p><button class="primary" id="yes">Restart</button>'); $('yes').onclick = restart; };
  $('modalClose').onclick = closeModal;
  $('inspectBtn').onclick = () => { const id = selected; if (!id) return; selected = null; renderInv(); modal(`<div class="inspect">${A.icon(id)}</div><h3>${fill(C.items[id].name)}</h3><p>${fill(C.items[id].look)}</p>`); };
  $('cancelBtn').onclick = () => { selected = null; renderInv(); };
  addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!$('modal').classList.contains('hidden')) closeModal(); else if (view) $('backBtn').click(); });

  let inside = false; try { inside = sessionStorage.getItem('little-things-in') === '1'; } catch (e) {}
  if (inside) startGame();
})();
