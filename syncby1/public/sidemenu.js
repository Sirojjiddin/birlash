// Chap menyu: bosilganda xona nomi avtomatik beriladi, xona ochiladi va kerakli bo'lim ko'rsatiladi.
// Xona allaqachon ochiq bo'lsa (yoki saqlangan xonangiz tirik bo'lsa) yangisi yaratilmaydi.
(() => {
  const ITEMS = [
    ['media', 'Media', 'i-file'],
    ['quiz', 'Viktorina', 'i-quiz'],
    ['mic', 'Mikrofon', 'i-functions'],
    ['games', 'O‘yinlar', 'i-chart'],
    ['att', 'Davomat', 'i-attendance'],
  ];

  const nav = document.createElement('nav');
  nav.id = 'sideMenu'; nav.setAttribute('aria-label', 'Tezkor menyu'); nav.hidden = true;
  nav.innerHTML =
    '<div class="sm-brand"><img src="/logo.svg?v=2" alt=""><span>Birlash</span></div>' +
    ITEMS.map(([id, label, ico]) =>
      `<button type="button" data-go="${id}"><span class="sm-i"><svg aria-hidden="true"><use href="#${ico}"/></svg></span><span>${label}</span></button>`).join('') +
    '<div class="sm-divider"></div>' +
    '<button type="button" data-menu="functions"><span class="sm-i"><svg aria-hidden="true"><use href="#i-functions"/></svg></span><span>Funksiyalar</span></button>' +
    '<button type="button" data-menu="participants"><span class="sm-i"><svg aria-hidden="true"><use href="#i-people"/></svg></span><span>Ishtirokchilar</span><b class="sm-count" id="sideMemN">0</b></button>' +
    '<button type="button" data-menu="about"><span class="sm-i"><span aria-hidden="true">ⓘ</span></span><span>Loyiha haqida</span></button>';
  document.querySelector('main').prepend(nav);

  nav.addEventListener('click', e => {
    const menu = e.target.closest('button[data-menu]');
    if (menu) {
      const action = menu.dataset.menu;
      closeMenu();
      if (action === 'functions') document.getElementById('fnBtn')?.click();
      if (action === 'participants') {
        document.getElementById('fnBtn')?.click();
        setTimeout(() => {
          const acc = [...document.querySelectorAll('#drawer .acc')].find(el => el.textContent.includes('Receiverlar'));
          if (acc) acc.open = true;
        }, 30);
      }
      if (action === 'about') document.querySelector('.about-open')?.click();
      if (action === 'period') document.getElementById('bxPeriod')?.click();
      if (action === 'theme') document.getElementById('bxMode')?.click();
      return;
    }
    const b = e.target.closest('button[data-go]');
    if (b && window.QUICK_OPEN) {
      closeMenu();
      window.QUICK_OPEN(b.dataset.go, b.lastElementChild.textContent, nav);
    }
  });

  const trigger = document.getElementById('logoSwap');
  let open = false;
  function buildDashboard() {
    if (!document.body.classList.contains('home-on')) return;
    const center = document.querySelector('#home .home-center');
    if (!center || center.querySelector('.dash-layout')) return;

    const hero = center.querySelector('.hero');
    const cards = center.querySelector('.cards');
    if (hero) hero.classList.add('dash-hero');
    if (cards) cards.classList.add('dash-actions');

    const layout = document.createElement('div');
    layout.className = 'dash-layout';
    layout.innerHTML =
      '<section class="dash-chart card"><div class="dash-card-head"><h2>Device Connection Statistics</h2><div class="dash-tabs"><button class="on">Weekly</button><button>Monthly</button><button>Real-time</button></div></div><div class="dash-chart-area" aria-label="Device connection statistics"><div class="dash-y"><span>80</span><span>60</span><span>40</span><span>20</span><span>0</span></div><svg viewBox="0 0 620 240" preserveAspectRatio="none"><defs><linearGradient id="dashFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7e78d8" stop-opacity=".18"/><stop offset="1" stop-color="#7e78d8" stop-opacity="0"/></linearGradient></defs><g class="dash-grid"><path d="M0 20H620M0 70H620M0 120H620M0 170H620M0 220H620"/></g><path class="dash-area" d="M0 205 C90 180 135 158 205 155 S310 124 390 112 S520 78 620 46 L620 220 L0 220Z"/><path class="dash-line" d="M0 205 C90 180 135 158 205 155 S310 124 390 112 S520 78 620 46"/><path class="dash-line dash-line-alt" d="M0 220 C95 198 150 176 210 170 S330 140 400 128 S530 96 620 72"/><g class="dash-dots"><circle cx="205" cy="155" r="4"/><circle cx="390" cy="112" r="4"/><circle cx="620" cy="46" r="4"/><circle cx="210" cy="170" r="4"/><circle cx="400" cy="128" r="4"/><circle cx="620" cy="72" r="4"/></g></svg><div class="dash-weeks"><span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span></div></div><div class="dash-legend"><span><i class="purple"></i>Active Devices</span><span><i class="blue"></i>Share Screen</span><span><i class="pink"></i>Audio Cast</span><span><i class="orange"></i>Uploaded Files</span></div></section>' +
      '<aside class="dash-content card"><div class="dash-card-head"><h2>Active Shared Content</h2><button type="button">See all (14) ›</button></div><div class="dash-content-list"><button><span class="dash-file purple">♪</span><span><b>Ambient Chill Playlist</b><small>Lo-Fi playing</small></span><i class="dash-wave"></i></button><button><span class="dash-file pink">?</span><span><b>Weekly Tech Quiz</b><small>12 active players</small></span></button><button><span class="dash-file cyan">▣</span><span><b>Birlash screen share</b><small>1080p 60fps</small></span><em>LIVE</em></button><button><span class="dash-file red">PDF</span><span><b>presentation_v2.pdf</b><small>4.2 MB · 12m ago</small></span></button></div></aside>';

    center.appendChild(layout);
  }

  function buildDashboardToolbar() {
    if (!document.body.classList.contains('home-on')) return;
    if (document.querySelector('.dash-topbar')) return;
    const top = document.querySelector('header.top');
    if (!top) return;
    const toolbar = document.createElement('div');
    toolbar.className = 'dash-topbar';
    toolbar.innerHTML =
      '<div class="dash-breadcrumb"><span>Workspace</span><i>›</i><b>Dashboard</b></div>' +
      '<span class="dash-live"><i></i>Live</span>' +
      '<label class="dash-search"><span>⌕</span><input placeholder="Search rooms, files, devices..." aria-label="Search"></label>' +
      '<button class="dash-notify" type="button" aria-label="Notifications">♢<b>3</b></button>' +
      '<button class="dash-connected" type="button">+24 connected</button>' +
      '<button class="dash-profile" type="button"><span>◉</span><i>⌄</i></button>';
    top.prepend(toolbar);
  }

  const originalPaint = paint;
  function setMenu(next) {
    if (next && trigger?.classList.contains('menu-disabled')) return;
    open = !!next;
    nav.hidden = !open && trigger?.classList.contains('menu-disabled');
    nav.classList.toggle('open', open);
    nav.classList.toggle('wt-expanded', open);
    nav.classList.toggle('wt-rail', !open);
    if (trigger) trigger.setAttribute('aria-expanded', String(open));
  }
  function closeMenu() { setMenu(false); }
  if (trigger) {
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('tabindex', '0');
    trigger.setAttribute('aria-label', 'Birlash menyusini ochish');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('click', () => setMenu(!open));
    trigger.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setMenu(!open);
      }
    });
  }
  document.addEventListener('click', e => {
    if (open && !nav.contains(e.target) && !trigger?.contains(e.target)) closeMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open) {
      closeMenu();
      trigger?.focus();
    }
  });

  function paint() {
    const home = document.getElementById('home'), host = document.getElementById('host');
    if (!document.body.classList.contains('home-on')) {
      document.querySelectorAll('.dash-topbar').forEach(el => el.remove());
    }
    const show = (!home.hidden || !host.hidden) && !document.getElementById('goHost').hidden;   // studentga ko'rinmaydi
    if (!show) closeMenu();
    if (trigger) trigger.classList.toggle('menu-disabled', !show);
    document.body.classList.toggle('sm-on', open && show);
    const wtHost = !!host && !host.hidden;
    nav.hidden = !show;
    nav.classList.toggle('wt-rail', !open);
    document.body.classList.toggle('has-rail', show);
    nav.classList.toggle('wt-expanded', open);
    let tab = null;
    if (!host.hidden) { try { tab = sessionStorage.getItem('sc_tab'); } catch {} }
    nav.querySelectorAll('button').forEach(b => {
      if (b.dataset.go === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    const mem = document.getElementById('memN');
    const sideMem = document.getElementById('sideMemN');
    if (sideMem) sideMem.textContent = mem?.textContent || '0';
    const period = document.body.classList.contains('bx-period-day') ? 'day' : 'night';
    const periodText = document.getElementById('sidePeriodText');
    const periodIcon = document.getElementById('sidePeriodIcon');
    if (periodText) periodText.textContent = period === 'day' ? 'Tong rejimi' : 'Kecha rejimi';
    if (periodIcon) periodIcon.textContent = period === 'day' ? '☀' : '☾';
  }
  const mo = new MutationObserver(paint);
  ['home', 'host', 'goHost'].forEach(id => mo.observe(document.getElementById(id), { attributes: true, attributeFilter: ['hidden'] }));
  document.querySelectorAll('#hostTabs .tab').forEach(t => mo.observe(t, { attributes: true, attributeFilter: ['class'] }));
  document.getElementById('qzSub').addEventListener('click', () => setTimeout(paint));
  paint();
})();
