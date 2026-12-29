'use strict';
// 🤖 Telegram bot: o'quvchi Telegram'dan xonaga kirib, viktorinaga javob beradi.
// Har bir Telegram foydalanuvchisi xonada "virtual receiver" bo'ladi, shuning uchun ball, reyting va jadval saytdagidek ishlaydi.
const crypto = require('crypto');

module.exports = function telegram({ app, express, rooms, join, leave, answer }) {
  const TOKEN = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
  if (!TOKEN) return;
  const API = (process.env.TELEGRAM_API_BASE || 'https://api.telegram.org') + '/bot' + TOKEN + '/';
  const BASE = String(process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');
  const MARK = ['🔺', '🔷', '🟡', '🟩'];
  const sessions = new Map();   // chatId -> sessiya
  const fails = new Map();      // chatId -> noto'g'ri kod urinishlari

  async function call(method, body, timeout = 15000) {
    const r = await fetch(API + method, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(timeout) });
    return r.json();
  }
  // Telegram limiti (~30 xabar/s): hamma xabar bitta navbatdan o'tadi
  const queue = [];
  let pausedUntil = 0;
  setInterval(() => {
    if (!queue.length || Date.now() < pausedUntil) return;
    const job = queue.shift();
    call(job.method, job.body).then(r => {
      if (r && r.error_code === 429 && job.tries++ < 3) { pausedUntil = Date.now() + ((r.parameters && r.parameters.retry_after) || 1) * 1000; queue.unshift(job); }
    }).catch(e => console.error('[telegram]', job.method, e.name));
  }, 40).unref();
  const push = (method, body) => queue.push({ method, body, tries: 0 });
  const say = (chat, text, keyboard) => push('sendMessage', Object.assign({ chat_id: chat, text }, keyboard ? { reply_markup: { inline_keyboard: keyboard } } : {}));

  // ---- virtual receiver
  function makeSocket(chat) {
    const s = { chat, quiz: null, shown: '', result: '', picked: [], answered: false, timer: null };
    s.ws = {
      readyState: 1, bufferedAmount: 0, ua: '', ctx: null, pend: null, tg: true,
      send: data => { try { onServer(s, JSON.parse(data)); } catch (e) { console.error('[telegram]', e.message); } },
      close: () => drop(s), terminate: () => drop(s),
    };
    return s;
  }
  function drop(s) {
    if (s.ws.readyState !== 1) return;
    s.ws.readyState = 3;
    clearTimeout(s.timer);
    if (sessions.get(s.chat) === s) sessions.delete(s.chat);
    setImmediate(() => leave(s.ws));
  }

  function onServer(s, m) {
    if (m.type === 'joined') { s.code = m.code; say(s.chat, `✅ Xonaga kirdingiz: ${m.name || m.code}\nIsmingiz: ${m.myName}\nViktorina boshlanishini kuting. Chiqish: /stop`); }
    else if (m.type === 'pending') say(s.chat, "⏳ O'qituvchi qabul qilishini kuting.");
    else if (m.type === 'error') say(s.chat, '❌ ' + m.message);
    else if (m.type === 'kicked') say(s.chat, 'Siz xonadan chiqarildingiz.');
    else if (m.type === 'closed') say(s.chat, 'Xona yopildi.');
    else if (m.type === 'quiz') onQuiz(s, m.quiz);
    else if (m.type === 'quiz-state') { if (m.myAnswer !== null && m.quiz) { s.answered = true; s.shown = `${m.quiz.id}:${m.quiz.idx}`; s.quiz = m.quiz; } else onQuiz(s, m.quiz); }
    else if (m.type === 'quiz-me') onMe(s, m.me);
  }

  function onQuiz(s, q) {
    s.quiz = q;
    if (!q) { clearTimeout(s.timer); s.shown = ''; return; }
    if (q.phase !== 'question') { clearTimeout(s.timer); return; }
    const key = `${q.id}:${q.idx}`;
    if (s.shown === key) return;
    s.shown = key; s.picked = []; s.answered = false;
    clearTimeout(s.timer);
    // savol saytdagi 3-2-1 sanog'i tugagandan keyin yuboriladi
    s.timer = setTimeout(() => showQuestion(s, q), Math.max(0, q.startAt - Date.now()));
  }

  function keyboard(s) {
    const q = s.quiz, t = q.q.type, id = `${q.id}:${q.idx}`;
    const many = t === 'order' || q.q.multi;
    const rows = q.q.opts.map((o, i) => {
      const n = s.picked.indexOf(i);
      const tick = n < 0 ? '' : t === 'order' ? `${n + 1}. ` : '✅ ';
      return [{ text: `${tick}${MARK[i] || '▫️'} ${o || ''}`.trim(), callback_data: `${id}:${i}` }];
    });
    if (many) rows.push([{ text: '↩️ Tozalash', callback_data: `${id}:clr` }, { text: '📨 Yuborish', callback_data: `${id}:ok` }]);
    return rows;
  }

  function showQuestion(s, q) {
    if (s.ws.readyState !== 1 || !s.quiz || s.quiz.phase !== 'question') return;
    const d = q.q, hint = d.type === 'text' ? '\n\n✍️ Javobingizni yozib yuboring.'
      : d.type === 'slider' ? `\n\n🔢 ${d.min} dan ${d.max} gacha son yuboring.`
      : d.type === 'order' ? "\n\n🔀 To'g'ri tartibda bosing, keyin «Yuborish»."
      : d.multi ? '\n\n☑️ Bir nechta javob tanlab, «Yuborish»ni bosing.' : '';
    if (d.img && BASE) push('sendPhoto', { chat_id: s.chat, photo: BASE + d.img });
    say(s.chat, `❓ ${q.idx + 1}/${q.total} · ⏱ ${d.time} s\n${d.text || 'Savol ekranda'}${hint}`, ['text', 'slider'].includes(d.type) ? null : keyboard(s));
  }

  function onMe(s, me) {
    const q = s.quiz;
    if (!q || !me || !['reveal', 'final'].includes(q.phase)) return;
    const key = `${q.id}:${q.idx}:${q.phase}`;
    if (s.result === key) return;
    s.result = key;
    if (q.phase === 'final') {
      const top = (q.top || []).slice(0, 5).map((r, i) => `${i + 1}. ${r.name} — ${r.score}`).join('\n');
      const mine = me.hw ? `To'g'ri: ${me.right}/${me.total} (${me.pct}%) — ${me.passed ? "o'tdingiz ✅" : "o'tmadingiz"}`
        : `Siz: ${me.rank}-o'rin, ${me.score} ball`;
      return say(s.chat, `🏁 Viktorina tugadi!\n${mine}${top ? '\n\n🏆 Eng yaxshilar:\n' + top : ''}`);
    }
    const head = !me.answered ? '⏰ Javob bermadingiz.' : q.q && q.q.type === 'poll' ? '🗳 Ovozingiz qabul qilindi.' : me.ok ? `✅ To'g'ri! +${me.delta}` : "❌ Noto'g'ri.";
    say(s.chat, `${head}\nBall: ${me.score} · O'rin: ${me.rank}/${me.n}`);
  }

  function submit(s, payload) {
    answer(s.ws, Object.assign({ type: 'quiz-answer' }, payload));
    const room = s.ws.ctx && s.ws.ctx.room;
    const ok = !!(room && room.quiz && room.quiz.answers && room.quiz.answers.has(s.ws.ctx.tok));
    s.answered = ok;
    return ok;
  }

  function enter(chat, code, from) {
    const f = fails.get(chat);
    if (f && f.n >= 5 && Date.now() - f.t < 10 * 60000) return say(chat, "Juda ko'p noto'g'ri urinish. 10 daqiqadan keyin qayta urinib ko'ring.");
    if (!rooms.has(code)) {
      const e = f && Date.now() - f.t < 10 * 60000 ? f : { n: 0, t: Date.now() };
      e.n++; fails.set(chat, e);
      return say(chat, '❌ Bunday kodli xona topilmadi.');
    }
    const old = sessions.get(chat);
    const tok = old && old.code === code && old.ws.ctx ? old.ws.ctx.tok : undefined;
    if (old) drop(old);
    const s = makeSocket(chat);
    s.code = code;
    sessions.set(chat, s);
    const name = [from.first_name, from.last_name].filter(Boolean).join(' ') || from.username || 'Telegram';
    join(s.ws, { type: 'join', role: 'receiver', code, name, tok, dev: { k: 'phone', os: 'Telegram' } });
  }

  function onUpdate(u) {
    const cb = u.callback_query;
    if (cb) {
      const reply = text => call('answerCallbackQuery', { callback_query_id: cb.id, text }).catch(() => {});
      const s = cb.message && sessions.get(cb.message.chat.id);
      const [id, idx, act] = String(cb.data || '').split(':');
      const q = s && s.quiz;
      if (!q || q.id !== id || String(q.idx) !== idx || q.phase !== 'question') return reply('Bu savol yopilgan.');
      if (s.answered) return reply('Javob allaqachon qabul qilingan.');
      const many = q.q.type === 'order' || q.q.multi;
      const redraw = () => push('editMessageReplyMarkup', { chat_id: s.chat, message_id: cb.message.message_id, reply_markup: { inline_keyboard: keyboard(s) } });
      if (act === 'clr') { if (s.picked.length) { s.picked = []; redraw(); } return reply('Tozalandi'); }
      if (act === 'ok') {
        const ok = submit(s, q.q.type === 'order' ? { ord: s.picked } : { sel: s.picked });
        return reply(ok ? '✅ Qabul qilindi' : q.q.type === 'order' ? 'Hamma variantni tartib bilan bosing.' : 'Javob qabul qilinmadi.');
      }
      const i = Number(act);
      if (!Number.isInteger(i) || i < 0 || i >= q.q.opts.length) return reply('');
      if (!many) return reply(submit(s, { i }) ? '✅ Qabul qilindi' : 'Javob qabul qilinmadi.');
      const at = s.picked.indexOf(i);
      if (at < 0) s.picked.push(i); else s.picked.splice(at, 1);
      redraw();
      return reply('');
    }
    const msg = u.message;
    if (!msg || !msg.text || !msg.chat || msg.chat.type !== 'private') return;
    const chat = msg.chat.id, text = msg.text.trim();
    const code = (text.match(/^(?:\/start\s+)?(\d{6})$/) || [])[1];
    const s = sessions.get(chat);
    if (text === '/stop') { if (s) drop(s); return say(chat, 'Xonadan chiqdingiz.'); }
    const q = s && s.quiz;
    const typing = q && q.phase === 'question' && q.q && ['text', 'slider'].includes(q.q.type) && !s.answered && !text.startsWith('/');
    if (typing) {
      const payload = q.q.type === 'text' ? { text } : { v: Number(text.replace(',', '.')) };
      return say(chat, submit(s, payload) ? '✅ Qabul qilindi' : 'Javob qabul qilinmadi, qayta yuboring.');
    }
    if (code) return enter(chat, code, msg.from || {});
    say(chat, "Salom! Viktorinaga qo'shilish uchun 6 xonali xona kodini yuboring.\nChiqish: /stop");
  }
  const safe = u => { try { onUpdate(u); } catch (e) { console.error('[telegram]', e && e.stack || e); } };

  const hookUrl = String(process.env.TELEGRAM_WEBHOOK_URL || BASE);
  if (hookUrl.startsWith('https://')) {          // Render: webhook (uxlab qolgan serverni ham uyg'otadi)
    const secret = crypto.createHash('sha256').update('tg:' + TOKEN).digest('hex').slice(0, 40);
    app.post('/tg/webhook', express.json({ limit: '256kb' }), (req, res) => {
      if (req.get('x-telegram-bot-api-secret-token') !== secret) return res.sendStatus(403);
      res.sendStatus(200);
      safe(req.body || {});
    });
    call('setWebhook', { url: hookUrl + '/tg/webhook', secret_token: secret, allowed_updates: ['message', 'callback_query'] })
      .then(r => console.log(r.ok ? '  🤖 Telegram bot: webhook ulandi' : '  🤖 Telegram webhook xatosi: ' + r.description))
      .catch(e => console.error('[telegram] setWebhook', e.name));
  } else {                                        // lokal kompyuter: long polling
    let offset = 0;
    const poll = async () => {
      try {
        const r = await call('getUpdates', { offset, timeout: 25, allowed_updates: ['message', 'callback_query'] }, 35000);
        if (!r.ok) throw new Error(r.description);
        for (const u of r.result) { offset = u.update_id + 1; safe(u); }
        setTimeout(poll, 100);
      } catch (e) { console.error('[telegram] getUpdates', e.message); setTimeout(poll, 3000); }
    };
    call('deleteWebhook', {}).catch(() => {}).then(poll);
    console.log('  🤖 Telegram bot: polling');
  }
};
