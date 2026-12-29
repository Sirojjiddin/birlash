(() => {
  const tab = document.querySelector('#tabGames .game-card'); if (!tab) return;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const css = el('style');
  css.textContent = `.bg-start{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:16px}
.bg{position:fixed;inset:0;z-index:9999;background:#1f2a24;color:#f3f1e7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px}
.bg[hidden]{display:none}.bg-b button{touch-action:manipulation;transition:none!important;transform:none!important}.bg-b{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);width:min(96vw,74vh,640px);aspect-ratio:1}
.bg-b button{border:0;padding:0;background:#e9e2c8;color:#111;font-size:min(9vw,7vh,58px);line-height:1;display:grid;place-items:center;min-width:0;min-height:0}
.bg-b .d{background:#5f7d5c}.bg-b .sel{background:#e8b84b}.bg-b .to{box-shadow:inset 0 0 0 4px #e8b84b}
.bg-b i{width:76%;aspect-ratio:1;border-radius:50%;background:#fff8e8;box-shadow:0 3px 0 #0006;font-style:normal;color:#b8860b;display:grid;place-items:center;font-size:.6em}.bg-b i.b{background:#23201e}
.bg button.x{border:0;border-radius:10px;padding:10px 18px}`;
  document.head.append(css);
  const bigger = el('style', '', `.bg .bg-b{container-type:inline-size}.bg .bg-b button{font-size:10.8cqw;overflow:hidden}.bg .bg-b i{width:84%;font-size:6cqw}`);
  const box = el('div', 'bg'), head = el('b'), board = el('div', 'bg-b'), x = el('button', 'x', 'Yopish');
  box.hidden = true; box.append(head, board, x); document.body.append(box);
  const G = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  let shut = false, st, sel = null, seen = '', got = 0;
  const skin = el('select'), extra = el('div'), pop = el('div', 'bg-pop'), resign = el('button', 'x', 'Taslim bo‘lish');
  for (const [v, n] of [['classic', 'Klassik'], ['wood', 'Yog‘och'], ['neon', 'Neon']]) skin.append(new Option(n + ' toshlar', v));
  skin.value = localStorage.getItem('bg_skin') || 'classic'; box.dataset.skin = skin.value;
  skin.onchange = () => { box.dataset.skin = skin.value; localStorage.setItem('bg_skin', skin.value); };
  pop.hidden = true; pop.onclick = () => pop.hidden = true; resign.onclick = () => { if (confirm('Taslim bo‘lasizmi?')) send({ type: 'bg-resign' }); };
  const tools = el('div'), btn = (t, fn) => { const b = el('button', 'x', t); b.onclick = fn; tools.append(b, ' '); };
  let flipped = false, help = true;
  btn('↩ Qaytarish', () => send({ type: 'bg-undo' })); btn('½ Durang', () => send({ type: 'bg-draw' })); btn('⇅ Aylantirish', () => { flipped = !flipped; draw(); });
  btn('💡 Yordam', () => { help = !help; draw(); }); btn('📋 Yurishlar', () => navigator.clipboard?.writeText(st.log.join(' ')));
  const top = el('div', 'bg-p'), bot = el('div', 'bg-p'), main = el('div', 'bg-main'), side = el('div', 'bg-side'), log = el('ol'), watch = el('button', 'bg-watch', '👁 O‘yinni kuzatish'), lobby = el('div', 'bg-pop');
  main.append(top, board, bot); side.append(head, log, tools, resign, skin, extra, x); box.replaceChildren(main, side, pop);
  watch.hidden = lobby.hidden = true; watch.onclick = () => { box.hidden = false; watch.hidden = true; }; document.body.append(watch, lobby);
  const choose = m => {
    const card = el('div', 'bg-card'), opts = [['host', (localStorage.getItem('sc_hname') || 'Transmitter') + ' (men)'], ...m.list.map(p => [p.id, p.name]), ['bot', 'Kompyuter']];
    const pick = (label, v) => { const l = el('label', '', label), s = el('select'); opts.forEach(([k, n]) => s.append(new Option(n, k))); s.value = v; l.append(s); card.append(l); return s; };
    card.append(el('b', '', 'Kim kim bilan o‘ynaydi?'));
    const w = pick('Oq', 'host'), b = pick('Qora', m.list[0]?.id || 'host');
    const go = el('button', 'x', 'Boshlash'), no = el('button', 'x', 'Bekor qilish');
    go.onclick = () => { lobby.hidden = true; send({ type: 'bg-start', kind: m.kind, min: m.min, w: w.value, b: b.value }); };
    no.onclick = () => lobby.hidden = true;
    card.append(el('small', '', 'Ikkalasida o‘zingizni tanlasangiz, o‘zingiz bilan o‘ynaysiz. Qolganlar kuzatadi.'), go, no); lobby.replaceChildren(card); lobby.hidden = false;
  };
  css.textContent += `.bg{flex-direction:row;background:#302e2b;overflow:auto;flex-wrap:wrap;align-content:safe center}.bg-main{display:flex;flex-direction:column;gap:6px;width:min(96vw,calc(100vh - 130px),720px)}.bg-main .bg-b{width:100%}
.bg .bg-b button{border-radius:0;margin:0;position:relative;background:#ebecd0;font-size:min(9vw,7.5vh,64px)}.bg .bg-b .d{background:#779556}.bg .bg-b .sel{background:#f5f682}
.bg .bg-b .w{color:#fff;-webkit-text-stroke:1.5px #333}.bg .bg-b .k{color:#3a3835;-webkit-text-stroke:1px #111}.bg-b small{position:absolute;font:700 11px sans-serif;color:#4b6131;pointer-events:none}.bg-b .r{top:2px;left:3px}.bg-b .f{bottom:1px;right:3px}.bg-b .d small{color:#fff}
.bg-p{display:flex;align-items:center;gap:10px}.bg-p span{flex:1;text-align:left}.bg-p em{display:block;font-style:normal;opacity:.7;min-height:1.2em}.bg-p time{background:#0006;border-radius:5px;padding:6px 14px;font:700 24px monospace;min-width:96px;text-align:right}.bg-p time.on{background:#fff;color:#222}
.bg-side{width:min(96vw,320px);background:#262522;border-radius:10px;padding:14px;display:flex;flex-direction:column;gap:10px}.bg-side ol{height:240px;overflow:auto;margin:0;padding-left:34px;text-align:left}.bg-side li span{display:inline-block;width:90px}.bg-side select{width:100%}
.bg-watch{position:fixed;right:16px;bottom:90px;z-index:9998}.bg-watch[hidden]{display:none}.bg-pop{z-index:10000}.bg-card{display:flex;flex-direction:column;gap:12px;background:#262522;color:#fff;padding:20px;border-radius:14px;width:min(92vw,360px);font-size:16px;font-weight:400}.bg-card label{display:flex;gap:10px;align-items:center}.bg-card select{flex:1}`;
  css.textContent += `.bg[data-skin=wood] .bg-b button{background:#f0d9b5}.bg[data-skin=wood] .d{background:#b58863}.bg[data-skin=wood] i{background:radial-gradient(#ffe7bd,#c9975a)}.bg[data-skin=wood] i.b{background:radial-gradient(#8a5a35,#3b2314)}
.bg[data-skin=neon] .bg-b button{background:#2b2f55}.bg[data-skin=neon] .d{background:#171a33}.bg[data-skin=neon] i{background:#22d3ee;box-shadow:0 0 10px #22d3ee}.bg[data-skin=neon] i.b{background:#f472b6;box-shadow:0 0 10px #f472b6}.bg[data-skin=neon] .w{color:#22d3ee!important}.bg[data-skin=neon] .k{color:#f472b6}
.bg .bg-b .last{box-shadow:inset 0 0 0 99px #ffe60055}.bg .bg-b .chk{background:#e5484d}.bg-pop{position:fixed;inset:0;background:#000b;display:grid;place-items:center;font-size:36px;font-weight:800;text-align:center;padding:24px}.bg-pop[hidden]{display:none}`;
  document.head.append(bigger);                 // asosiy uslublardan keyin, toshlar kattaroq
  let ac;
  const beep = (...f) => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); f.forEach((hz, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.12; o.frequency.value = hz; g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.12); }); } catch {} };
  const time = ms => `${ms / 60000 | 0}:${String((ms / 1000 | 0) % 60).padStart(2, '0')}`;
  const info = () => { if (!st) return; const flip = (st.side === 1) !== flipped;
    [[top, flip ? 0 : 1], [bot, flip ? 1 : 0]].forEach(([bar, i]) => {
      const t = st.clock && Math.max(0, st.clock[i] - (!st.over && st.log.length && i === (st.turn === 'w' ? 0 : 1) ? Date.now() - got : 0));
      const foe = st.cells.filter(p => p && (p === p.toUpperCase()) === (i === 1)), total = st.kind === 'chess' ? { q: 1, r: 2, b: 2, n: 2, p: 8 } : null;
      const taken = total ? Object.entries(total).map(([k, n]) => G[k].repeat(Math.max(0, n - foe.filter(p => p.toLowerCase() === k).length))).join('') : '● '.repeat(12 - foe.length);
      const who = el('span'), clock = el('time', i === (st.turn === 'w' ? 0 : 1) && !st.over ? 'on' : '', st.clock ? time(t) : '∞');
      who.append(el('b', '', st.names[i]), el('em', '', taken)); bar.replaceChildren(who, clock);
    }); };
  setInterval(info, 500);
  function draw() {
    const flip = (st.side === 1) !== flipped;
    board.replaceChildren(...Array.from({ length: 64 }, (_, n) => {
      const i = flip ? 63 - n : n, p = st.cells[i], to = st.moves.some(m => m[0] === sel && m[1] === i);
      const c = el('button', [((i >> 3) + i) % 2 ? 'd' : '', sel === i ? 'sel' : '', to && help ? 'to' : '', st.last.includes(i) ? 'last' : '', st.check && p === (st.turn === 'w' ? 'K' : 'k') ? 'chk' : ''].join(' '));
      c.type = 'button';
      if (p && st.kind === 'chess') { c.textContent = G[p.toLowerCase()] + '\uFE0E'; c.classList.add(p === p.toUpperCase() ? 'w' : 'k'); if (p === p.toUpperCase()) { c.style.color = '#fff'; c.style.textShadow = '0 0 3px #000,0 0 3px #000'; } }
      else if (p) c.append(el('i', p.toLowerCase(), p === p.toUpperCase() ? '★' : ''));
      const mark = (cls, t) => c.append(el('small', cls, t));
      if (n % 8 === 0) mark('r', 8 - (i >> 3)); if (n > 55) mark('f', 'abcdefgh'[i % 8]);
      c.onpointerdown = e => { if (e.button) return; if (to) { const promo = st.kind === 'chess' && st.cells[sel]?.toLowerCase() === 'p' && (i < 8 || i > 55) ? { f: 'q', r: 'r', o: 'b', t: 'n' }[(prompt('Qaysi dona? f = farzin, r = rux, o = fil, t = ot', 'f') || 'f')[0]] : undefined; send({ type: 'bg-move', from: sel, to: i, promo });
        // darhol ko'rsatamiz, server keyin tasdiqlaydi
        st.cells[i] = promo ? (st.cells[sel] === 'P' ? promo.toUpperCase() : promo) : st.cells[sel]; st.cells[sel] = ''; st.last = [sel, i]; st.moves = []; sel = null; } else sel = st.moves.some(m => m[0] === i) ? i : null; draw(); };
      return c;
    }));
  }
  x.onclick = () => { if (st.host && !st.over) { if (confirm('O‘yin to‘xtatilsinmi?')) send({ type: 'bg-stop' }); } else { box.hidden = shut = true; watch.hidden = false; } };
  window.BG = { on(m) {
    if (m.list) return choose(m);
    if (m.closed || (!m.log.length && !m.over)) shut = false;
    st = m; sel = null; box.hidden = !!m.closed || shut; watch.hidden = !!m.closed || !shut; if (m.closed) return;
    const who = m.names[m.turn === 'w' ? 0 : 1];
    head.textContent = m.over ? m.result : `${m.side < 0 ? '👁 Kuzatish rejimi. ' : ''}Navbat: ${who} (${m.turn === 'w' ? 'oq' : 'qora'})`;
    tools.childNodes.forEach(b => { if (b.textContent && !/Aylantirish|Yurishlar/.test(b.textContent)) b.hidden = m.side < 0; });
    log.replaceChildren(...Array.from({ length: Math.ceil(m.log.length / 2) }, (_, i) => { const li = el('li'); li.append(el('span', '', m.log[i * 2]), el('span', '', m.log[i * 2 + 1] || '')); return li; }));
    resign.hidden = m.side < 0 || m.over; got = Date.now();
    const key = m.log.length + ':' + m.over;
    if (key !== seen) { seen = key; if (m.over) beep(523, 659, 784, 1046); else if (m.check) beep(880, 880); else if (m.log.length) beep(/[x:]/.test(m.log.at(-1)) ? 200 : 420); }
    pop.hidden = !m.over;
    if (m.over) { pop.replaceChildren(el('div', '', '🏆 ' + m.result)); if (m.host) { const a = el('button', 'x', 'Qayta o‘ynash'); a.onclick = () => send({ type: 'bg-again' }); pop.firstChild.append(el('br'), a); } }
    info(); draw();
  } };
})();
