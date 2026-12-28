/* Bosh sahifa dashboardi. Mavjud tugma va inputlarni ko'chiradi, mantiq app.js da qoladi. */
(() => {
  const home = document.getElementById('home'), grid = home && home.querySelector('.home-grid');
  if (!grid) return;
  const $ = s => document.querySelector(s);
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const nav = [['', 'Bosh sahifa', 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z'],
    ['join', 'Xonaga kirish', 'M4 11l8-7 8 7v9H4z'],
    ['media', 'Fayllar', 'M3 6h7l2 3h9v10H3z'], ['quiz', 'Viktorina', 'M6 3h12v18H6zM9 8h6m-6 4h6'],
    ['mic', 'Mikrofon', 'M9 4h6v10H9zM5 11a7 7 0 0014 0m-7 7v3'], ['games', 'O‘yinlar', 'M3 8h18v9H3zM7 12h4m-2-2v4m7-2h.1'],
    ['att', 'Davomat', 'M4 5h16v15H4zM4 10h16m-11 5l2 2 4-4'], ['about', 'Loyiha haqida', 'M12 3a9 9 0 100 18 9 9 0 000-18zm0 8v6m0-10h.1']];
  const box = document.createElement('div');
  box.className = 'bl';
  box.innerHTML = `<nav class="bl-nav" aria-label="Menyu"><div class="bl-brand"><img src="/logo.svg?v=2" alt=""><span>Birlash</span></div>${nav.map(([id, t, d]) =>
    `<button type="button" data-bl="${id}" title="${t}" class="${id ? '' : 'on'}${['', 'join', 'about'].includes(id) ? '' : ' host-only'}">${icon(d)}<span>${t}</span></button>`).join('')}</nav>
  <header class="bl-head"><h1>Hamma qurilmada bir vaqtda</h1><p>Musiqa, viktorina va fayllarni bitta xonadagi barcha qurilmalarga ulashing.</p></header>
  <div class="bl-main"><div class="bl-roles">
    <form class="bl-join"><span class="bl-ico">${icon('M12 4v11m-5-5l5 5 5-5M5 20h14')}</span><b>Receiver</b><small>Kod bilan kiring va eshiting yoki ko‘ring</small>
      <div class="bl-row"><input id="blCode" inputmode="numeric" maxlength="6" placeholder="Xona kodi" aria-label="Xona kodi" autocomplete="off"><button type="submit">Xonaga kirish</button></div></form>
  </div>
  <section class="bl-card bl-chart"><div class="bl-top"><h2>Ulangan qurilmalar</h2><div class="bl-tabs"><button type="button" data-days="30">Oylik</button><button type="button" data-days="7" class="on">Haftalik</button></div></div><div id="blChart"></div></section></div>
  <aside class="bl-aside"><section class="bl-card"><h2>Ochiq xonalar</h2><div id="blRooms"></div></section></aside>`;
  grid.append(box);

  const host = $('#goHost');
  host.className = '';
  host.innerHTML = `<span class="bl-ico">${icon('M12 16V5m-5 5l5-5 5 5M5 20h14')}</span><b>Transmitter</b><small>Xona yarating, fayl yuklang, ovoz va ekranni hammaga uzating</small><span class="bl-chips"><span class="go">Xona yaratish +</span><span>Ekran</span><span>Audio</span><span>Fayl</span></span>`;
  box.querySelector('.bl-roles').prepend(host);
  const aside = box.querySelector('.bl-aside');
  if ($('#resume')) aside.append($('#resume'));
  for (const id of ['#homeErr', '#centerBox']) if ($(id)) box.querySelector('.bl-main').append($(id));

  const join = code => {
    $('#goRecv').click();
    if (!code) return;
    $('#codeIn').value = code;
    const box = $('#codeBox'); if (box) box.open = true;
    if (code.length === 6 && $('#nameIn').value.trim()) $('#joinBtn').click(); else $('#nameIn').focus();
  };
  box.querySelector('form').onsubmit = e => { e.preventDefault(); join($('#blCode').value.replace(/\D/g, '')); };
  box.querySelector('.bl-nav').onclick = e => {
    const id = e.target.closest('button')?.dataset.bl;
    if (id === 'join') join('');
    else if (id === 'about') $('.about-open')?.click();
    else if (id) $(`#sideMenu [data-go="${id}"]`)?.click();
  };

  // Statistika: shu brauzerda kuzatilgan haqiqiy ulanishlar (kunlik eng yuqori son)
  const day = t => new Date(t - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const load = () => { try { return JSON.parse(localStorage.getItem('bl_stats')) || {}; } catch { return {}; } };
  let days = 7;
  function draw() {
    const data = load(), el = $('#blChart');
    const keys = Array.from({ length: days }, (_, i) => day(Date.now() - (days - 1 - i) * 864e5));
    const vals = keys.map(k => data[k] || 0), max = Math.max(4, ...vals);
    if (!vals.some(Boolean)) { el.innerHTML = '<p class="bl-empty">Hali ma’lumot yo‘q. Xonaga qurilmalar ulanganda grafik shu yerda paydo bo‘ladi.</p>'; return; }
    const pts = vals.map((v, i) => [36 + i * 550 / (days - 1), 170 - v / max * 150]);
    const line = pts.map(p => p.join(',')).join(' ');
    el.innerHTML = `<svg viewBox="0 0 600 200" role="img" aria-label="Kunlik eng ko‘p ulangan qurilmalar">${[0, .5, 1].map(f => `<line x1="36" x2="590" y1="${170 - f * 150}" y2="${170 - f * 150}" stroke="#e8e9f3"/><text x="4" y="${174 - f * 150}" font-size="11" fill="#62667f">${Math.round(max * f)}</text>`).join('')}<polygon points="36,170 ${line} 586,170" fill="#7c5cff1f"/><polyline points="${line}" fill="none" stroke="#6b46d9" stroke-width="3"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#6b46d9"><title>${keys[i]}: ${vals[i]}</title></circle>`).join('')}<text x="36" y="194" font-size="11" fill="#62667f">${keys[0].slice(5)}</text><text x="590" y="194" font-size="11" fill="#62667f" text-anchor="end">${keys.at(-1).slice(5)}</text></svg>`;
  }
  box.querySelector('.bl-tabs').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    days = +b.dataset.days; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw();
  };
  const mem = $('#memN');
  if (mem) new MutationObserver(() => {
    const n = +mem.textContent, data = load(), k = day(Date.now());
    if (n > (data[k] || 0)) { data[k] = n; try { localStorage.setItem('bl_stats', JSON.stringify(data)); } catch {} draw(); }
  }).observe(mem, { childList: true, characterData: true, subtree: true });

  async function rooms() {
    if (home.hidden || document.hidden) return;
    let list = [];
    try {
      const r = await fetch('/api/rooms?ct=' + encodeURIComponent(window.CENTER_TOKEN?.() || ''), { cache: 'no-store' });
      const j = await r.json(); list = Array.isArray(j) ? j : j.rooms || [];
    } catch {}
    const el = $('#blRooms'); el.textContent = '';
    if (!list.length) { el.innerHTML = '<p class="bl-empty">Hozircha ochiq xona yo‘q. Xona yarating yoki kod bilan kiring.</p>'; return; }
    for (const r of list.slice(0, 5)) {
      const b = document.createElement('button'), s = document.createElement('small');
      b.type = 'button'; b.className = 'bl-room'; b.textContent = r.name || 'Xona'; s.textContent = 'Kod: ' + r.code;
      b.append(s); b.onclick = () => join(String(r.code)); el.append(b);
    }
  }
  draw(); rooms(); setInterval(rooms, 5000);
})();
