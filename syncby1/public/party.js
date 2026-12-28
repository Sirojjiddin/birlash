(() => {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const grid = document.querySelector('.gx-grid'), panel = document.querySelector('.gx-panel');
  if (grid) {
    const panes = [], cats = document.querySelector('.gx-cats');
    grid.addEventListener('click', () => panes.forEach(p => p.hidden = true), true);
    for (const [name, kind, ico, color, info] of [['Mafia', 'mafia', '🕵', '#7f1d3a', 'Kamida 4 kishi'], ['Bunker', 'bunker', '☢', '#4d6b2f', 'Kamida 4 kishi'], ['Krossvord', 'cross', '▦', '#155e75', 'Birga yeching'], ['Shaxmat', 'chess', '♞', '#3f3a36', '2 kishi'], ['Shashka', 'draughts', '⛀', '#8a5a2b', '2 kishi']]) {
      const tile = el('button', 'gx-tile'), pane = el('div', 'game-item'), go = el('button', 'primary wide', name + 'ni boshlash'), lb = el('label', 'sw'), me = el('input', 'tg');
      tile.type = go.type = 'button'; tile.dataset.cat = 'Mantiq'; tile.style.setProperty('--c', color);
      tile.append(el('span', 'gx-art', ico), el('b', '', name), el('small', '', info));
      me.type = 'checkbox'; lb.append(el('span', '', 'Transmitter ham o‘ynasin'), me);
      pane.hidden = true; pane.append(el('p', 'muted', `${name}: ${info}`), lb, go); panes.push(pane); panel.append(pane); grid.append(tile);
      tile.onclick = () => { [...panel.children].forEach(x => x.hidden = x !== pane); grid.querySelectorAll('.gx-tile').forEach(t => t.setAttribute('aria-pressed', t === tile)); };
      go.onclick = () => send({ type: /chess|draughts/.test(kind) ? 'bg-start' : 'pt-start', kind, hostPlays: me.checked });
    }
    cats.addEventListener('click', () => panes.forEach(p => p.hidden = true));
  }
  const box = el('div', 'wd'); box.hidden = true; box.style.overflow = 'auto'; document.body.append(box);
  window.PT = { on(m) {
    box.hidden = !!m.closed; if (m.closed) return;
    const inner = el('div', 'wd-in'), head = el('header'), x = el('button', '', 'Yopish'); inner.style.margin = '0 auto auto';
    x.onclick = () => { if (m.host && !m.over) { if (confirm('O‘yin to‘xtatilsinmi?')) send({ type: 'pt-stop' }); } else box.hidden = true; };
    head.append(el('b', '', m.title), x); inner.append(head, el('h3', '', m.text));
    if (m.grid) {
      const at = m.grid.map(c => c.k.split(',').map(Number)), r0 = Math.min(...at.map(a => a[0])), c0 = Math.min(...at.map(a => a[1])), g = el('div');
      g.style.cssText = `display:grid;gap:2px;grid-template-columns:repeat(${Math.max(...at.map(a => a[1])) - c0 + 1},minmax(0,34px))`;
      const seen = {};
      m.grid.forEach((c, i) => { let d = seen[c.k]; if (!d) { d = seen[c.k] = el('div'); d.style.cssText = `grid-area:${at[i][0] - r0 + 1}/${at[i][1] - c0 + 1};aspect-ratio:1;background:#fff;border:1px solid #5140b3;position:relative;display:grid;place-items:center;font-weight:700`; d.append(el('sup'), el('span')); d.firstChild.style.cssText = 'position:absolute;top:6px;left:2px'; g.append(d); } if (c.n) d.firstChild.textContent = c.n; if (c.ch) d.lastChild.textContent = c.ch; });
      inner.append(g);
    }
    m.lines.forEach(l => inner.append(el('div', '', l)));
    if (m.input) { const f = el('form'), i = el('input'); i.placeholder = '2 qalam'; f.append(i, el('button', '', 'Yuborish')); f.onsubmit = e => { e.preventDefault(); send({ type: 'pt-act', act: i.value }); }; inner.append(f); }
    m.buttons.forEach(b => { const e = el('button', '', (b.on ? '✓ ' : '') + b.label); e.onclick = () => send({ type: 'pt-act', act: b.act }); inner.append(e); });
    if (m.host && !m.over && !m.grid) { const n = el('button', '', 'Keyingi bosqich'); n.onclick = () => send({ type: 'pt-next' }); inner.append(n); }
    box.replaceChildren(inner);
  } };
})();
