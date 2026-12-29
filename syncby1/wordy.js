const AI = require('./ai');
// WordY: so'z zanjiri. Navbat, vaqt va so'z tekshiruvi serverda.
const cache = new Map();
const DICT = new Set(require('an-array-of-english-words'));  // AI'siz ham ishlaydi
const norm = s => String(s || '').trim().toLowerCase().replace(/[‘’ʻʼ`´]/g, "'");

async function ask(word) {
  if (cache.has(word)) return cache.get(word);
  const j = await AI(`English word "${word}". Reply only JSON {"mean":"Uzbek (Latin) meaning, max 8 words","ex":"one short simple English example sentence"}`, 6000);
  const r = { mean: String(j.mean || '').slice(0, 140), ex: String(j.ex || '').slice(0, 160) };
  cache.set(word, r); return r;
}

module.exports = ({ send, everyone }) => {
  const push = (room, g, note) => everyone(room).forEach(ws => {
    const i = g.players.findIndex(p => p.ws === ws);
    send(ws, { type: 'wd', over: g.over, winner: g.winner, note: note || '', need: g.need, left: Math.max(0, g.end - Date.now()), checking: g.busy,
      turn: g.players[g.turn]?.name, mine: !g.over && i === g.turn, host: ws === room.host, ex: g.ex, hint: !g.players[i]?.hinted,
      total: g.words.length, players: g.players.map(p => ({ n: p.name, out: p.out, score: p.score || 0, count: p.count || 0 })), words: g.words.slice(-30) });
  });
  const stop = (room, g) => { clearTimeout(g.t); clearTimeout(g.bt); g.over = true; if (room.wd === g) room.wd = null; };
  const arm = (room, g, ms) => {
    clearTimeout(g.t); clearTimeout(g.bt); g.end = Date.now() + ms;
    const bot = g.players[g.turn].ws;
    if (bot.bot && Math.random() > 0.08) g.bt = setTimeout(() => {     // robot ba'zan adashadi, shunda uni yutish mumkin
      if (room.wd !== g) return;
      const l = [...DICT].filter(x => x.length > 2 && x.length < 8 && (!g.need || x[0] === g.need) && !g.used.has(x));
      if (l.length) api(room, bot, { type: 'wd-word', word: l[Math.random() * l.length | 0] });
    }, 1500 + Math.random() * 2000);
    g.t = setTimeout(() => { const p = g.players[g.turn]; p.out = true; next(room, g, `⏱ ${p.name} ulgurmadi`); }, ms);
  };
  function next(room, g, note) {
    const alive = g.players.filter(p => !p.out);
    if (alive.length < 2) { g.winner = alive[0]?.name || ''; stop(room, g); return push(room, g, note); }
    do g.turn = (g.turn + 1) % g.players.length; while (g.players[g.turn].out);
    arm(room, g, g.dur); push(room, g, note);
  }
  const api = async (room, ws, m) => {
    const isHost = ws === room.host, g = room.wd;
    if (m.type === 'wd-start' && isHost) {
      const list = [...room.clients].filter(c => c.ctx);
      if (m.hostPlays) list.unshift(room.host);
      if (m.bot && !list.length) list.push(room.host);
      if (list.length < (m.bot ? 1 : 2)) return send(ws, { type: 'notice', message: 'WordY uchun kamida 2 ta ishtirokchi kerak' });
      if (g) stop(room, g);
      const n = room.wd = room.wdLast = { dur: [10, 15, 20, 30, 45, 60].includes(+m.dur) ? m.dur * 1000 : 15000, turn: 0, need: '', words: [], used: new Set(), ex: !!m.ex, busy: false, over: false,
        players: list.map(c => ({ ws: c, tok: c.ctx?.tok, name: c.ctx.name || "O'yinchi", out: false })) };
      if (m.bot) n.players.push({ ws: { bot: true, readyState: 1 }, tok: 'bot', name: '🤖 Robot', out: false });
      arm(room, n, n.dur); return push(room, n);
    }
    if (!g) return;
    if (m.type === 'wd-sync') {
      if (ws.ctx && !g.over) { const p = g.players.find(x => x.tok === ws.ctx.tok); if (p) p.ws = ws; else if (!isHost) g.players.push({ ws, tok: ws.ctx.tok, name: ws.ctx.name || "O'yinchi", out: false }); }
      return push(room, g);
    }
    if (m.type === 'wd-stop' && isHost) { stop(room, g); return push(room, g, "O'yin to'xtatildi"); }
    if (m.type === 'wd-hint') {                                  // 1 marta: avtomatik so'z
      const p = g.players[g.turn];
      if (p.ws !== ws || p.hinted) return;
      const l = [...DICT].filter(x => x.length > 2 && x.length < 7 && (!g.need || x[0] === g.need) && !g.used.has(x));
      p.hinted = true; m = { type: 'wd-word', hint: true, word: l[Math.random() * l.length | 0] };
    }
    if (m.type !== 'wd-word' || g.busy || g.players[g.turn].ws !== ws) return;
    const w = norm(m.word).slice(0, 30), no = t => send(ws, { type: 'wd-no', message: t });
    if (!/^[a-z]{2,}$/.test(w)) return no("Inglizcha bitta so'z yozing");
    if (g.need && w[0] !== g.need) return no(`So'z "${g.need}" harfidan boshlansin`);
    if (g.used.has(w)) return no("Bu so'z ishlatilgan");
    if (!DICT.has(w)) return no(`"${w}" so'zi topilmadi`);
    const me = g.players[g.turn], pts = m.hint ? 0 : w.length;   // ball = harflar soni, avto so'z 0 ball
    me.score = (me.score || 0) + pts; me.count = (me.count || 0) + 1;
    const item = { w, pts, mean: '…', ex: '', by: me.name };
    g.used.add(w); g.need = w.at(-1); g.words.push(item);
    ask(w).then(r => Object.assign(item, r), () => { item.mean = 'Tarjima uchun AI kaliti kerak'; }).then(() => room.wdLast === g && push(room, g));   // so'z darhol qabul qilinadi
    next(room, g);
  };
  return api;
};
