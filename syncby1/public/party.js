(() => {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const grid = document.querySelector('.gx-grid'), panel = document.querySelector('.gx-panel');
  if (grid) {
    const panes = [], cats = document.querySelector('.gx-cats');
    grid.addEventListener('click', () => panes.forEach(p => p.hidden = true), true);
    for (const [name, kind, ico, color, info] of [['Mafia', 'mafia', '🕵', '#7f1d3a', 'Kamida 4 kishi'], ['Bunker', 'bunker', '☢', '#4d6b2f', 'Kamida 4 kishi'], ['Krossvord', 'cross', '▦', '#155e75', 'Birga yeching'], ['Who is clever?', 'clever', '🧠', '#5b21b6', '10 ta AI savol'], ['So‘z ustasi', 'meaning', '📚', '#9a3412', 'Inglizcha lug‘at'], ['Sinonim jangi', 'syn', '⚔️', '#1d4ed8', 'Inglizcha sinonim'], ['Krossvord poyga', 'race', '🏁', '#0f766e', '2 jamoa'], ['Shaxmat', 'chess', '♞', '#3f3a36', '2 kishi'], ['Shashka', 'draughts', '⛀', '#8a5a2b', '2 kishi']]) {
      const tile = el('button', 'gx-tile'), pane = el('div', 'game-item'), go = el('button', 'primary wide', name + 'ni boshlash'), lb = el('label', 'sw'), me = el('input', 'tg');
      tile.type = go.type = 'button'; tile.dataset.cat = 'Mantiq'; tile.style.setProperty('--c', color);
      tile.append(el('span', 'gx-art', ico), el('b', '', name), el('small', '', info));
      me.type = 'checkbox'; lb.append(el('span', '', 'Transmitter ham o‘ynasin'), me); lb.hidden = /chess|draughts/.test(kind);
      pane.hidden = true; pane.append(el('p', 'muted', `${name}: ${info}`), lb);
      const f = {}, pick = (k, list) => { const s = el('select'); list.forEach(([v, t]) => s.append(new Option(t, v))); f[k] = s; pane.append(s); };
      if (/cross|race|clever/.test(kind)) { f.topic = el('input'); f.topic.placeholder = 'Mavzu (ixtiyoriy)'; pane.append(f.topic); pick('level', [['easy', 'Oson'], ['mid', 'O‘rta'], ['hard', 'Juda qiyin']]); f.level.value = 'mid'; }
      if (/cross|race/.test(kind)) pick('count', [[5, '5 ta so‘z'], [8, '8 ta so‘z'], [10, '10 ta so‘z'], [12, '12 ta so‘z']]);
      if (/chess|draughts/.test(kind)) pick('min', [[0, 'Vaqtsiz'], [3, '3 daqiqa'], [5, '5 daqiqa'], [10, '10 daqiqa']]);
      pane.append(go);
      if (/chess|draughts/.test(kind)) { const bot = el('button', 'sec wide', 'Kompyuterga qarshi'); bot.type = 'button'; bot.onclick = () => send({ type: 'bg-start', kind, bot: true, hostPlays: true, min: f.min.value }); pane.append(bot); } panes.push(pane); panel.append(pane); grid.append(tile);
      tile.onclick = () => { [...panel.children].forEach(x => x.hidden = x !== pane); grid.querySelectorAll('.gx-tile').forEach(t => t.setAttribute('aria-pressed', t === tile)); };
      go.onclick = () => send({ type: /chess|draughts/.test(kind) ? 'bg-list' : 'pt-start', kind, hostPlays: me.checked, ...Object.fromEntries(Object.entries(f).map(([k, x]) => [k, x.value])) });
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
      g.style.cssText = `display:grid;gap:2px;grid-template-columns:repeat(${Math.max(...at.map(a => a[1])) - c0 + 1},minmax(0,44px));justify-content:center`;
      const solved = n => m.grid.filter(c => c.i === n).every(c => c.ch);
      const nums = [...new Set(m.grid.map(c => c.i))], done = nums.filter(solved).length;
      if (box.pending && done > box.done) { box.clear = true; box.pending = false; } box.done = done;
      if (!nums.includes(box.sel) || solved(box.sel)) box.sel = m.lines.map(l => +(l.match(/^(\d+)\./) || [])[1]).find(n => n && !solved(n)) || 0;
      const seen = {};
      m.grid.forEach((c, i) => { let d = seen[c.k]; if (!d) { d = seen[c.k] = el('div'); d.style.cssText = `grid-area:${at[i][0] - r0 + 1}/${at[i][1] - c0 + 1};aspect-ratio:1;min-height:24px;background:#fff;color:#1e1b4b;-webkit-text-fill-color:#1e1b4b;border:1px solid #5140b3;position:relative;display:grid;place-items:center;font-weight:700`; d.append(el('sup'), el('span')); d.firstChild.style.cssText = 'position:absolute;top:1px;left:2px;font-size:10px;line-height:1'; g.append(d); d.words = []; d.style.cursor = 'pointer'; d.onclick = () => pickWord(d.words[(d.words.indexOf(box.sel) + 1) % d.words.length]); } d.words.push(c.i); if (c.n) d.firstChild.textContent = [d.firstChild.textContent, c.n].filter(Boolean).join(','); if (c.ch) d.lastChild.textContent = c.ch; });
      box.cells = seen; inner.append(g);
    }
    const paint = () => Object.entries(box.cells || {}).forEach(([, d]) => d.style.background = d.words.includes(box.sel) ? '#fde047' : '#fff');
    function pickWord(n) { if (!m.input) return; box.sel = n; paint(); showQ(); box.querySelector('form input')?.focus(); }
    function showQ() { const q = box.querySelector('.cw-q'); if (q) q.textContent = m.lines.find(l => l.startsWith(box.sel + '.')) || 'Savolni tanlang'; box.querySelectorAll('.cw-clue').forEach(d => d.classList.toggle('on', +d.dataset.n === box.sel)); }
    if (m.quiz) {                                  // viktorina uslubi: taymer, rangli plitalar, podium
      clearInterval(box.t); const tm = el('b'), end = Date.now() + m.ms, tick = () => tm.textContent = m.over ? '' : Math.ceil(Math.max(0, end - Date.now()) / 1000) + ' s'; tick(); box.t = setInterval(tick, 250);
      tm.style.fontSize = '40px'; const g = el('div'); g.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px';
      m.buttons.forEach((b, i) => { const e = el('button', '', ['▲ ', '◆ ', '● ', '■ '][i] + b.label); e.style.cssText = `background:${['#e21b3c', '#1368ce', '#b7791f', '#26890c'][i]};min-height:110px;font-size:19px;opacity:${m.buttons.some(x => x.on) && !b.on ? 0.4 : 1}`; e.onclick = () => send({ type: 'pt-act', act: b.act }); g.append(e); });
      inner.append(tm, g, ...m.lines.map((l, i) => el('div', '', (m.over && ['🥇 ', '🥈 ', '🥉 '][i] || '') + l)));
      if (m.host && !m.over) { const n = el('button', '', 'Keyingi savol'); n.onclick = () => send({ type: 'pt-next' }); inner.append(n); }
      return box.replaceChildren(inner);
    }
    if (m.lobby) {
      m.lobby.teams.forEach((t, k) => { if (!m.host) return; const i = el('input'); i.value = t; i.maxLength = 20; i.onchange = () => send({ type: 'pt-name', team: k, name: i.value }); inner.append(i); });
      m.lobby.players.forEach((p, n) => { const row = el('label', '', p.name + ' '), s = el('select'); m.lobby.teams.forEach((t, k) => s.append(new Option(t, k))); s.value = p.team; s.disabled = !m.host && !p.mine; s.onchange = () => send({ type: 'pt-team', i: n, team: +s.value }); row.append(s); inner.append(row); });
      if (m.host) for (const [label, msg] of [['+ Jamoa qo‘shish', { type: 'pt-name', team: m.lobby.teams.length }], ['Poygani boshlash', { type: 'pt-begin' }]]) { const b = el('button', '', label); b.onclick = () => send(msg); inner.append(b); }
      return box.replaceChildren(inner);
    }
    if (m.help) {
      const q = el('button', '', '❓ Qanday yoziladi'), t = el('div', '', 'Savol raqami va javobni yozing, masalan: 2 qalam. So‘ng "Yuborish"ni bosing. Katak yoki savol ustiga bossangiz, faqat javobni yozsangiz bo‘ladi. Apostrofsiz yozing. → yotiq, ↓ tik.');
      t.hidden = !box.help; q.onclick = () => { t.hidden = !(box.help = t.hidden); }; inner.append(q, t);
      m.board.forEach(l => inner.append(el('b', '', l)));
    }
    m.lines.forEach(l => { const d = el('div', m.grid ? '' : /^(Rolingiz|Kartangiz)/.test(l) ? 'pt-me' : 'pt-line', l), n = l.match(/^(\d+)\./); if (n && m.grid) { d.className = 'cw-clue' + (m.grid.some(c => c.i === +n[1] && !c.ch) ? '' : ' done'); d.dataset.n = n[1]; }
      if (n && m.input) { d.style.cursor = 'pointer'; d.onclick = () => pickWord(+n[1]); } inner.append(d); });
    const old = box.querySelector('form input'), draft = box.clear ? '' : old?.value || '', typing = old && document.activeElement === old;
    box.clear = false;
    const dock = m.input ? el('div', 'cw-dock') : null;
    if (dock) { const f = el('form'), i = el('input'), ok = el('button', '', 'Yuborish');
      i.placeholder = 'Javobni yozing'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocorrect', 'off'); i.setAttribute('autocapitalize', 'characters'); i.enterKeyHint = 'send'; i.value = draft;
      ok.onpointerdown = e => e.preventDefault();
      f.onsubmit = e => { e.preventDefault(); const v = i.value.trim(); if (!v) return; box.pending = true; send({ type: 'pt-act', act: /^\d/.test(v) || !box.sel ? v : `${box.sel} ${v}` }); i.select(); };
      f.append(i, ok); if (m.grid) dock.append(el('div', 'cw-q')); dock.append(f); inner.append(dock); }
    m.buttons.forEach(b => { const e = el('button', b.on ? 'pt-vote on' : 'pt-vote', (b.on ? '✓ ' : '') + b.label); e.onclick = () => send({ type: 'pt-act', act: b.act }); inner.append(e); });
    if (m.host && !m.over && !m.grid && m.title !== 'Krossvord') { const n = el('button', '', 'Keyingi bosqich'); n.onclick = () => send({ type: 'pt-next' }); inner.append(n); }
    const prev = box.querySelector('.wd-in > .cw-dock');
    if (prev && dock) {   // yozish maydoni joyida qoladi: klaviatura yopilmaydi, matn o‘chmaydi
      const host = prev.parentNode, kids = [...inner.children], at = kids.indexOf(dock);
      [...host.children].forEach(c => c !== prev && c.remove());
      prev.before(...kids.slice(0, at)); prev.after(...kids.slice(at + 1));
      if (!draft) prev.querySelector('input').value = '';
    } else { box.replaceChildren(inner); if (typing) box.querySelector('form input')?.focus(); }
    paint(); showQ();
  } };
})();
