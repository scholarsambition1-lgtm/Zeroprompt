export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY missing in Vercel Environment Variables' });
  }

  const { systemInstruction, userPrompt } = req.body || {};
  const models = [
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-3-flash-preview',
    'gemini-2.0-flash'
  ];
  let lastError = 'Gemini API call failed';

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: userPrompt || '' }] }],
            systemInstruction: { parts: [{ text: systemInstruction || '' }] }
          })
        }
      );

      const data = await response.json();
      if (response.ok) {
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (text) return res.status(200).json({ text, model });
      } else {
        lastError = data?.error?.message || `HTTP ${response.status}`;
      }
    } catch (err) {
      lastError = err?.message || lastError;
    }
  }

  return res.status(502).json({ error: lastError });
}
