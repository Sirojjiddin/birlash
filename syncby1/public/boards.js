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
  const bar = el('div', 'bg-start'), me = el('input'), label = el('label');
  me.type = 'checkbox'; label.append(me, ' Transmitter ham o‘ynasin');
  for (const [kind, name] of [['chess', '♞ Shaxmat'], ['draughts', '⛀ Shashka']]) {
    const b = el('button', 'primary', name); b.type = 'button'; b.onclick = () => send({ type: 'bg-start', kind, hostPlays: me.checked }); bar.append(b);
  }
  bar.append(label); tab.append(bar);
  const box = el('div', 'bg'), head = el('b'), board = el('div', 'bg-b'), x = el('button', 'x', 'Yopish');
  box.hidden = true; box.append(head, board, x); document.body.append(box);
  let st, sel = null;
  const G = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  function draw() {
    const flip = st.side === 1;
    board.replaceChildren(...Array.from({ length: 64 }, (_, n) => {
      const i = flip ? 63 - n : n, p = st.cells[i], to = st.moves.some(m => m[0] === sel && m[1] === i);
      const c = el('button', [((i >> 3) + i) % 2 ? 'd' : '', sel === i ? 'sel' : '', to ? 'to' : ''].join(' '));
      c.type = 'button';
      if (p && st.kind === 'chess') { c.textContent = G[p.toLowerCase()] + '\uFE0E'; if (p === p.toUpperCase()) { c.style.color = '#fff'; c.style.textShadow = '0 0 3px #000,0 0 3px #000'; } }
      else if (p) c.append(el('i', p.toLowerCase(), p === p.toUpperCase() ? '★' : ''));
      c.onclick = () => { if (to) { send({ type: 'bg-move', from: sel, to: i }); sel = null; } else sel = st.moves.some(m => m[0] === i) ? i : null; draw(); };
      return c;
    }));
  }
  x.onclick = () => { if (st.host && !st.over) { if (confirm('O‘yin to‘xtatilsinmi?')) send({ type: 'bg-stop' }); } else box.hidden = true; };
  window.BG = { on(m) {
    st = m; sel = null; box.hidden = !!m.closed; if (m.closed) return;
    const who = m.names[m.turn === 'w' ? 0 : 1];
    head.textContent = m.over ? m.result : `${m.names[0]} (oq) va ${m.names[1]} (qora). Navbat: ${who}`;
    draw();
  } };
})();
