(() => {
  const N = { four: '🔵 To‘rttasi qatorda', five: '⭕ Beshlik', flip: '⚫ Ag‘darish', boxes: '🟦 Katakchalar', pairs: '🃏 Juftini top' };
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const box = el('div', 'mg arc'), head = el('b'), info = el('p'), grid = el('div', 'arc-grid'), x = el('button', 'arc-x', 'Yopish'), stop = el('button', 'arc-x', 'O‘yinni tugatish'), back = el('button', 'arc-back', '🎲 O‘yinga qaytish');
  box.hidden = back.hidden = true; box.append(head, info, grid, x, stop); document.body.append(box, back);
  x.onclick = () => { box.hidden = true; back.hidden = false; };
  back.onclick = () => { box.hidden = false; back.hidden = true; };
  stop.onclick = () => window.send({ type: 'ar-stop' });
  const tab = document.querySelector('#tabGames .game-card');
  if (tab) {
    const list = el('div', 'arc-list');
    for (const [g, n] of Object.entries(N)) { const b = el('button', '', n); b.type = 'button'; b.onclick = () => window.send({ type: 'ar-start', g }); list.append(b); }
    tab.append(list);
  }
  window.AR = { on({ s }) {
    if (!s) { box.hidden = back.hidden = true; return; }
    if (back.hidden) box.hidden = false;
    head.textContent = N[s.g];
    const who = i => (s.names[i] || (i ? '2-o‘yinchi' : '1-o‘yinchi')) + (['four', 'five', 'flip'].includes(s.g) ? (i ? ' 🟡' : ' 🔴') : '');
    info.textContent = (s.win === null ? `Navbat: ${who(s.turn - 1)}` : s.win ? `🏆 G‘olib: ${who(s.win - 1)}` : 'Durang') + (['flip', 'boxes', 'pairs'].includes(s.g) ? `  (${s.score[0]} : ${s.score[1]})` : '');
    stop.hidden = !tab || !tab.offsetParent && !document.querySelector('#host:not([hidden])');
    grid.dataset.g = s.g; grid.style.gridTemplateColumns = s.g === 'boxes' ? '1fr 4fr 1fr 4fr 1fr 4fr 1fr 4fr 1fr' : `repeat(${s.w},1fr)`;
    grid.style.aspectRatio = `${s.w}/${s.h}`;
    grid.replaceChildren(...s.b.map((v, i) => {
      const c = el('button', 'p' + v);
      if (s.g === 'boxes') { const px = i % s.w % 2, py = (i / s.w | 0) % 2; c.className += !px && !py ? ' dot' : px && py ? ' cell' : ' edge'; }
      if (s.g === 'pairs') c.textContent = s.faces[i] || '?';
      c.onclick = () => window.send({ type: 'ar-move', i });
      return c;
    }));
  } };
})();
