/* Qo'llanmalar katalogi: filtr, dars sahifasi, progress, Ctrl/⌘+E qidiruv, yuqori kontrast.
   Mavjud mantiqqa tegmaydi: xona va bo'limlarni app.js dagi tugmalar orqali ochadi. */
(() => {
  'use strict';
  const bl = document.querySelector('#home .bl'), nav = bl && bl.querySelector('.bl-nav');
  if (!nav) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  const T = 'Ustoz', R = 'O‘quvchi', L1 = 'Boshlang‘ich', L2 = 'O‘rta', L3 = 'Yuqori';
  // open: ilovadagi bo'lim (media/quiz/ai/mic/games/att), 'recv' — xonaga kirish, 'host' — xona yaratish
  const C = [
    ['xona', 'Xona yaratish', 'Transmitter bo‘lib xona oching va kod ulashing.', 'Boshlash', [T], L1, 'host',
      ['Bosh sahifada «Transmitter» kartasini bosing.', 'Xonaga nom bering.', 'Ekrandagi 6 xonali kod yoki QR’ni o‘quvchilarga ko‘rsating.']],
    ['kirish', 'Xonaga kirish', '6 xonali kod yoki QR bilan qo‘shiling.', 'Boshlash', [R], L1, 'recv',
      ['«Receiver» kartasiga xona kodini yozing.', 'Ismingizni kiriting.', '«Qo‘shilish» tugmasini bosing — telefon ovozga shundan keyin ruxsat beradi.']],
    ['fayl', 'Fayl va musiqa ulashish', 'Audio yoki videoni hamma qurilmada bir vaqtda chaling.', 'Fayl va efir', [T], L1, 'media',
      ['«Media» bo‘limini oching.', 'Fayl yuklang (7 GB gacha) yoki havola qo‘shing.', '▶ bosing — hamma qurilmada birga boshlanadi.']],
    ['youtube', 'YouTube’ni sinxron ko‘rish', 'Havola qo‘shing, video hammada birga ijro etiladi.', 'Fayl va efir', [T], L1, 'media',
      ['«Media» bo‘limini oching.', '«Havola» maydoniga YouTube manzilini qo‘ying va «Qo‘shish»ni bosing.', '▶ bosing.']],
    ['mikrofon', 'Mikrofon orqali gapirish', 'Ovozingizni barcha qurilmalarga uzating.', 'Fayl va efir', [T], L2, 'mic',
      ['Sahifa HTTPS yoki localhost orqali ochilganini tekshiring.', '«Mikrofon» bo‘limida «Mikrofonni yoqish»ni bosing.', 'Brauzer so‘raganda ruxsat bering. Gapirganda musiqa avtomatik pasayadi.']],
    ['viktorina', 'Birinchi viktorinangiz', 'Savol tuzing va o‘yinni boshlang.', 'Viktorina', [T], L1, 'quiz',
      ['«Viktorina» bo‘limida «Savol qo‘shish»ni bosing.', 'Variantlarni yozing va to‘g‘ri javobni belgilang.', '«O‘yinni boshlash»ni bosing.']],
    ['import', 'Savollarni fayldan yuklash', 'Word, Excel yoki CSV’dan tayyor savollarni oling.', 'Viktorina', [T], L2, 'quiz',
      ['«Excel shablon» yoki «CSV shablon»ni yuklab oling.', 'Savollarni to‘ldiring.', '«Kompyuterdan fayl tanlash» orqali yuklang va tekshiring.']],
    ['ai', 'AI bilan savol tuzish', 'Mavzu bering, savollarni AI tuzadi.', 'Viktorina', [T], L2, 'ai',
      ['«AI Quiz» bo‘limini oching.', 'Mavzu va savollar sonini tanlang.', '«AI bilan boshlash»ni bosing. Serverda AI kaliti sozlangan bo‘lishi kerak.']],
    ['javob', 'Viktorinada qatnashish', 'Tez va to‘g‘ri javob berib ball to‘plang.', 'Viktorina', [R], L1, 'recv',
      ['Ustozning xonasiga kiring.', 'Savol chiqqanda rangli plitalardan birini bosing.', 'Tezroq to‘g‘ri javob ko‘proq ball beradi.']],
    ['oyinlar', 'O‘yinlar va Luck g‘ildiragi', 'Tez bos, Tap-poyga, raqamni top va g‘ildirak.', 'O‘yinlar', [T, R], L1, 'games',
      ['Ustoz «O‘yinlar» bo‘limida o‘yinni tanlaydi.', 'Boshlash tugmasini bosadi (g‘ildirak uchun kamida 2 ta o‘quvchi kerak).', 'O‘quvchilar o‘z telefonidan qatnashadi.']],
    ['ruxsat', 'Xonani boshqarish', 'Kim kirishi va nima qila olishini belgilang.', 'Boshqaruv', [T], L2, 'host',
      ['Xonada «Funksiyalar» menyusini oching.', '«Ruxsatlar» bo‘limiga kiring.', 'Masalan, «Qabul qilish rejimi»ni yoqib, yangi o‘quvchini o‘zingiz qabul qiling.']],
    ['davomat', 'Davomat olish', 'Ro‘yxat yuklang va kelganlarni belgilang.', 'Boshqaruv', [T], L2, 'att',
      ['«Davomat» bo‘limini oching.', 'Excel / CSV / Word ro‘yxat yuklang yoki ro‘yxatsiz boshlang.', 'Kelganlarni belgilab, hisobotni yuklab oling.']],
    ['server', 'Internet orqali ishlatish', 'Serverni hostingga joylab, har qayerdan ulaning.', 'Boshqaruv', [T], L3, '',
      ['Loyihani GitHub’ga yuklang.', 'Render yoki Railway’da Web Service yarating: build «npm install», start «npm start».', 'Berilgan https manzilni o‘quvchilarga ulashing.']],
  ].map(([id, t, d, topic, roles, level, open, steps]) => ({ id, t, d, topic, roles, level, open, steps }));
  const GROUPS = [['topic', 'Mavzu', ['Boshlash', 'Fayl va efir', 'Viktorina', 'O‘yinlar', 'Boshqaruv']], ['role', 'Rol', [T, R]], ['level', 'Daraja', [L1, L2, L3]]];
  const has = (c, k, v) => k === 'role' ? c.roles.includes(v) : c[k] === v;
  const sel = { topic: new Set(), role: new Set(), level: new Set() };
  let done = new Set(); try { done = new Set(JSON.parse(get('bl_done')) || []); } catch {}
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  const view = el('section', 'bl-cat'); view.hidden = true;
  view.innerHTML = `<div class="ct-bar"><button type="button" class="ct-search">Qidirish <kbd>${/Mac|iP/.test(navigator.platform) ? '⌘' : 'Ctrl '}E</kbd></button>
      <div class="ct-theme" role="group" aria-label="Ko‘rinish"><button type="button" data-theme="day">Kun</button><button type="button" data-theme="night">Tun</button><button type="button" data-theme="hc">Kontrast</button></div></div>
    <div class="ct-list"><div class="ct-title"><h2 tabindex="-1">Kurslar</h2><p class="bl-empty ct-count" role="status"></p></div>
      <div class="ct-cols"><details class="ct-filter"><summary>Filtrlar</summary><form>${GROUPS.map(([k, name, vals]) => `<fieldset><legend>${name}</legend>${vals.map(v =>
        `<label><input type="checkbox" name="${k}" value="${v}"><span>${v}</span><small>${C.filter(c => has(c, k, v)).length}</small></label>`).join('')}</fieldset>`).join('')}
        <button type="reset">Tozalash</button></form></details>
      <div><div class="ct-grid"></div><div class="ct-none" hidden><p>Bu filtrlar bo‘yicha dars topilmadi.</p><button type="button">Filtrni tozalash</button></div></div></div></div>
    <article class="ct-lesson" hidden></article>`;
  bl.append(view);
  const list = $('.ct-list', view), lesson = $('.ct-lesson', view), form = $('form', view), filter = $('.ct-filter', view);
  filter.open = matchMedia('(min-width:901px)').matches;

  function card(c) {
    const a = el('a', 'ct-card'); a.href = '#kurslar/' + c.id;
    const meta = el('span', 'ct-meta');
    meta.append(el('span', '', c.level), el('span', '', c.steps.length + ' qadam'));
    if (done.has(c.id)) meta.append(el('span', 'ct-ok', '✓ O‘rganildi'));
    a.append(el('b', '', c.t), el('small', '', c.d), meta);
    return a;
  }
  function render() {
    const found = C.filter(c => GROUPS.every(([k]) => !sel[k].size || [...sel[k]].some(v => has(c, k, v))));
    $('.ct-grid', view).replaceChildren(...found.map(card));
    $('.ct-none', view).hidden = !!found.length;
    $('.ct-count', view).textContent = `${found.length} ta dars · ${C.filter(c => done.has(c.id)).length}/${C.length} o‘rganildi`;
  }
  const read = () => { GROUPS.forEach(([k]) => { sel[k] = new Set($$(`[name=${k}]:checked`, form).map(i => i.value)); }); render(); };
  form.onchange = read;
  form.onsubmit = e => e.preventDefault();
  form.onreset = () => setTimeout(read);
  $('.ct-none button', view).onclick = () => form.reset();

  const hostOff = () => { const h = $('#goHost'); return !h || h.hidden; };
  function launch(c) {
    leave();
    if (c.open === 'recv') { $('#goRecv').click(); return; }
    if (c.open === 'host') { $('#goHost').click(); return; }
    const menu = $('#sideMenu');
    if (menu) window.QUICK_OPEN?.(c.open, c.t, menu);
  }
  function showLesson(c) {
    const back = el('a', 'ct-back', '← Barcha kurslar'); back.href = '#kurslar';
    const steps = el('ol'); c.steps.forEach(s => steps.append(el('li', '', s)));
    const row = el('div', 'ct-actions');
    if (c.open && (c.open === 'recv' || (!hostOff() && c.roles.includes(T)))) {
      const go = el('button', 'ct-go', 'Ilovada ochish'); go.type = 'button'; go.onclick = () => launch(c); row.append(go);
    }
    const mark = el('button'); mark.type = 'button';
    const label = () => { mark.textContent = done.has(c.id) ? '✓ O‘rganildi' : 'O‘rgandim deb belgilash'; mark.setAttribute('aria-pressed', done.has(c.id)); };
    mark.onclick = () => { done.has(c.id) ? done.delete(c.id) : done.add(c.id); put('bl_done', JSON.stringify([...done])); label(); render(); };
    label(); row.append(mark);
    const next = C[C.indexOf(c) + 1];
    const h = el('h2', '', c.t); h.tabIndex = -1;
    lesson.replaceChildren(back, h, el('p', 'bl-empty', `${c.topic} · ${c.roles.join(', ')} · ${c.level}`), el('p', '', c.d), steps, row);
    if (next) { const n = el('a', 'ct-next', 'Keyingi dars: ' + next.t + ' →'); n.href = '#kurslar/' + next.id; lesson.append(n); }
  }

  const link = el('button'); link.type = 'button'; link.title = 'Kurslar';
  link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h6a3 3 0 013 3v12a3 3 0 00-3-2H3zm18 0h-6a3 3 0 00-3 3v12a3 3 0 013-2h6z"/></svg><span>Kurslar</span>';
  $('[data-bl=""]', nav).after(link);
  const homeBtn = $('[data-bl=""]', nav);
  function route() {
    const m = /^#kurslar(?:\/(\w+))?$/.exec(location.hash), c = m && C.find(x => x.id === m[1]);
    view.hidden = !m; bl.classList.toggle('cat-on', !!m);
    link.classList.toggle('on', !!m); homeBtn.classList.toggle('on', !m);
    if (!m) return;
    list.hidden = !!c; lesson.hidden = !c;
    if (c) showLesson(c); else render();
    $('h2', c ? lesson : list).focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  const go = h => { if (location.hash === h) route(); else location.hash = h; };
  const leave = () => { if (location.hash.startsWith('#kurslar')) { history.replaceState(null, '', location.pathname + location.search); route(); } };
  link.onclick = e => { e.stopPropagation(); go('#kurslar'); };
  homeBtn.addEventListener('click', leave);
  addEventListener('hashchange', route);

  // Qidiruv oynasi
  const dlg = el('dialog'); dlg.id = 'ctFind'; dlg.setAttribute('aria-label', 'Darslarni qidirish');
  dlg.innerHTML = '<div class="ct-find-top"><input type="search" placeholder="Dars qidirish…" aria-label="Dars qidirish" autocomplete="off"><button type="button">Esc</button></div><div class="ct-results"></div>';
  document.body.append(dlg);
  const q = $('input', dlg), results = $('.ct-results', dlg);
  const norm = s => s.toLowerCase().replace(/[‘’ʻʼ'`]/g, '');
  function search() {
    const n = norm(q.value.trim());
    const found = C.filter(c => norm([c.t, c.d, c.topic, ...c.steps].join(' ')).includes(n));
    results.replaceChildren(...found.map(c => { const a = card(c); a.onclick = () => dlg.close(); return a; }));
    if (!found.length) results.append(el('p', 'bl-empty', 'Hech narsa topilmadi.'));
  }
  const openFind = () => { if (dlg.open) return; q.value = ''; search(); dlg.showModal(); q.focus(); };
  q.oninput = search;
  q.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); dlg.close(); } else if (e.key === 'Enter') { e.preventDefault(); results.querySelector('a')?.click(); } };
  $('button', dlg).onclick = () => dlg.close();
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  $('.ct-search', view).onclick = openFind;
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.code === 'KeyE' && document.body.classList.contains('home-on')) { e.preventDefault(); openFind(); }
  });

  // Ko'rinish: kun / tun (mavjud #bxPeriod) va yuqori kontrast
  const isDay = () => document.body.classList.contains('bx-period-day');
  function paintTheme() {
    const now = document.body.classList.contains('hc') ? 'hc' : isDay() ? 'day' : 'night';
    $$('[data-theme]', view).forEach(b => b.setAttribute('aria-pressed', b.dataset.theme === now));
  }
  $('.ct-theme', view).onclick = e => {
    const t = e.target.closest('button')?.dataset.theme; if (!t) return;
    document.body.classList.toggle('hc', t === 'hc'); put('bl_hc', t === 'hc' ? '1' : '0');
    if (t !== 'hc' && isDay() !== (t === 'day')) $('#bxPeriod')?.click();
    paintTheme();
  };
  if (get('bl_hc') === '1') document.body.classList.add('hc');
  new MutationObserver(paintTheme).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  paintTheme();
  route();
})();
