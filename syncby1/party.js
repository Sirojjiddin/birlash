// Mafia, Bunker, Krossvord: har o'yinchiga o'z ekrani serverdan yuboriladi.
const mix = a => [...a].sort(() => Math.random() - 0.5), any = a => a[Math.random() * a.length | 0];
const CARDS = { Kasb: ['Shifokor', 'Oshpaz', 'Muhandis', 'Fermer', 'O‘qituvchi', 'Bloger', 'Elektrik', 'Rassom', 'Harbiy', 'Dasturchi'], Yosh: [8, 17, 24, 31, 45, 58, 72], 'Sog‘liq': ['Sog‘lom', 'Ko‘zi xira', 'Allergiyasi bor', 'Oyog‘i singan', 'Juda chidamli', 'Uyqusizlik'], Hobbi: ['Bog‘dorchilik', 'Baliq ovi', 'Shaxmat', 'Tikuvchilik', 'Radio yig‘ish', 'Qo‘shiq'], Buyum: ['Dori qutisi', 'Urug‘lar', 'Asboblar', 'Gitara', 'Suv filtri', 'Xarita', 'Fonar'] };
const WORDS = [['KITOB', 'Varaqlab o‘qiladi'], ['QALAM', 'Yozuv quroli'], ['MAKTAB', 'Bilim maskani'], ['DARYO', 'Oqar suv'], ['QUYOSH', 'Kunduzi nur sochadi'], ['BAHOR', 'Gullar fasli'], ['OLMA', 'Nyuton boshiga tushgan meva'], ['TARVUZ', 'Yozgi katta poliz mahsuli'], ['SHAHAR', 'Qishloqdan katta'], ['ASAL', 'Ari mahsuli'], ['BALIQ', 'Suvda suzadi'], ['KALIT', 'Qulfni ochadi']];
function crossword() {
  const g = {}, list = [];
  const fits = (w, r, c, d) => { let hit = 0; const dr = d, dc = 1 - d;
    if (g[[r - dr, c - dc]] || g[[r + dr * w.length, c + dc * w.length]]) return false;
    for (let i = 0; i < w.length; i++) { const y = r + dr * i, x = c + dc * i, v = g[[y, x]];
      if (v) { if (v !== w[i]) return false; hit++; } else if (g[[y + dc, x + dr]] || g[[y - dc, x - dr]]) return false; }
    return hit === 1 || !list.length; };
  for (const [w, clue] of mix(WORDS)) {
    let at = list.length ? null : [0, 0, 0];
    for (const [k, v] of Object.entries(g)) for (let i = 0; i < w.length && !at; i++) if (w[i] === v) { const [r, c] = k.split(',').map(Number); for (const d of [0, 1]) if (!at && fits(w, r - d * i, c - (1 - d) * i, d)) at = [r - d * i, c - (1 - d) * i, d]; }
    if (!at || list.length >= 8) continue;
    const [r, c, d] = at, cells = [...w].map((ch, i) => { const k = [r + d * i, c + (1 - d) * i]; g[k] = ch; return k.join(); });
    list.push({ w, clue, cells, d, by: null });
  }
  return list;
}
module.exports = ({ send, everyone }) => {
  const tok = (room, ws) => ws === room.host ? 'host' : ws.ctx.tok;
  const alive = g => g.p.filter(p => !p.out);
  function view(g, me, host) {
    const v = { title: g.title, text: g.msg, lines: [], buttons: [], over: g.over, host };
    const vote = (label, list) => list.forEach(p => v.buttons.push({ label: `${label} ${p.name}`, act: p.tok, on: g.acts[me.tok] === p.tok }));
    if (g.kind === 'cross') {
      v.lines = g.words.map((w, i) => `${i + 1}. (${w.d ? '↓' : '→'}, ${w.w.length} harf) ${w.clue}${w.by ? ' ✅ ' + w.by : ''}`);
      v.grid = g.words.flatMap((w, i) => w.cells.map((k, j) => ({ k, ch: w.by ? w.w[j] : '', n: j ? '' : i + 1 })));
      v.input = !!me && !g.over; return v;
    }
    v.lines = g.p.map(p => `${p.out ? '💀' : '🙂'} ${p.name}${g.kind === 'bunker' ? ': ' + Object.keys(CARDS).slice(0, p.shown).map(k => p.card[k]).join(', ') : ''}${g.over && p.role ? ' (' + p.role + ')' : ''}`);
    if (!me) return v;
    if (g.kind === 'mafia') v.lines.unshift(`Rolingiz: ${me.role}${me.role === 'Mafia' ? ' (sheriklar: ' + g.p.filter(p => p.role === 'Mafia').map(p => p.name).join(', ') + ')' : ''}`, me.info || '');
    else v.lines.unshift('Kartangiz: ' + Object.entries(me.card).map(e => e.join(': ')).join(' · '));
    if (g.over || me.out) return v;
    const others = alive(g).filter(p => p !== me);
    if (g.kind === 'bunker') vote('Chiqarish:', others);
    else if (g.night) { if (me.role === 'Mafia') vote('O‘ldirish:', others.filter(p => p.role !== 'Mafia')); if (me.role === 'Doktor') vote('Davolash:', alive(g)); if (me.role === 'Komissar') vote('Tekshirish:', others); }
    else vote('Ovoz:', others);
    return v;
  }
  const push = (room, g) => everyone(room).forEach(ws => send(ws, { type: 'pt', ...view(g, g.p.find(p => p.tok === tok(room, ws)), ws === room.host) }));
  const top = (g, voters) => { const n = {}; voters.forEach(p => { const t = g.acts[p.tok]; if (t) n[t] = (n[t] || 0) + 1; }); const s = Object.entries(n).sort((a, b) => b[1] - a[1]); return s[0] && (!s[1] || s[0][1] > s[1][1]) ? g.p.find(p => p.tok === s[0][0]) : null; };
  function resolve(g) {
    if (g.kind === 'mafia' && g.night) {
      const hit = top(g, alive(g).filter(p => p.role === 'Mafia')), doc = alive(g).find(p => p.role === 'Doktor'), cop = alive(g).find(p => p.role === 'Komissar');
      const t = cop && g.p.find(p => p.tok === g.acts[cop.tok]); if (t) cop.info = `${t.name}: ${t.role === 'Mafia' ? 'MAFIA' : 'mafia emas'}`;
      if (hit && g.acts[doc?.tok] !== hit.tok) { hit.out = true; g.msg = `Tong otdi. ${hit.name} o‘ldirildi. Ovoz bering.`; } else g.msg = 'Tong otdi. Hech kim o‘lmadi. Ovoz bering.';
      g.night = false;
    } else {
      const out = top(g, alive(g)); if (out) out.out = true;
      g.msg = out ? `${out.name} chiqarildi.` : 'Ovozlar teng, hech kim chiqmadi.';
      if (g.kind === 'mafia') { g.night = true; g.msg += ' Tun boshlandi.'; }
      else { g.p.forEach(p => p.shown++); if (alive(g).length <= g.seats) { g.over = true; g.msg = 'Bunkerga kirganlar: ' + alive(g).map(p => p.name).join(', '); } }
    }
    g.acts = {};
    if (g.kind === 'mafia') { const m = alive(g).filter(p => p.role === 'Mafia').length;
      if (!m || m * 2 >= alive(g).length) { g.over = true; g.msg = m ? 'Mafia yutdi!' : 'Tinch aholi yutdi!'; } }
  }
  return (room, ws, m) => {
    const host = ws === room.host, g = room.pt;
    if (m.type === 'pt-start' && host) {
      const list = [...room.clients].filter(c => c.ctx).map(c => ({ tok: c.ctx.tok, name: c.ctx.name || 'O‘yinchi' }));
      if (m.hostPlays) list.push({ tok: 'host', name: 'Transmitter' });
      const min = m.kind === 'cross' ? 1 : 4;
      if (list.length < min) return send(ws, { type: 'notice', message: `Kamida ${min} ta o‘yinchi kerak` });
      const n = room.pt = { kind: m.kind, p: mix(list), acts: {}, over: false };
      if (m.kind === 'cross') Object.assign(n, { title: 'Krossvord', msg: 'Raqam va javobni yozing, masalan: 2 qalam', words: crossword() });
      else if (m.kind === 'bunker') { n.seats = Math.floor(list.length / 2); n.p.forEach(p => { p.shown = 1; p.card = Object.fromEntries(Object.entries(CARDS).map(([k, a]) => [k, any(a)])); });
        Object.assign(n, { title: 'Bunker', msg: `${any(['Yadro urushi', 'Pandemiya', 'Butun dunyo toshqini', 'Asteroid'])}! Bunkerda ${n.seats} ta joy. Muhokama qiling va ovoz bering.` }); }
      else { const roles = [...Array(Math.max(1, list.length / 4 | 0)).fill('Mafia'), 'Doktor', 'Komissar']; n.p.forEach((p, i) => p.role = roles[i] || 'Tinch aholi'); Object.assign(n, { kind: 'mafia', title: 'Mafia', msg: 'Tun boshlandi.', night: true }); }
      return push(room, n);
    }
    if (!g) return;
    if (m.type === 'pt-stop' && host) { room.pt = null; return everyone(room).forEach(w => send(w, { type: 'pt', closed: true })); }
    if (g.over) return;
    if (m.type === 'pt-next' && host && g.kind !== 'cross') { resolve(g); return push(room, g); }
    const me = g.p.find(p => p.tok === tok(room, ws));
    if (m.type !== 'pt-act' || !me || me.out) return;
    if (g.kind === 'cross') {
      const [, num, ans] = String(m.act).trim().match(/^(\d+)\s+(\S+)$/) || [], w = g.words[num - 1];
      if (!w || w.by || ans.toUpperCase() !== w.w) return send(ws, { type: 'notice', message: 'Noto‘g‘ri, yana urinib ko‘ring' });
      w.by = me.name; if (g.words.every(x => x.by)) { g.over = true; g.msg = 'Krossvord yechildi!'; }
    } else {
      if (!view(g, me).buttons.some(b => b.act === m.act)) return;
      g.acts[me.tok] = m.act;
      const need = alive(g).filter(p => !g.night || p.role !== 'Tinch aholi');
      if (need.every(p => g.acts[p.tok])) resolve(g);
    }
    push(room, g);
  };
};
