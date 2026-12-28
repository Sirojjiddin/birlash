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
  const tok = (room, ws) => ws === room.host ? 'host' : ws.ctx.tok;
  const cells = g => g.chess ? g.chess.board().flat().map(p => p ? (p.color === 'w' ? p.type.toUpperCase() : p.type) : '') : g.b.map(p => p === 'x' ? '' : p);
  const moves = g => g.over ? [] : g.chess ? g.chess.moves({ verbose: true }).map(m => [idx(m.from), idx(m.to)]) : draughts(g.b, g.turn, g.chain).map(m => [m[0], m[1]]);
  const push = (room, g, closed) => everyone(room).forEach(ws => {
    const side = g.p.findIndex(p => p.tok === tok(room, ws)), my = !g.over && side === (g.turn === 'w' ? 0 : 1);
    send(ws, { type: 'bg', closed, kind: g.kind, cells: cells(g), turn: g.turn, names: g.p.map(p => p.name), side, host: ws === room.host, over: g.over, result: g.result, moves: my ? moves(g) : [] });
  });
  return (room, ws, m) => {
    const host = ws === room.host, g = room.bg;
    if (m.type === 'bg-start' && host) {
      const list = [...room.clients].filter(c => c.ctx).sort(() => Math.random() - 0.5).map(c => ({ tok: c.ctx.tok, name: c.ctx.name || "O'yinchi" }));
      if (m.hostPlays) list.unshift({ tok: 'host', name: 'Transmitter' });
      if (list.length < 2) return send(ws, { type: 'notice', message: 'Kamida 2 ta o‘yinchi kerak' });
      const n = room.bg = { kind: m.kind === 'chess' ? 'chess' : 'draughts', p: list.slice(0, 2), turn: 'w', over: false, result: '' };
      if (n.kind === 'chess') n.chess = new Chess();
      else n.b = Array.from({ length: 64 }, (_, i) => ((i >> 3) + i) % 2 === 0 ? '' : i < 24 ? 'b' : i >= 40 ? 'w' : '');
      return push(room, n);
    }
    if (!g) return;
    if (m.type === 'bg-stop' && host) { room.bg = null; return push(room, g, true); }
    if (m.type !== 'bg-move' || g.over || g.p[g.turn === 'w' ? 0 : 1].tok !== tok(room, ws)) return;
    const { from, to } = m;
    if (!moves(g).some(x => x[0] === from && x[1] === to)) return;
    const name = g.p[g.turn === 'w' ? 0 : 1].name;
    if (g.chess) {
      g.chess.move({ from: sq(from), to: sq(to), promotion: 'q' });
      g.turn = g.chess.turn();
      if (g.chess.isGameOver()) { g.over = true; g.result = g.chess.isCheckmate() ? `Mot! G‘olib: ${name}` : 'Durang'; }
    } else {
      const cap = draughts(g.b, g.turn, g.chain).find(x => x[0] === from && x[1] === to && x[2] != null);
      let p = g.b[from]; g.b[from] = '';
      if ((g.turn === 'w' && to < 8) || (g.turn === 'b' && to >= 56)) p = p.toUpperCase();
      g.b[to] = p;
      if (cap) g.b[cap[2]] = 'x';
      if (cap && draughts(g.b, g.turn, to).length) g.chain = to;
      else {
        g.chain = null; g.b = g.b.map(x => x === 'x' ? '' : x); g.turn = g.turn === 'w' ? 'b' : 'w';
        if (!draughts(g.b, g.turn).length) { g.over = true; g.result = `G‘olib: ${name}`; }
      }
    }
    push(room, g);
  };
};
