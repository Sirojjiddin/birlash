// Receiver: kodni nusxalash, QR, ishtirokchilar, chiqishni tasdiqlash
(() => {
  const head = document.querySelector('#recv .r-head'); if (!head) return;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const code = () => document.getElementById('rCode').textContent.replace(/\D/g, ''), link = () => `${location.origin}/?join=${code()}`;
  const bar = el('div'), copy = el('button', 'chip', '📋 Nusxalash'), qr = el('button', 'chip', '▦ QR'), ppl = el('div', 'mini-acc'), pop = el('div');
  copy.type = qr.type = 'button'; bar.append(copy, ' ', qr); head.append(bar);
  copy.onclick = () => navigator.clipboard?.writeText(link()).then(() => copy.textContent = '✓ Nusxalandi');
  pop.hidden = true; pop.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#000c;display:grid;place-items:center';
  const img = el('img'); img.alt = 'Xona QR kodi'; img.style.cssText = 'width:min(80vw,320px);border-radius:16px';
  pop.append(img); pop.onclick = () => { pop.hidden = true; pop.style.display = 'none'; }; pop.style.display = 'none'; document.body.append(pop);
  qr.onclick = () => { img.src = '/api/qr?text=' + encodeURIComponent(link()); pop.hidden = false; pop.style.display = 'grid'; };
  head.parentNode.append(ppl);
  window.RX = { who(m) { ppl.replaceChildren(el('b', '', `Ishtirokchilar: ${m.names.length}`), ...m.names.slice(0, 30).map(n => el('div', '', `👤 ${n}${n === m.me ? ' (siz)' : ''}`))); } };
  setInterval(() => { if (!document.getElementById('recv').hidden && !document.hidden) send({ type: 'who' }); }, 5000);
  const leave = document.getElementById('recvLeave');
  leave.addEventListener('click', e => { if (!confirm('Xonadan chiqishni tasdiqlaysizmi?')) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
})();
