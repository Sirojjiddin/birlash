// AI so'rovi: Groq, ishlamasa (limit, xato, kechikish) Gemini. Kalitlarni vergul bilan bir nechta yozish mumkin.
module.exports = async (prompt, ms = 20000) => {
  const keys = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean);
  const post = (url, headers, body) => fetch(url, { method: 'POST', signal: AbortSignal.timeout(Math.min(ms, 9000)), headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const tries = [];
  for (const key of keys(process.env.GROQ_API_KEY)) for (const model of [process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant']) tries.push(async () => {
    const r = await post((process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1') + '/chat/completions', { authorization: 'Bearer ' + key }, { model, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: prompt }] });
    if (r.ok) return JSON.parse((await r.json()).choices[0].message.content);
  });
  for (const key of keys(process.env.GEMINI_API_KEY)) for (const model of [process.env.AI_MODEL, 'gemini-flash-lite-latest', 'gemini-flash-latest'].filter(Boolean)) tries.push(async () => {
    const r = await post(`${process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com'}/v1beta/models/${model}:generateContent`, { 'x-goog-api-key': key }, { contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } });
    if (r.ok) return JSON.parse((await r.json()).candidates[0].content.parts[0].text);
  });
  for (const t of tries) try { const out = await t(); if (out) return out; } catch {}
  throw new Error('AI javob bermadi');
};
