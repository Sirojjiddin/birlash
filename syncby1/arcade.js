// 5 ta navbatli o'yin: yurishlar serverda tekshiriladi.
const G = { four: [7, 6], five: [11, 11], flip: [8, 8], boxes: [9, 9], pairs: [4, 4] };
const DIRS = [[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1],[-1,-1],[-1,1]];
function fresh(g) {
  const [w, h] = G[g], s = { g, w, h, b: Array(w * h).fill(0), turn: 1, seats: [], names: [], score: [0, 0], win: null, open: [] };
  if (g === 'flip') { s.b[27] = s.b[36] = 2; s.b[28] = s.b[35] = 1; }
  if (g === 'pairs') { s.deck = [...'🍉🚀🐝🎲🌵⚽🔔🍄'].flatMap(x => [x, x]); for (let i = 15; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [s.deck[i], s.deck[j]] = [s.deck[j], s.deck[i]]; } }
  return s;
}
const at = (s, x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h ? s.b[y * s.w + x] : -1;
function flips(s, i, p) {
  const out = []; if (s.b[i]) return out;
  for (const [dx, dy] of DIRS) {
    let x = i % s.w + dx, y = (i / s.w | 0) + dy; const run = [];
    while (at(s, x, y) === 3 - p) { run.push(y * s.w + x); x += dx; y += dy; }
    if (run.length && at(s, x, y) === p) out.push(...run);
  }
  return out;
}
const line = (s, i, n) => DIRS.slice(0, 4).some(([dx, dy]) => {
  let c = 1;
  for (const k of [1, -1]) for (let j = 1; at(s, i % s.w + dx * j * k, (i / s.w | 0) + dy * j * k) === s.b[i]; j++) c++;
  return c >= n;
});
const byScore = s => s.score[0] === s.score[1] ? 0 : s.score[0] > s.score[1] ? 1 : 2;
function move(s, i) {
  const p = s.turn;
  if (s.win !== null || !Number.isInteger(i) || i < 0 || i >= s.b.length) return false;
  if (s.g === 'four') {
    let y = s.h - 1; while (y >= 0 && s.b[y * s.w + i % s.w]) y--;
    if (y < 0) return false; i = y * s.w + i % s.w;
  }
  if (s.g === 'four' || s.g === 'five') {
    if (s.b[i]) return false;
    s.b[i] = p;
    if (line(s, i, s.g === 'four' ? 4 : 5)) s.win = p; else if (s.b.every(Boolean)) s.win = 0; else s.turn = 3 - p;
  } else if (s.g === 'flip') {
    const f = flips(s, i, p); if (!f.length) return false;
    for (const j of [i, ...f]) s.b[j] = p;
    s.score = [1, 2].map(q => s.b.filter(v => v === q).length);
    const can = q => s.b.some((_, j) => flips(s, j, q).length);
    if (can(3 - p)) s.turn = 3 - p; else if (!can(p)) s.win = byScore(s);
  } else if (s.g === 'boxes') {
    const x = i % s.w, y = i / s.w | 0;
    if ((x + y) % 2 === 0 || s.b[i]) return false;
    s.b[i] = p; let got = 0;
    for (let cy = 1; cy < s.h; cy += 2) for (let cx = 1; cx < s.w; cx += 2) {
      const c = cy * s.w + cx;
      if (!s.b[c] && [c - 1, c + 1, c - s.w, c + s.w].every(j => s.b[j])) { s.b[c] = p; s.score[p - 1]++; got++; }
    }
    if (s.score[0] + s.score[1] === 16) s.win = byScore(s); else if (!got) s.turn = 3 - p;
  } else {
    if (s.open.length === 2) { s.open = []; }
    if (s.b[i] || s.open.includes(i)) return false;
    s.open.push(i);
    if (s.open.length === 2) {
      const [a, c] = s.open;
      if (s.deck[a] === s.deck[c]) { s.b[a] = s.b[c] = p; s.score[p - 1]++; s.open = []; if (s.b.every(Boolean)) s.win = byScore(s); }
      else s.turn = 3 - p;
    }
  }
  return true;
}
module.exports = ({ send, everyone }) => {
  const view = s => { const { deck, seats, ...v } = s; if (deck) v.faces = deck.map((x, i) => s.b[i] || s.open.includes(i) ? x : ''); return { type: 'ar', s: v }; };
  const push = room => { const m = room.ar ? view(room.ar) : { type: 'ar', s: null }; everyone(room).forEach(ws => send(ws, m)); };
  return (room, ws, m) => {
    if (m.type === 'ar-sync') { if (room.ar) send(ws, view(room.ar)); return; }
    if (ws === room.host && m.type === 'ar-start' && Object.hasOwn(G, m.g)) { room.ar = fresh(m.g); return push(room); }
    if (ws === room.host && m.type === 'ar-stop') { room.ar = null; return push(room); }
    const s = room.ar;
    if (!s || m.type !== 'ar-move') return;
    const tok = ws === room.host ? 'host' : ws.ctx?.tok;
    const k = s.turn - 1, other = s.seats[1 - k];
    if (!tok || (s.seats[k] ? s.seats[k] !== tok : other === tok)) return;
    if (!move(s, m.i)) return;
    if (!s.seats[k]) { s.seats[k] = tok; s.names[k] = ws === room.host ? 'Transmitter' : ws.ctx.name; }
    push(room);
  };
};
module.exports.fresh = fresh; module.exports.move = move;
