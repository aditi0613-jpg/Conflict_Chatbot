// Severity assessment: Gemini first, keyword rules as a backup if the AI call fails.
export const LEVEL_COLOR = { Low: '#0fb5a6', Moderate: '#f2a900', High: '#e8702a', Critical: '#e0413a' };
export const levelOf = v => (v >= 9 ? 'Critical' : v >= 7 ? 'High' : v >= 4 ? 'Moderate' : 'Low');

const RULES = [
  { c: 'Sexual harassment', w: 9, k: ['touch', 'grope', 'sexual', 'sexy', 'your body', 'come to my room', 'kiss', 'date me', 'nude', 'inappropriate photo'] },
  { c: 'Threat or violence', w: 9, k: ['hit me', 'slap', 'pushed me', 'threat', 'kill', 'hurt you', 'beat', 'weapon', 'physically'] },
  { c: 'Discrimination or slurs', w: 7.5, k: ['caste', 'religion', 'because i am a woman', 'because of my', 'slur', 'racist', 'your community'] },
  { c: 'Abusive language', w: 6.5, k: ['abuse', 'swore', 'swear', 'bastard', 'shut up', 'idiot', 'stupid', 'useless', 'worthless', 'get lost', 'get out'] },
  { c: 'Threat to job', w: 6, k: ['fire you', 'get you fired', 'sack', 'terminate', 'lose your job', 'salary cut'] },
  { c: 'Public humiliation', w: 5, k: ['in front of', 'publicly', 'everyone laughed', 'humiliat', 'embarrass'] },
  { c: 'Exclusion or ignoring', w: 3.5, k: ['ignore', 'excluded', 'left out', 'not invited', 'silent treatment'] },
  { c: 'Condescension or dismissal', w: 3, k: ['condescend', 'talked down', 'your opinion', 'nobody asked', 'just do your job', 'rude', 'sarcas', 'mock', 'belittl', 'shout', 'yell'] }
];

export function ruleAssess(r) {
  const l = r.desc.toLowerCase();
  let best = { c: 'General rudeness', w: 2 };
  RULES.forEach(x => { if (x.k.some(k => l.includes(k)) && x.w > best.w) best = x; });
  let v = best.w;
  if (r.freq === 'Repeatedly (weekly or more)') v += 1.5; else if (r.freq === 'A few times') v += 0.7;
  if (r.source === 'Supervisor / manager') v += 0.8;
  v = Math.min(10, Math.round(v * 10) / 10);
  return {
    score: v, category: best.c, summary: r.desc.slice(0, 180),
    reason: 'Rated by keyword rules because the AI check was unavailable.',
    action: v >= 9 ? 'Immediate HR and management action; make sure the employee is safe and separated from the person involved.'
      : v >= 7 ? 'HR to review within 24 hours and speak to the person involved.'
      : v >= 4 ? 'HR or the supervisor to address the behaviour and monitor.'
      : 'Log for pattern tracking; no formal action unless it repeats.',
    reply: v >= 7 ? 'This is serious and it is not your fault. Your report is going to HR now.' : 'Thank you for speaking up. What happened was not okay.',
    engine: 'rules'
  };
}

export async function assess(r, cfg) {
  const key = cfg && cfg.gemini && cfg.gemini.apiKey;
  if (!key || key.startsWith('PASTE')) return ruleAssess(r);
  const prompt = `You assess reports of workplace incivility from hotel employees for HR triage. Be fair and careful; do not invent facts.
Report:
- What happened: """${r.desc}"""
- Who did it: ${r.source}
- How often: ${r.freq}
- Department: ${r.dept}
Severity scale 0-10: Low 0-3.9 (one-off mild rudeness, dismissiveness); Moderate 4-6.9 (repeated condescension, public belittling, exclusion, derogatory remarks); High 7-8.9 (abusive language, slurs or discrimination, threats to job, persistent targeting, abuse of power by a supervisor); Critical 9-10 (sexual harassment, unwanted physical contact, threats of violence, any safety risk). Raise the score for repetition and for a supervisor as the source.
Return only JSON: {"score":number,"category":"short label","summary":"one neutral sentence for HR","reason":"one sentence on why this score","action":"one sentence recommended HR action","reply":"two short, warm sentences to the employee, no promises HR cannot keep"}`;
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 20000);
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.gemini.model || 'gemini-3.8-flash')}:generateContent`, {
      method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } })
    });
    clearTimeout(t);
    if (!res.ok) throw new Error('Gemini ' + res.status);
    const data = await res.json();
    const text = data.candidates[0].content.parts.map(p => p.text || '').join('');
    const o = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    const s = Math.max(0, Math.min(10, +o.score || 0));
    return {
      score: Math.round(s * 10) / 10,
      category: String(o.category || 'Incivility').slice(0, 60),
      summary: String(o.summary || '').slice(0, 300),
      reason: String(o.reason || '').slice(0, 300),
      action: String(o.action || '').slice(0, 300),
      reply: String(o.reply || '').slice(0, 400),
      engine: 'gemini'
    };
  } catch (e) {
    console.warn('AI assessment failed, using rules:', e);
    return ruleAssess(r);
  }
}
