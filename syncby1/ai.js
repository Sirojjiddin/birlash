// Tez AI so'rovi: avval Groq (eng tez), keyin Gemini. JSON qaytaradi.
module.exports = async (prompt, ms = 20000) => {
  const g = process.env.GEMINI_API_KEY, q = process.env.GROQ_API_KEY, signal = AbortSignal.timeout(ms);
  const post = (url, headers, body) => fetch(url, { method: 'POST', signal, headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
  if (q) try {
    const r = await post((process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1') + '/chat/completions', { authorization: 'Bearer ' + q },
      { model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', response_format: { type: 'json_object' }, messages: [{ role: 'user', content: prompt }] });
    if (r.ok) return JSON.parse((await r.json()).choices[0].message.content);
  } catch {}
  for (const model of g ? [process.env.AI_MODEL, 'gemini-flash-lite-latest', 'gemini-flash-latest'].filter(Boolean) : []) {
    const r = await post(`${process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com'}/v1beta/models/${model}:generateContent`, { 'x-goog-api-key': g },
      { contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } });
    if (r.ok) return JSON.parse((await r.json()).candidates[0].content.parts[0].text);
  }
  throw new Error('AI javob bermadi');
};
