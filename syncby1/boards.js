// Shaxmat va shashka: yurishlar faqat serverda tekshiriladi.
const { Chess } = require('chess.js');
const sq = i => 'abcdefgh'[i % 8] + (8 - (i >> 3));
const idx = s => (8 - s[1]) * 8 + s.charCodeAt(0) - 97;
const mine = (p, c) => p && p.toLowerCase() === c;
const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
// Rus shashkasi: urish majburiy, orqaga ham urish mumkin, damka uzoqqa yuradi
function draughts(b, c, only) {
  const quiet = [], caps = [];
  b.forEach((p, i) => {
    if (!mine(p, c) || (only != null && i !== only)) return;
    const king = p !== c;
    for (const [dr, dc] of DIRS) {
      let r = (i >> 3) + dr, f = i % 8 + dc, hit = null;
      while (r >= 0 && r < 8 && f >= 0 && f < 8) {
        const j = r * 8 + f, q = b[j];
        if (q) { if (hit != null || q === 'x' || mine(q, c)) break; hit = j; }
        else if (hit != null) caps.push([i, j, hit]);
        else if (king || dr === (c === 'w' ? -1 : 1)) quiet.push([i, j]);
        if (!king && (!q || Math.abs(r - (i >> 3)) === 2)) break;
        r += dr; f += dc;
      }
    }
  });
  return caps.length || only != null ? caps : quiet;
}
module.exports = ({ send, everyone }) => {
  const tok = (room, ws) => ws.bot ? 'bot' : ws === room.host ? 'host' : ws.ctx.tok;
  const cells = g => g.chess ? g.chess.board().flat().map(p => p ? (p.color === 'w' ? p.type.toUpperCase() : p.type) : '') : g.b.map(p => p === 'x' ? '' : p);
  const moves = g => g.over ? [] : g.chess ? g.chess.moves({ verbose: true }).map(m => [idx(m.from), idx(m.to)]) : draughts(g.b, g.turn, g.chain).map(m => [m[0], m[1]]);
  const left = g => g.clock && g.clock.map((t, i) => Math.max(0, t - (!g.over && g.log.length && i === (g.turn === 'w' ? 0 : 1) ? Date.now() - g.at : 0)));
  const push = (room, g, closed) => everyone(room).forEach(ws => {
    const side = g.p.findIndex(p => p.tok === tok(room, ws)), my = !g.over && g.p[g.turn === 'w' ? 0 : 1].tok === tok(room, ws);
    send(ws, { type: 'bg', closed, kind: g.kind, cells: cells(g), turn: g.turn, names: g.p.map(p => p.name), side, my, solo: g.p[0].tok === g.p[1].tok, host: ws === room.host, over: g.over, result: g.result, last: g.last, log: g.log, clock: left(g), check: !!g.chess?.inCheck(), moves: my ? moves(g) : [] });
  });
  const api = (room, ws, m) => {
    const host = ws === room.host, g = room.bg;
    const arm = n => { clearTimeout(n.t); if (!n.clock || n.over || !n.log.length) return; const s = n.turn === 'w' ? 0 : 1; n.at = Date.now();
      n.t = setTimeout(() => { n.clock[s] = 0; n.over = true; n.result = `${n.p[1 - s].name} yutdi! (vaqt tugadi)`; push(room, n); }, n.clock[s]); };
    const people = () => [...room.clients].filter(c => c.ctx);
    const botMove = n => { if (n.over || n.p[n.turn === 'w' ? 0 : 1].tok !== 'bot') return; setTimeout(() => {
      if (room.bg !== n || n.over || n.p[n.turn === 'w' ? 0 : 1].tok !== 'bot') return;
      const val = c => ({ p: 1, n: 3, b: 3, r: 5, q: 9 })[String(c).toLowerCase()] || 0, cur = cells(n);
      const best = moves(n).sort(() => Math.random() - 0.5).sort((x, y) => val(cur[y[1]]) - val(cur[x[1]]))[0];
      if (best) api(room, { bot: true }, { type: 'bg-move', from: best[0], to: best[1] });
    }, 250); };
    if (m.type === 'bg-list' && host) return send(ws, { type: 'bg', kind: m.kind, min: m.min, list: people().map(c => ({ id: String(c.ctx.id), name: c.ctx.name || "O'yinchi" })) });
    if (m.type === 'bg-start' && host && m.w && m.b) {
      const who = v => v === 'host' ? { tok: 'host', name: (room.host?.ctx?.name || 'Transmitter') } : v === 'bot' ? { tok: 'bot', name: 'Kompyuter' } : people().filter(c => String(c.ctx.id) === v).map(c => ({ tok: c.ctx.tok, name: c.ctx.name || "O'yinchi" }))[0];
      const players = [who(m.w), who(m.b)];
      if (!players[0] || !players[1] || (m.w === 'bot' && m.b === 'bot')) return send(ws, { type: 'notice', message: 'Raqiblarni qayta tanlang' });
      m = { ...m, players };
    }
    if (m.type === 'bg-again' && host && g?.over) m = { type: 'bg-start', kind: g.kind, min: g.min, players: [g.p[1], g.p[0]] };
    if (m.type === 'bg-start' && host) {
      clearTimeout(g?.t);
      const list = [...room.clients].filter(c => c.ctx).sort(() => Math.random() - 0.5).map(c => ({ tok: c.ctx.tok, name: c.ctx.name || "O'yinchi" }));
      if (m.hostPlays) list.unshift({ tok: 'host', name: (room.host?.ctx?.name || 'Transmitter') });
      if (m.bot) list.splice(0, list.length, list.find(p => p.tok === 'host') || list[0] || { tok: 'host', name: (room.host?.ctx?.name || 'Transmitter') }, { tok: 'bot', name: 'Kompyuter' });
      if (!m.players && list.length < 2) return send(ws, { type: 'notice', message: 'Kamida 2 ta o‘yinchi kerak' });
      const n = room.bg = { kind: m.kind === 'chess' ? 'chess' : 'draughts', p: m.players || list.slice(0, 2), log: [], last: [], hist: [], min: [3, 5, 10].includes(+m.min) ? +m.min : 0, turn: 'w', over: false, result: '' };
      if (n.kind === 'chess') n.chess = new Chess();
      else n.b = Array.from({ length: 64 }, (_, i) => ((i >> 3) + i) % 2 === 0 ? '' : i < 24 ? 'b' : i >= 40 ? 'w' : '');
      if (n.min) n.clock = [n.min * 60000, n.min * 60000];
      arm(n); push(room, n); return botMove(n);
    }
    if (!g) return;
    if (m.type === 'bg-stop' && host) { clearTimeout(g.t); room.bg = null; return push(room, g, true); }
    if (m.type === 'bg-resign' && !g.over) { let s = g.p.findIndex(p => p.tok === tok(room, ws)); if (s < 0) return; if (g.p[0].tok === g.p[1].tok) s = g.turn === 'w' ? 0 : 1; clearTimeout(g.t); g.over = true; g.result = `${g.p[1 - s].name} yutdi! (raqib taslim bo‘ldi)`; return push(room, g); }
    if (m.type === 'bg-sync') return push(room, g);
    const s = g.p.findIndex(p => p.tok === tok(room, ws)), bot = g.p.some(p => p.tok === 'bot'), solo = g.p[0].tok === g.p[1].tok;
    if ((m.type === 'bg-draw' || m.type === 'bg-undo') && s >= 0 && !g.over) {       // raqib ham bossa bajariladi
      const k = m.type.slice(3);
      if (!bot && !solo && g.offer !== k + (1 - s)) { g.offer = k + s; return everyone(room).forEach(w => send(w, { type: 'notice', message: `${g.p[s].name} ${k === 'draw' ? 'durang' : 'yurishni qaytarishni'} taklif qildi. Rozi bo‘lsangiz, shu tugmani bosing` })); }
      g.offer = null;
      if (k === 'draw') { clearTimeout(g.t); g.over = true; g.result = 'Durang'; return push(room, g); }
      for (let n = bot ? 2 : 1; n && g.hist.length; n--) { const h = g.hist.pop(); g.log.pop(); if (g.chess) { g.chess.undo(); g.turn = g.chess.turn(); } else { g.b = h.b; g.turn = h.turn; g.chain = h.chain; } }
      g.last = []; arm(g); return push(room, g);
    }
    if (m.type !== 'bg-move' || g.over || g.p[g.turn === 'w' ? 0 : 1].tok !== tok(room, ws)) return;
    const { from, to } = m;
    if (!moves(g).some(x => x[0] === from && x[1] === to)) return;
    const side = g.turn === 'w' ? 0 : 1, name = g.p[side].name;
    if (g.clock) g.clock = left(g);
    g.last = [from, to]; g.offer = null; g.hist.push({ b: g.b && [...g.b], turn: g.turn, chain: g.chain });
    if (g.chess) {
      g.log.push(g.chess.move({ from: sq(from), to: sq(to), promotion: ['q', 'r', 'b', 'n'].includes(m.promo) ? m.promo : 'q' }).san);
      g.turn = g.chess.turn();
      if (g.chess.isGameOver()) { g.over = true; g.result = g.chess.isCheckmate() ? `${name} yutdi! Mot` : 'Durang'; }
    } else {
      const cap = draughts(g.b, g.turn, g.chain).find(x => x[0] === from && x[1] === to && x[2] != null);
      g.log.push(sq(from) + (cap ? ':' : '-') + sq(to));
      let p = g.b[from]; g.b[from] = '';
      if ((g.turn === 'w' && to < 8) || (g.turn === 'b' && to >= 56)) p = p.toUpperCase();
      g.b[to] = p;
      if (cap) g.b[cap[2]] = 'x';
      if (cap && draughts(g.b, g.turn, to).length) g.chain = to;
      else {
        g.chain = null; g.b = g.b.map(x => x === 'x' ? '' : x); g.turn = g.turn === 'w' ? 'b' : 'w';
        if (!draughts(g.b, g.turn).length) { g.over = true; g.result = `${name} yutdi!`; }
      }
    }
    arm(g); push(room, g);
    botMove(g);
  };
  return api;
};
