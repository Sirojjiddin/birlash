(() => {
  const nav = document.getElementById('sideMenu');
  if (!nav) return;
  // Menyu: logotip o'rniga 3 chiziq
  const brand = nav.querySelector('.sm-brand');
  if (brand) {
    brand.innerHTML = '<button type="button" class="sm-burger" aria-label="Menyuni ochish"><i></i><i></i><i></i></button>';
    brand.firstChild.onclick = e => { e.stopPropagation(); document.getElementById('logoSwap')?.click(); };
  }
  const dlg = document.createElement('dialog');
  dlg.id = 'moreDlg';
  document.body.append(dlg);
  async function openGame(tile) {
    if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
    await window.QUICK_OPEN?.('games', 'O‘yinlar', nav);
    let n = 0;
    const t = setInterval(() => {
      const host = document.getElementById('host');
      if (host && !host.hidden) {
        clearInterval(t);
        document.querySelector('#tabGames .gx-cats button')?.click();   // "Hammasi"
        tile.click();
        setTimeout(() => document.querySelector('#tabGames .gx-panel')?.scrollIntoView({ block: 'center' }), 100);
      } else if (++n > 40) clearInterval(t);
    }, 150);
  }
  function showAll() {
    dlg.innerHTML = '<div class="more-top"><h2>Barcha o‘yinlar</h2><button type="button" aria-label="Yopish">✕</button></div><div class="more-grid"></div>';
    dlg.querySelector('button').onclick = () => dlg.close ? dlg.close() : dlg.removeAttribute('open');
    document.querySelectorAll('#tabGames .gx-tile').forEach(tile => {
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = tile.innerHTML;
      b.onclick = () => openGame(tile);
      dlg.querySelector('.more-grid').append(b);
    });
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  const make = (parent, html, fn, cls) => {
    if (!parent) return;
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = html; if (cls) b.className = cls;
    b.onclick = e => { e.stopPropagation(); fn(); };
    parent.append(b);
  };
  make(nav, '<span class="sm-i">⋯</span><span>More</span>', showAll);
  make(document.querySelector('.bl-nav'), '<i class="mi-i">⋯</i><span>More</span>', showAll, 'host-only');
  make(document.querySelector('.bl-hot .bl-top'), 'More', showAll);
  // Bosh sahifada navbar ko'rinmasa ham tun/kun tugmasi bo'lsin
  make(document.querySelector('.bl-nav'), '<i class="mi-i">◐</i><span>Tun / kun</span>', () => document.getElementById('bxPeriod')?.click());
})();
