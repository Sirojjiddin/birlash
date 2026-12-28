// Wordy: so'z zanjiri. Navbat, vaqt va so'z tekshiruvi serverda.
const cache = new Map();
const norm = s => String(s || '').trim().toLowerCase().replace(/[‘’ʻʼ`´]/g, "'");

async function ask(word) {
  if (cache.has(word)) return cache.get(word);
  const prompt = `Is "${word}" a real English dictionary word? Proper nouns, abbreviations and misspellings do not count. Reply only JSON: {"ok":true|false,"mean":"its meaning in Uzbek (Latin script), at most 10 words"}`;
  const g = process.env.GEMINI_API_KEY, q = process.env.GROQ_API_KEY, signal = AbortSignal.timeout(6000);
  let text;
  for (const model of g ? [process.env.WORDY_MODEL, 'gemini-2.5-flash-lite', 'gemini-flash-latest'].filter(Boolean) : []) {
    const base = process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com';
    const r = await fetch(`${base}/v1beta/models/${model}:generateContent`, {
      method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': g },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0, responseMimeType: 'application/json' } }),
    });
    if (r.ok) { text = (await r.json()).candidates?.[0]?.content?.parts?.[0]?.text; break; }
  }
  if (!text && q) {
    const r = await fetch((process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1') + '/chat/completions', {
      method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + q },
      body: JSON.stringify({ model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', temperature: 0, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: prompt }] }),
    });
    if (r.ok) text = (await r.json()).choices?.[0]?.message?.content;
  }
  const j = JSON.parse(text), res = { ok: j.ok === true, mean: String(j.mean || '').slice(0, 140) };
  if (cache.size > 5000) cache.clear();
  cache.set(word, res);
  return res;
}

module.exports = ({ send, everyone }) => {
  const push = (room, g, note) => everyone(room).forEach(ws => {
    const i = g.players.findIndex(p => p.ws === ws);
    send(ws, { type: 'wd', over: g.over, winner: g.winner, note: note || '', need: g.need, left: Math.max(0, g.end - Date.now()), checking: g.busy,
      turn: g.players[g.turn]?.name, mine: !g.over && i === g.turn, host: ws === room.host,
      players: g.players.map(p => ({ n: p.name, out: p.out })), words: g.words.slice(-30) });
  });
  const stop = (room, g) => { clearTimeout(g.t); g.over = true; if (room.wd === g) room.wd = null; };
  const arm = (room, g, ms) => {
    clearTimeout(g.t); g.end = Date.now() + ms;
    g.t = setTimeout(() => { const p = g.players[g.turn]; p.out = true; next(room, g, `⏱ ${p.name} ulgurmadi`); }, ms);
  };
  function next(room, g, note) {
    g.players.forEach(p => { if (p.ws.readyState !== 1) p.out = true; });
    const alive = g.players.filter(p => !p.out);
    if (alive.length < 2) { g.winner = alive[0]?.name || ''; stop(room, g); return push(room, g, note); }
    do g.turn = (g.turn + 1) % g.players.length; while (g.players[g.turn].out);
    arm(room, g, g.dur); push(room, g, note);
  }
  return async (room, ws, m) => {
    const isHost = ws === room.host, g = room.wd;
    if (m.type === 'wd-start' && isHost) {
      if (!process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY) return send(ws, { type: 'notice', message: 'Wordy uchun GEMINI_API_KEY yoki GROQ_API_KEY kerak' });
      const list = [...room.clients].filter(c => c.ctx);
      if (m.hostPlays) list.unshift(room.host);
      if (list.length < 2) return send(ws, { type: 'notice', message: 'Wordy uchun kamida 2 ta ishtirokchi kerak' });
      if (g) stop(room, g);
      const n = room.wd = { dur: [10, 15, 20].includes(+m.dur) ? m.dur * 1000 : 15000, turn: 0, need: '', words: [], used: new Set(), busy: false, over: false,
        players: list.map(c => ({ ws: c, name: c === room.host ? 'Transmitter' : c.ctx.name || "O'yinchi", out: false })) };
      arm(room, n, n.dur); return push(room, n);
    }
    if (!g) return;
    if (m.type === 'wd-stop' && isHost) { stop(room, g); return push(room, g, "O'yin to'xtatildi"); }
    if (m.type !== 'wd-word' || g.busy || g.players[g.turn].ws !== ws) return;
    const w = norm(m.word).slice(0, 30), no = t => send(ws, { type: 'wd-no', message: t });
    if (!/^[a-z]{2,}$/.test(w)) return no("Inglizcha bitta so'z yozing");
    if (g.need && w[0] !== g.need) return no(`So'z "${g.need}" harfidan boshlansin`);
    if (g.used.has(w)) return no("Bu so'z ishlatilgan");
    const remain = g.end - Date.now();
    clearTimeout(g.t); g.busy = true; push(room, g);        // tekshiruv paytida vaqt to'xtaydi
    let res = null;
    try { res = await ask(w); } catch (e) { console.error('wordy:', e.message); }
    if (room.wd !== g) return;
    g.busy = false;
    if (!res || !res.ok) {
      no(res ? `"${w}" so'zi topilmadi` : "AI javob bermadi, qayta yuboring");
      arm(room, g, Math.max(remain, 3000)); return push(room, g);
    }
    g.used.add(w); g.need = w.at(-1);
    g.words.push({ w, mean: res.mean, by: g.players[g.turn].name });
    next(room, g);
  };
};
