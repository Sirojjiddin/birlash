(() => {
  const tab = document.getElementById('tabGames'); if (!tab) return;
  const card = tab.querySelector('.game-card');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  // Katalog: kategoriyalar + o'yin muqovalari
  const wordy = el('div', 'game-item');
  wordy.innerHTML = `<p class="muted">Navbat bilan inglizcha so'z yozing: keyingi so'z oldingisining oxirgi harfidan boshlanadi. So'zlar takrorlanmaydi, ulgurmagan chiqib ketadi.</p>
    <label class="ai-f"><span>Har bir navbat</span><select id="wdDur"><option value="10">10 soniya</option><option value="15" selected>15 soniya</option><option value="20">20 soniya</option><option value="30">30 soniya</option><option value="45">45 soniya</option><option value="60">60 soniya</option></select></label>
    <label class="sw"><span>Inglizcha misol gap ko‘rsatilsin</span><input type="checkbox" class="tg" id="wdEx" checked></label>
    <label class="sw"><span>Transmitter ham o'ynasin</span><input type="checkbox" class="tg" id="wdHost" checked></label>
    <button id="wdGo" class="primary wide">WordY'ni boshlash</button><button type="button" id="wdBot" class="sec wide">🤖 Robot bilan o'ynash</button>`;
  const items = [wordy, ...card.querySelectorAll('.game-item')];
  const meta = [['WordY', 'So‘z', 'Ab', '#6b5cff'], ['Luck o‘yini', 'Omad', '🎰', '#c2417a'], ['Raqamni top', 'Mantiq', '🔢', '#2563a8'], ['Kichik · Katta', 'Mantiq', '↕', '#7a3b9e']];
  card.querySelector('.pn-nav')?.remove(); card.removeAttribute('data-pn');
  const cats = el('div', 'gx-cats'), grid = el('div', 'gx-grid'), panel = el('div', 'gx-panel');
  const tiles = items.map((it, i) => {
    const [name, cat, ico, color] = meta[i];
    it.removeAttribute('data-pane'); it.classList.remove('pn-hide'); it.hidden = true; panel.append(it);
    const b = el('button', 'gx-tile'); b.type = 'button'; b.dataset.cat = cat; b.style.setProperty('--c', color);
    b.append(el('span', 'gx-art', ico), el('b', '', name), el('small', '', cat));
    b.onclick = () => { items.forEach(x => x.hidden = x !== it); tiles.forEach(t => t.setAttribute('aria-pressed', t === b)); panel.scrollIntoView({ block: 'nearest' }); };
    grid.append(b); return b;
  });
  ['Hammasi', 'So‘z', 'Mantiq', 'Omad'].forEach((c, i) => {
    const b = el('button', i ? '' : 'on', c); b.type = 'button';
    b.onclick = () => { [...cats.children].forEach(x => x.classList.toggle('on', x === b)); tiles.forEach(t => t.hidden = i > 0 && t.dataset.cat !== c); };
    cats.append(b);
  });
  card.append(cats, grid, panel);
  wordy.querySelector('#wdBot').onclick = () => send({ type: 'wd-start', bot: true, dur: +document.getElementById('wdDur').value, hostPlays: document.getElementById('wdHost').checked, ex: document.getElementById('wdEx').checked });
  wordy.querySelector('#wdGo').onclick = () => send({ type: 'wd-start', dur: +document.getElementById('wdDur').value, hostPlays: document.getElementById('wdHost').checked, ex: document.getElementById('wdEx').checked });

  // O'yin oynasi (hamma qurilmada)
  const box = el('div', 'wd'); box.hidden = true;
  box.innerHTML = `<div class="wd-in"><header><b>WordY</b><span class="wd-time"></span><button type="button" class="wd-x">Yopish</button></header>
    <div class="wd-players"></div><h3 aria-live="polite"></h3>
    <form><input maxlength="30" lang="en" inputmode="text" enterkeyhint="send" autocorrect="off" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="So‘z"><button class="wd-send" aria-label="Yuborish">➤</button><button type="button" class="wd-hint">💡 Avto so‘z (1 marta)</button></form>
    <p class="wd-msg" role="alert"></p><b class="wd-floors"></b><ol class="tower"></ol></div>`;
  document.body.append(box);
  const q = s => box.querySelector(s), input = q('input');
  let st, end = 0;
  q('.wd-send').onpointerdown = q('.wd-hint').onpointerdown = e => e.preventDefault();   // klaviatura yopilmasin
  // Klaviatura ochilganda oyna ko'rinadigan qismga moslashadi; o'yin paytida chat va emoji paneli yashirinadi
  const vv = window.visualViewport, fit = () => { if (!vv) return; box.style.top = vv.offsetTop + 'px'; box.style.height = vv.height + 'px'; box.style.bottom = 'auto'; box.classList.toggle('kb', vv.height < window.innerHeight - 120); };
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
  new MutationObserver(() => { document.body.classList.toggle('wd-open', !box.hidden); fit(); }).observe(box, { attributes: true, attributeFilter: ['hidden'] });
  const tick = () => {
    if (box.hidden || !st) return;
    const left = Math.max(0, end - Date.now()), live = !st.over && !st.checking;
    q('.wd-time').textContent = live ? Math.ceil(left / 1000) + ' s' : '';
    box.classList.toggle('low', live && left <= 5000);
  };
  setInterval(tick, 200);
  setInterval(() => { if (st && !st.over && !box.hidden && Date.now() > end + 2000) send({ type: 'who', sync: true }); }, 3000);   // qotib qolsa qayta sinxron
  q('form').onsubmit = e => { e.preventDefault(); if (input.value.trim() && st && st.mine && !st.checking) { q('.wd-msg').textContent = ''; send({ type: 'wd-word', word: input.value }); } };
  q('.wd-x').onclick = () => { if (st && !st.over && st.host) { if (window.confirm("O'yin to'xtatilsinmi?")) send({ type: 'wd-stop' }); } else box.hidden = true; };
  q('.wd-hint').onclick = () => send({ type: 'wd-hint' });
  window.WD = {
    no: m => { q('.wd-msg').textContent = m.message; input.select(); },
    on(m) {
      const newWord = !st || st.words.length !== m.words.length || st.turn !== m.turn;
      const sentMine = st && st.mine && (st.words.length !== m.words.length || st.turn !== m.turn);
      st = m; end = Date.now() + m.left; box.hidden = false;
      if (newWord) q('.wd-msg').textContent = '';
      if (sentMine) input.value = '';
      if (m.note) q('.wd-msg').textContent = m.note;
      q('.wd-players').replaceChildren(...m.players.map(p => el('span', p.out ? 'out' : p.n === m.turn ? 'on' : '', `${p.n}: ${p.score} ball, ${p.count} so‘z`)));
      q('h3').textContent = m.over ? (() => { const best = Math.max(...m.players.map(p => p.score)), win = m.players.filter(p => m.winner ? p.n === m.winner : best && p.score === best).map(p => p.n); return win.length ? `🏆 Yutdi: ${win.join(', ')} | Yutqazdi: ${m.players.filter(p => !win.includes(p.n)).map(p => p.n).join(', ') || 'yo‘q'} | Jami ${m.total} so‘z` : 'O‘yin tugadi'; })() : m.checking ? 'AI tekshiryapti…'
        : `${m.total} so‘z yozildi. ${m.mine ? 'Sizning navbatingiz' : m.turn + ' yozyapti'}: ${m.need ? '“' + m.need + '” harfidan' : 'istalgan inglizcha so‘z'}`;
      q('.wd-floors').textContent = `🏗 Bino: ${m.total} qavat`; q('ol').classList.toggle('grew', newWord);
      q('ol').replaceChildren(...m.words.slice().reverse().map(w => { const li = el('li'); li.append(el('b', '', w.w), el('span', '', w.mean), ...(m.ex && w.ex ? [el('em', '', w.ex)] : []), el('small', '', `✍️ ${w.by}, +${w.pts} ball`)); return li; }));
      q('.wd-hint').hidden = !m.hint;
      q('form').hidden = m.over; q('.wd-send').disabled = !m.mine || m.checking;
      q('.wd-hint').hidden = !m.hint || !m.mine;
      input.placeholder = !m.mine ? 'Oldindan yozib turing…' : m.need ? `“${m.need}” bilan boshlanadigan so‘z` : 'Inglizcha so‘z yozing';
      tick();
      if (m.mine && !m.over && !document.activeElement?.closest('.chat')) input.focus({ preventScroll: true });
    },
  };
})();
