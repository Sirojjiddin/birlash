// Mafia, Bunker, Krossvord: har o'yinchiga o'z ekrani serverdan yuboriladi.
const mix = a => [...a].sort(() => Math.random() - 0.5), any = a => a[Math.random() * a.length | 0];
const CARDS = { Kasb: ['Shifokor', 'Oshpaz', 'Muhandis', 'Fermer', 'O‘qituvchi', 'Bloger', 'Elektrik', 'Rassom', 'Harbiy', 'Dasturchi'], Yosh: [8, 17, 24, 31, 45, 58, 72], 'Sog‘liq': ['Sog‘lom', 'Ko‘zi xira', 'Allergiyasi bor', 'Oyog‘i singan', 'Juda chidamli', 'Uyqusizlik'], Hobbi: ['Bog‘dorchilik', 'Baliq ovi', 'Shaxmat', 'Tikuvchilik', 'Radio yig‘ish', 'Qo‘shiq'], Buyum: ['Dori qutisi', 'Urug‘lar', 'Asboblar', 'Gitara', 'Suv filtri', 'Xarita', 'Fonar'] };
const WORDS = [['KITOB', 'Varaqlab o‘qiladi'], ['QALAM', 'Yozuv quroli'], ['MAKTAB', 'Bilim maskani'], ['DARYO', 'Oqar suv'], ['QUYOSH', 'Kunduzi nur sochadi'], ['BAHOR', 'Gullar fasli'], ['OLMA', 'Nyuton boshiga tushgan meva'], ['TARVUZ', 'Yozgi katta poliz mahsuli'], ['SHAHAR', 'Qishloqdan katta'], ['ASAL', 'Ari mahsuli'], ['BALIQ', 'Suvda suzadi'], ['KALIT', 'Qulfni ochadi']];
// Bir necha marta tuzib, eng ko'p so'z sig'gan variantni oladi
function best(pool, max) {
  let top = [];
  for (let i = 0; i < 60 && top.length < max; i++) { const l = crossword(pool, max); if (l.length > top.length) top = l; }
  return top;
}
function crossword(pool, max) {
  const g = {}, list = [];
  const fits = (w, r, c, d) => { let hit = 0; const dr = d, dc = 1 - d;
    if (g[[r - dr, c - dc]] || g[[r + dr * w.length, c + dc * w.length]]) return false;
    for (let i = 0; i < w.length; i++) { const y = r + dr * i, x = c + dc * i, v = g[[y, x]];
      if (v) { if (v !== w[i]) return false; hit++; } else if (g[[y + dc, x + dr]] || g[[y - dc, x - dr]]) return false; }
    return hit === 1 || !list.length; };
  for (const [w, clue] of mix(pool)) {
    let at = list.length ? null : [0, 0, 0];
    for (const [k, v] of Object.entries(g)) for (let i = 0; i < w.length && !at; i++) if (w[i] === v) { const [r, c] = k.split(',').map(Number); for (const d of [0, 1]) if (!at && fits(w, r - d * i, c - (1 - d) * i, d)) at = [r - d * i, c - (1 - d) * i, d]; }
    if (!at || list.length >= max) continue;
    const [r, c, d] = at, cells = [...w].map((ch, i) => { const k = [r + d * i, c + (1 - d) * i]; g[k] = ch; return k.join(); });
    list.push({ w, clue, cells, d, by: null });
  }
  return list;
}
const AI = require('./ai');
const pairs = (t, ask) => () => mix(t.split(',')).map(x => x.split('=')).map(([w, a], i, all) => { const options = mix([a, ...mix(all.filter(y => y[0] !== w)).slice(0, 3).map(y => y[1])]); return { q: ask(w), options, a: options.indexOf(a) }; }).slice(0, 10);
const QUIZ = {
  meaning: { title: 'So‘z ustasi', ai: 'inglizcha so‘zning o‘zbekcha tarjimasini topish', bank: pairs('achieve=erishmoq,borrow=qarz olmoq,brave=jasur,increase=oshirmoq,ancient=qadimiy,improve=yaxshilamoq,knowledge=bilim,journey=sayohat,rarely=kamdan-kam,protect=himoya qilmoq,decide=qaror qilmoq,weather=ob-havo', w => `“${w}” nimani anglatadi?`) },
  syn: { title: 'Sinonim jangi', ai: 'inglizcha so‘zning inglizcha sinonimini topish', bank: pairs('happy=glad,big=huge,quick=rapid,begin=start,smart=clever,difficult=hard,silent=quiet,angry=furious,end=finish,help=assist,rich=wealthy,choose=select', w => `“${w}” so‘zining sinonimi?`) },
};
// AI ishlamasa ham o'yin boshlanadi (birinchi variant to'g'ri, keyin aralashtiriladi)
const BANK = [["O‘zbekiston poytaxti qaysi?", "Toshkent", "Samarqand", "Buxoro", "Xiva"], ["7 × 8 nechaga teng?", "56", "54", "64", "48"], ["Eng katta okean qaysi?", "Tinch", "Atlantika", "Hind", "Shimoliy Muz"], ["Suvning kimyoviy formulasi?", "H2O", "CO2", "O2", "NaCl"], ["Quyoshga eng yaqin sayyora?", "Merkuriy", "Venera", "Mars", "Yer"], ["Bir sutkada necha daqiqa bor?", "1440", "1240", "3600", "960"], ["“O‘tkan kunlar” romani muallifi?", "Abdulla Qodiriy", "Cho‘lpon", "Oybek", "G‘afur G‘ulom"], ["Eng katta sutemizuvchi?", "Ko‘k kit", "Fil", "Jirafa", "Begemot"], ["144 ning kvadrat ildizi?", "12", "14", "11", "16"], ["Yorug‘lik yiliga nima o‘lchanadi?", "Masofa", "Vaqt", "Tezlik", "Massa"], ["Odam tanasidagi eng katta a’zo?", "Teri", "Jigar", "Miya", "O‘pka"], ["2, 4, 8, 16, … keyingi son?", "32", "24", "30", "20"]];
const bankQs = () => mix(BANK).slice(0, 10).map(([q, ...o]) => { const options = mix(o); return { q, options, a: options.indexOf(o[0]) }; });
const LV = { easy: 'oson', mid: 'o‘rtacha', hard: 'juda qiyin' };
module.exports = ({ send, everyone }) => {
  const tok = (room, ws) => ws === room.host ? 'host' : ws.ctx.tok;
  const alive = g => g.p.filter(p => !p.out);
  function view(g, me, host) {
    if (g.kind === 'clever' || QUIZ[g.kind]) {
      const q = g.qs[g.i], rank = [...g.p].sort((a, b) => b.score - a.score);
      return { title: QUIZ[g.kind]?.title || 'Who is clever?', quiz: true, ms: g.over ? 0 : Math.max(0, g.at + 20000 - Date.now()), text: g.over ? `${rank[0].name} yutdi!` : `${g.i + 1}/${g.qs.length}. ${q.q}${g.i ? ` (oldingi javob: ${g.qs[g.i - 1].options[g.qs[g.i - 1].a]})` : ''}`, over: g.over, host,
        lines: rank.map(p => `${p.name}: ${p.score}${p.streak > 1 ? ' 🔥' + p.streak : ''}`), buttons: g.over || !me ? [] : q.options.map((o, i) => ({ label: (g.reveal && i === q.a ? '✅ ' : '') + o, act: i, on: g.acts[me.tok] === i })) };
    }
    const race = g.kind === 'race', team = me ? me.team : 0;
    const v = { title: g.title, text: g.msg, lines: [], buttons: [], over: g.over, host };
    const vote = (label, list) => list.forEach(p => v.buttons.push({ label: `${label} ${p.name}`, act: g.p.indexOf(p), on: g.acts[me.tok] === g.p.indexOf(p) }));
    if (g.lobby) return { ...v, title: 'Krossvord poyga', text: 'Jamoangizni tanlang', lobby: { teams: g.teams, players: g.p.map(p => ({ name: p.name, team: p.team, mine: p === me })) } };
    if (g.kind === 'cross' || race) {
      if (race) { v.title = `Poyga: ${g.teams[team]}`; v.lines = []; }
      const by = w => w.by[race ? team : 0];
      v.lines = v.lines.concat(g.words.map((w, i) => `${i + 1}. (${w.d ? '↓' : '→'}, ${w.w.length} harf) ${w.clue}${by(w) ? ' ✅ ' + by(w) : ''}`));
      const tally = {}; g.p.forEach(p => tally[p.name] = 0); g.words.forEach(w => Object.values(w.by).forEach(n => tally[n] = (tally[n] || 0) + 1));
      const total = t => g.words.filter(w => w.by[t]).length;
      v.board = (race ? g.teams.map((n, t) => [n, total(t)]).filter((x, t) => g.p.some(p => p.team === t)).sort((a, b) => b[1] - a[1]).map(([n, c], i) => `${i + 1}-o‘rin: ${n}, ${c}/${g.words.length}`) : [`Yechildi: ${total(0)}/${g.words.length}`])
        .concat(Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([n, c], i) => `${c && !i ? '🥇' : '🙂'} ${n}: ${c} ta so‘z`));
      v.help = true;
      v.grid = g.words.flatMap((w, i) => w.cells.map((k, j) => ({ k, ch: by(w) ? w.w[j] : '', n: j ? '' : i + 1, i: i + 1 })));
      v.input = !!me && !g.over; return v;
    }
    v.lines = g.p.map(p => `${p.out ? '💀' : g.over ? '🏆' : '🙂'} ${p.name}${g.kind === 'bunker' ? ': ' + Object.keys(CARDS).slice(0, p.shown).map(k => `${k}: ${p.card[k]}`).join(', ') : ''}${(g.over || p.out || me?.out) && p.role ? ' (' + p.role + ')' : ''}`);
    const voters = alive(g).filter(p => !g.night || p.role !== 'Tinch aholi');
    if (!g.over) v.lines.unshift(g.kind === 'mafia' && g.night ? '🌙 Tun' : `🗳 Ovoz berdi: ${voters.filter(p => g.acts[p.tok]).length}/${voters.length}`);
    const history = (g.log || []).slice(-6).map(x => '📜 ' + x);
    if (!me) { v.lines.push(...history); return v; }
    if (g.kind === 'mafia') v.lines.unshift(`Rolingiz: ${me.role}${me.role === 'Mafia' ? ' (sheriklar: ' + g.p.filter(p => p.role === 'Mafia').map(p => p.name).join(', ') + ')' : ''}`, me.info || '', { Mafia: 'Tunda qurbon tanlaysiz.', Doktor: 'Tunda bir kishini saqlaysiz.', Komissar: 'Tunda bir kishini tekshirasiz.' }[me.role] || 'Kunduzi mafiyani toping.');
    else v.lines.unshift('Kartangiz: ' + Object.entries(me.card).map(e => e.join(': ')).join(' · '));
    v.lines = v.lines.filter(Boolean).concat(history);
    if (me.out && !g.over) v.text += ' Siz o‘yindan chiqdingiz, kuzating.';
    if (g.over || me.out) return v;
    const others = alive(g).filter(p => p !== me);
    if (g.kind === 'bunker') vote('Chiqarish:', others);
    else if (g.night) { if (me.role === 'Mafia') vote('O‘ldirish:', others.filter(p => p.role !== 'Mafia')); if (me.role === 'Doktor') vote('Davolash:', alive(g)); if (me.role === 'Komissar') vote('Tekshirish:', others); }
    else vote('Ovoz:', others);
    return v;
  }
  const push = (room, g) => everyone(room).forEach(ws => send(ws, { type: 'pt', ...view(g, g.p.find(p => p.tok === tok(room, ws)), ws === room.host) }));
  const top = (g, voters) => { const n = {}; voters.forEach(p => { const t = g.acts[p.tok]; if (t !== undefined) n[t] = (n[t] || 0) + 1; }); const s = Object.entries(n).sort((a, b) => b[1] - a[1]); return s[0] && (!s[1] || s[0][1] > s[1][1]) ? g.p[s[0][0]] : null; };
  const nightHit = (g, voters) => { const picks = voters.map(p => g.acts[p.tok]).filter(x => x !== undefined); return top(g, voters) || (picks.length ? g.p[any(picks)] : null); };   // mafiyalar kelisholmasa tasodifan bittasi
  function resolve(g) {
    if (g.kind === 'mafia' && g.night) {
      const hit = nightHit(g, alive(g).filter(p => p.role === 'Mafia')), doc = alive(g).find(p => p.role === 'Doktor'), cop = alive(g).find(p => p.role === 'Komissar');
      const t = cop && g.p[g.acts[cop.tok]]; if (t) cop.info = `${t.name}: ${t.role === 'Mafia' ? 'MAFIA' : 'mafia emas'}`;
      if (hit && g.p[g.acts[doc?.tok]] !== hit) { hit.out = true; g.msg = `Tong otdi. ${hit.name} o‘ldirildi. Ovoz bering.`; } else g.msg = 'Tong otdi. Hech kim o‘lmadi. Ovoz bering.';
      g.night = false;
    } else {
      const out = top(g, alive(g)); if (out) out.out = true;
      g.msg = out ? `${out.name} chiqarildi.` : 'Ovozlar teng, hech kim chiqmadi.';
      if (g.kind === 'mafia') { g.night = true; g.msg += ' Tun boshlandi.'; }
      else { g.p.forEach(p => p.shown++); if (alive(g).length <= g.seats) { g.over = true; g.p.forEach(p => p.shown = 9); g.msg = `🏆 Yutdi: ${alive(g).map(p => p.name).join(', ')}. Yutqazdi: ${g.p.filter(p => p.out).map(p => p.name).join(', ')}`; } }
    }
    (g.log ||= []).push(g.msg);
    g.acts = {};
    if (g.kind === 'mafia') { const m = alive(g).filter(p => p.role === 'Mafia').length;
      if (!m || m * 2 >= alive(g).length) { g.over = true; g.msg = m ? '🏆 Mafia yutdi! Tinch aholi yutqazdi.' : '🏆 Tinch aholi yutdi! Mafia yutqazdi.'; } }
  }
  const ask = (room, g) => { clearTimeout(g.t); g.reveal = false; g.acts = {}; g.at = Date.now(); g.t = setTimeout(() => step(room, g), 20000); push(room, g); };
  function step(room, g) {          // avval to'g'ri javob ko'rsatiladi, 3 soniyadan keyin keyingi savol
    if (room.pt !== g || g.reveal) return;
    clearTimeout(g.t); g.reveal = true;
    for (const p of g.p) if (g.acts[p.tok] === g.qs[g.i].a) { p.streak = (p.streak || 0) + 1; p.score += 1000 - Math.round(g.times[p.tok] / 40) + 100 * Math.min(5, p.streak - 1); } else p.streak = 0;
    push(room, g);
    g.t = setTimeout(() => { if (room.pt !== g) return; if (g.i + 1 >= g.qs.length) { g.over = true; return push(room, g); } g.i++; ask(room, g); }, 3000);
  }
  return async (room, ws, m) => {
    const host = ws === room.host, g = room.pt;
    if (m.type === 'pt-start' && host) {
      const list = [...room.clients].filter(c => c.ctx).map(c => ({ tok: c.ctx.tok, name: c.ctx.name || 'O‘yinchi' }));
      if (m.hostPlays) list.push({ tok: 'host', name: (room.host?.ctx?.name || 'Transmitter') });
      const min = { cross: 1, clever: 1, meaning: 1, syn: 1, race: 2 }[m.kind] || 4;
      if (list.length < min) return send(ws, { type: 'notice', message: `Kamida ${min} ta o‘yinchi kerak` });
      if (room.ptBusy) return;
      const topic = String(m.topic || '').slice(0, 60) || 'turli mavzular', level = LV[m.level] || LV.mid, count = [5, 8, 10, 12].includes(+m.count) ? +m.count : 8;
      let words = WORDS, qs;
      room.ptBusy = true;
      if (m.kind === 'cross' || m.kind === 'race') send(ws, { type: 'notice', message: 'Krossvord tayyorlanmoqda…' });
      if (m.kind === 'clever') send(ws, { type: 'notice', message: '🧠 Savollar tayyorlanmoqda…' });
      try {
        if (m.kind === 'clever' || QUIZ[m.kind]) {
          qs = (await AI(`${QUIZ[m.kind]?.ai || topic} bo'yicha ${level} 10 ta test savoli, o'zbek tilida (lotin). JSON {"q":[{"q":"","options":["","","",""],"a":0}]}`)).q.filter(x => x.q && x.options?.length === 4 && x.a >= 0 && x.a < 4).map(x => ({ ...x, a: +x.a }));
          if (!qs.length) throw 0;
        } else if (m.kind === 'cross' || m.kind === 'race') {
          const found = new Map();
          for (let k = 0; k < 2 && found.size < count * 2; k++) {
            const j = await AI(`Krossvord uchun "${topic}" mavzusiga bevosita oid ${count * 4} ta har xil o'zbekcha (lotin) so'z tuz. Har bir so'z bitta so'z, 3-10 harf, faqat A-Z; o‘ yoki g‘ harfi bor so'zlarni kiritma. Har biriga shu mavzuga mos, aniq va qisqa ta'rif yoz (ta'rifda javobning o'zi bo'lmasin). Daraja: ${level}. JSON {"w":[["SOZ","ta'rif"]]}`).catch(e => { if (found.size) return { w: [] }; throw e; });
            for (const [w, c] of j.w) { const up = String(w).trim().toUpperCase(); if (/^[A-Z]{3,10}$/.test(up) && c) found.set(up, String(c)); }
          }
          if (found.size < 3) throw new Error('so‘z yetarli emas');
          words = [...found];
        }
      } catch (e) {
        console.error('[AI] o‘yin:', e.message);
        if ((m.kind === 'cross' || m.kind === 'race') && String(m.topic || '').trim()) return send(ws, { type: 'notice', message: `AI “${topic}” mavzusida so‘z tuza olmadi. Qayta urinib ko‘ring` });
        if (m.kind === 'clever' || QUIZ[m.kind]) qs = (QUIZ[m.kind]?.bank || bankQs)();
        send(ws, { type: 'notice', message: 'AI javob bermadi, tayyor savol/so‘zlar ishlatildi' });
      } finally { room.ptBusy = false; }
      if (m.kind === 'cross' || m.kind === 'race') {   // takror so'z bo'lmasin, kam bo'lsa tayyorlaridan to'ldiriladi
        const uniq = new Map(words);
        if (!String(m.topic || '').trim() && uniq.size < count * 2) WORDS.forEach(([w, c]) => uniq.has(w) || uniq.set(w, c));
        words = [...uniq];
      }
      clearTimeout(room.pt?.t);
      const n = room.pt = { kind: m.kind, p: mix(list), acts: {}, over: false };
      if (m.kind === 'clever' || QUIZ[m.kind]) { n.p.forEach(p => p.score = 0); Object.assign(n, { qs, i: 0, times: {} }); return ask(room, n); }
      if (m.kind === 'cross' || m.kind === 'race') { n.p.forEach((p, i) => p.team = i % 2); Object.assign(n, { title: 'Krossvord', msg: 'Raqam va javobni yozing, masalan: 2 qalam', words: best(words, count).map(w => ({ ...w, by: {} })) }); if (m.kind === 'race') Object.assign(n, { lobby: true, teams: ['1-jamoa', '2-jamoa'] }); }
      else if (m.kind === 'bunker') { n.seats = Math.floor(list.length / 2); n.p.forEach(p => { p.shown = 1; p.card = Object.fromEntries(Object.entries(CARDS).map(([k, a]) => [k, any(a)])); });
        Object.assign(n, { title: 'Bunker', msg: `${any(['Yadro urushi', 'Pandemiya', 'Butun dunyo toshqini', 'Asteroid'])}! Bunkerda ${n.seats} ta joy. Muhokama qiling va ovoz bering.` }); }
      else { const roles = [...Array(Math.max(1, list.length / 4 | 0)).fill('Mafia'), 'Doktor', 'Komissar']; n.p.forEach((p, i) => p.role = roles[i] || 'Tinch aholi'); Object.assign(n, { kind: 'mafia', title: 'Mafia', msg: 'Tun boshlandi.', night: true }); }
      return push(room, n);
    }
    if (!g) return;
    if (m.type === 'pt-sync') {
      const t = tok(room, ws);
      if (!host && ws.ctx && (g.kind === 'cross' || g.kind === 'race') && !g.p.some(p => p.tok === t)) g.p.push({ tok: t, name: ws.ctx.name || 'O‘yinchi', team: g.p.length % 2 });
      return push(room, g);
    }
    if (m.type === 'pt-stop' && host) { clearTimeout(g.t); room.pt = null; return everyone(room).forEach(w => send(w, { type: 'pt', closed: true })); }
    if (g.over) return;
    if (g.lobby) {
      const k = +m.team, p = g.p[m.i];
      if (m.type === 'pt-team' && p && g.teams[k] && (host || p.tok === tok(room, ws))) p.team = k;
      if (m.type === 'pt-name' && host && Number.isInteger(k) && k >= 0 && k <= g.teams.length && k < 4) g.teams[k] = String(m.name || '').trim().slice(0, 20) || g.teams[k] || `${k + 1}-jamoa`;
      if (m.type === 'pt-begin' && host) { if (new Set(g.p.map(x => x.team)).size < 2) return send(ws, { type: 'notice', message: 'Kamida 2 ta jamoada o‘yinchi bo‘lsin' }); g.lobby = false; }
      return push(room, g);
    }
    if (m.type === 'pt-next' && host && (g.kind === 'clever' || QUIZ[g.kind])) return step(room, g);
    if (m.type === 'pt-next' && host && (g.kind === 'mafia' || g.kind === 'bunker')) { resolve(g); return push(room, g); }
    const me = g.p.find(p => p.tok === tok(room, ws));
    if (m.type !== 'pt-act' || !me || me.out) return;
    if (g.kind === 'clever' || QUIZ[g.kind]) {
      const a = +m.act; if (g.reveal || me.tok in g.acts || !(a >= 0 && a < 4)) return;
      g.acts[me.tok] = a; g.times[me.tok] = Math.min(20000, Date.now() - g.at);
      if (g.p.every(p => p.tok in g.acts)) return step(room, g);
    } else if (g.kind === 'cross' || g.kind === 'race') {
      const t = g.kind === 'race' ? me.team : 0;
      const [, num, rest] = String(m.act).trim().match(/^(\d*)[\s.,:)-]*(.*)$/) || [];
      const ans = String(rest || '').replace(/[^a-z]/gi, '').toUpperCase(), fit = x => x && !x.by[t] && x.w === ans;
      const w = fit(g.words[num - 1]) ? g.words[num - 1] : g.words.find(fit);   // raqamsiz yoki boshqa raqam bilan yozilsa ham qabul qilinadi
      if (!w) return send(ws, { type: 'notice', message: 'Noto‘g‘ri, yana urinib ko‘ring (lotin harflarida)' });
      w.by[t] = me.name; if (g.words.every(x => x.by[t])) { g.over = true; g.msg = g.kind === 'race' ? `${g.teams[t]} yutdi!` : 'Krossvord yechildi!'; }
    } else {
      if (!view(g, me).buttons.some(b => b.act === m.act)) return;
      g.acts[me.tok] = m.act;
      const need = alive(g).filter(p => !g.night || p.role !== 'Tinch aholi');
      if (need.every(p => g.acts[p.tok])) resolve(g);
    }
    push(room, g);
  };
};
