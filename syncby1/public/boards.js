(() => {
  const tab = document.querySelector('#tabGames .game-card'); if (!tab) return;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const css = el('style');
  css.textContent = `.bg-start{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:16px}
.bg{position:fixed;inset:0;z-index:9999;background:#1f2a24;color:#f3f1e7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px}
.bg[hidden]{display:none}.bg-b{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);width:min(96vw,74vh,640px);aspect-ratio:1}
.bg-b button{border:0;padding:0;background:#e9e2c8;color:#111;font-size:min(9vw,7vh,58px);line-height:1;display:grid;place-items:center;min-width:0;min-height:0}
.bg-b .d{background:#5f7d5c}.bg-b .sel{background:#e8b84b}.bg-b .to{box-shadow:inset 0 0 0 4px #e8b84b}
.bg-b i{width:76%;aspect-ratio:1;border-radius:50%;background:#fff8e8;box-shadow:0 3px 0 #0006;font-style:normal;color:#b8860b;display:grid;place-items:center;font-size:.6em}.bg-b i.b{background:#23201e}
.bg button.x{border:0;border-radius:10px;padding:10px 18px}`;
  document.head.append(css);
  const box = el('div', 'bg'), head = el('b'), board = el('div', 'bg-b'), x = el('button', 'x', 'Yopish');
  box.hidden = true; box.append(head, board, x); document.body.append(box);
  let st, sel = null, seen = '', got = 0;
  const skin = el('select'), extra = el('div'), pop = el('div', 'bg-pop'), resign = el('button', 'x', 'Taslim bo‘lish');
  for (const [v, n] of [['classic', 'Klassik'], ['wood', 'Yog‘och'], ['neon', 'Neon']]) skin.append(new Option(n + ' toshlar', v));
  skin.value = localStorage.getItem('bg_skin') || 'classic'; box.dataset.skin = skin.value;
  skin.onchange = () => { box.dataset.skin = skin.value; localStorage.setItem('bg_skin', skin.value); };
  pop.hidden = true; pop.onclick = () => pop.hidden = true; resign.onclick = () => { if (confirm('Taslim bo‘lasizmi?')) send({ type: 'bg-resign' }); };
  const tools = el('div'), btn = (t, fn) => { const b = el('button', 'x', t); b.onclick = fn; tools.append(b, ' '); };
  let flipped = false, help = true;
  btn('↩ Qaytarish', () => send({ type: 'bg-undo' })); btn('½ Durang', () => send({ type: 'bg-draw' })); btn('⇅ Aylantirish', () => { flipped = !flipped; draw(); });
  btn('💡 Yordam', () => { help = !help; draw(); }); btn('📋 Yurishlar', () => navigator.clipboard?.writeText(st.log.join(' ')));
  box.append(skin, tools, resign, extra, pop);
  css.textContent += `.bg[data-skin=wood] .bg-b button{background:#f0d9b5}.bg[data-skin=wood] .d{background:#b58863}.bg[data-skin=wood] i{background:radial-gradient(#ffe7bd,#c9975a)}.bg[data-skin=wood] i.b{background:radial-gradient(#8a5a35,#3b2314)}
.bg[data-skin=neon] .bg-b button{background:#2b2f55}.bg[data-skin=neon] .d{background:#171a33}.bg[data-skin=neon] i{background:#22d3ee;box-shadow:0 0 10px #22d3ee}.bg[data-skin=neon] i.b{background:#f472b6;box-shadow:0 0 10px #f472b6}.bg[data-skin=neon] .w{color:#22d3ee!important}.bg[data-skin=neon] .k{color:#f472b6}
.bg .bg-b .last{box-shadow:inset 0 0 0 99px #ffe60055}.bg .bg-b .chk{background:#e5484d}.bg-pop{position:fixed;inset:0;background:#000b;display:grid;place-items:center;font-size:36px;font-weight:800;text-align:center;padding:24px}.bg-pop[hidden]{display:none}`;
  let ac;
  const beep = (...f) => { try { ac ||= new AudioContext(); ac.resume(); f.forEach((hz, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.12; o.frequency.value = hz; g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.12); }); } catch {} };
  const time = ms => `${ms / 60000 | 0}:${String((ms / 1000 | 0) % 60).padStart(2, '0')}`;
  const info = () => { if (!st) return; const c = st.clock && st.clock.map((t, i) => time(Math.max(0, t - (!st.over && i === (st.turn === 'w' ? 0 : 1) ? Date.now() - got : 0))));
    const lost = up => { const left = st.cells.filter(p => p && (p === p.toUpperCase()) === up).length; return (st.kind === 'chess' ? 16 : 12) - left; };
    extra.textContent = `Urilgan: oq ${lost(true)}, qora ${lost(false)}   ` + (c ? `⏱ oq ${c[0]} | qora ${c[1]}   ` : '') + st.log.slice(-8).join('  '); };
  setInterval(info, 500);
  const G = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  function draw() {
    const flip = (st.side === 1) !== flipped;
    board.replaceChildren(...Array.from({ length: 64 }, (_, n) => {
      const i = flip ? 63 - n : n, p = st.cells[i], to = st.moves.some(m => m[0] === sel && m[1] === i);
      const c = el('button', [((i >> 3) + i) % 2 ? 'd' : '', sel === i ? 'sel' : '', to && help ? 'to' : '', st.last.includes(i) ? 'last' : '', st.check && p === (st.turn === 'w' ? 'K' : 'k') ? 'chk' : ''].join(' '));
      c.type = 'button';
      if (p && st.kind === 'chess') { c.textContent = G[p.toLowerCase()] + '\uFE0E'; c.classList.add(p === p.toUpperCase() ? 'w' : 'k'); if (p === p.toUpperCase()) { c.style.color = '#fff'; c.style.textShadow = '0 0 3px #000,0 0 3px #000'; } }
      else if (p) c.append(el('i', p.toLowerCase(), p === p.toUpperCase() ? '★' : ''));
      c.onclick = () => { if (to) { const promo = st.kind === 'chess' && st.cells[sel]?.toLowerCase() === 'p' && (i < 8 || i > 55) ? { f: 'q', r: 'r', o: 'b', t: 'n' }[(prompt('Qaysi dona? f = farzin, r = rux, o = fil, t = ot', 'f') || 'f')[0]] : undefined; send({ type: 'bg-move', from: sel, to: i, promo }); sel = null; } else sel = st.moves.some(m => m[0] === i) ? i : null; draw(); };
      return c;
    }));
  }
  x.onclick = () => { if (st.host && !st.over) { if (confirm('O‘yin to‘xtatilsinmi?')) send({ type: 'bg-stop' }); } else box.hidden = true; };
  window.BG = { on(m) {
    st = m; sel = null; box.hidden = !!m.closed; if (m.closed) return;
    const who = m.names[m.turn === 'w' ? 0 : 1];
    head.textContent = m.over ? m.result : `${m.names[0]} (oq) va ${m.names[1]} (qora). Navbat: ${who}`;
    resign.hidden = m.side < 0 || m.over; got = Date.now();
    const key = m.log.length + ':' + m.over;
    if (key !== seen) { seen = key; if (m.over) beep(523, 659, 784, 1046); else if (m.check) beep(880, 880); else if (m.log.length) beep(/[x:]/.test(m.log.at(-1)) ? 200 : 420); }
    pop.hidden = !m.over;
    if (m.over) { pop.replaceChildren(el('div', '', '🏆 ' + m.result)); if (m.host) { const a = el('button', 'x', 'Qayta o‘ynash'); a.onclick = () => send({ type: 'bg-again' }); pop.firstChild.append(el('br'), a); } }
    info(); draw();
  } };
})();
