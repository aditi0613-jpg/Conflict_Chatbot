// Speak-Up Bot: anonymous incident reporting with AI severity rating.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js';
import { getFirestore, collection, addDoc, updateDoc, doc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-app-check.js';
import { getAI, getGenerativeModel, GoogleAIBackend } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-ai.js';
import { assess, levelOf, LEVEL_COLOR } from './severity.js';

const cfg = window.CIVILSHIFT_CONFIG || {};
const $ = id => document.getElementById(id);
let db = null, model = null;
try {
  if (cfg.firebase && !String(cfg.firebase.apiKey).startsWith('PASTE')) {
    const app = initializeApp(cfg.firebase);
    db = getFirestore(app);
    const site = cfg.appCheckSiteKey;
    if (site && !site.startsWith('PASTE')) {
      initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(site), isTokenAutoRefreshEnabled: true });
      const ai = getAI(app, { backend: new GoogleAIBackend() });
      model = getGenerativeModel(ai, { model: (cfg.gemini && cfg.gemini.model) || 'gemini-3.8-flash', generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } });
    }
  }
} catch (e) { console.warn('Firebase not configured', e); }
const aiOn = !!model;
$('aiState').textContent = aiOn ? 'Gemini severity check on' : 'Rule-based mode (AI not set up)';

const R = {};
let step = 'desc';

function say(t, cls = 'bot', k = 'Speak-Up Bot') {
  const d = document.createElement('div'); d.className = 'm ' + cls;
  if (cls === 'bot' && k) { const s = document.createElement('span'); s.className = 'k'; s.textContent = k; d.appendChild(s); }
  d.appendChild(document.createTextNode(t)); $('log').appendChild(d); $('log').scrollTop = 1e6; return d;
}
function choices(list, fn) {
  const d = document.createElement('div'); d.className = 'choices';
  list.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.onclick = () => { d.remove(); say(c, 'me'); fn(c); }; d.appendChild(b); });
  $('log').appendChild(d); $('log').scrollTop = 1e6;
}
function busy(on) { $('sendB').disabled = on; $('inp').disabled = on; }
function meter(v) {
  const l = levelOf(v); $('mval').textContent = v.toFixed(1);
  $('mbar').style.width = v * 10 + '%'; $('mbar').style.background = LEVEL_COLOR[l];
  $('mlab').textContent = l + ' severity'; $('mlab').style.color = LEVEL_COLOR[l];
}

function start() {
  Object.keys(R).forEach(k => delete R[k]); step = 'desc';
  $('mval').textContent = '–'; $('mbar').style.width = '0'; $('mlab').textContent = 'Waiting for a report'; $('mlab').style.color = '';
  say("Hello. This is a safe space to report rude, disrespectful or abusive behaviour at work. I won't ask your name.\n\nWhat happened? Describe it in your own words.");
}
function ask() {
  if (step === 'source') { say('Who was it from?'); choices(['Guest', 'Co-worker', 'Supervisor / manager', 'Other'], c => { R.source = c; step = 'freq'; ask(); }); }
  else if (step === 'freq') { say('Has this happened before?'); choices(['Just once', 'A few times', 'Repeatedly (weekly or more)'], c => { R.freq = c; step = 'dept'; ask(); }); }
  else if (step === 'dept') { say('Which department do you work in?'); choices(['Front Office', 'F&B Service', 'Housekeeping', 'Kitchen', 'Other'], c => { R.dept = c; step = 'assess'; run(); }); }
}
async function run() {
  busy(true);
  const t = say(aiOn ? 'Checking severity with AI…' : 'Checking severity…'); t.classList.add('typing');
  const a = await assess(R, model); t.remove(); Object.assign(R, a);
  meter(a.score); const lvl = levelOf(a.score); R.level = lvl;
  const box = document.createElement('div'); box.className = 'sev'; box.style.borderColor = LEVEL_COLOR[lvl];
  const h = document.createElement('h3'); h.style.color = LEVEL_COLOR[lvl]; h.textContent = `${lvl} severity • ${a.score.toFixed(1)}/10`;
  const p1 = document.createElement('p'); p1.innerHTML = '<b>Type:</b> '; p1.append(a.category);
  const p2 = document.createElement('p'); p2.textContent = a.reason;
  const sm = document.createElement('small'); sm.textContent = (a.engine === 'gemini' ? 'Assessed by Gemini AI' : 'Assessed by keyword rules') + ' • a guide for HR, not a final judgement';
  box.append(h, p1, p2, sm); $('log').appendChild(box);
  say(a.reply); busy(false);
  if (lvl === 'Critical' || lvl === 'High') await submit('Sent automatically');
  else if (lvl === 'Moderate') {
    say('Would you like me to send this to HR so they can act on it?');
    choices(['Yes, send to HR', 'No, just keep it logged', 'No, discard it'], async c => {
      if (c.startsWith('Yes')) await submit('Sent by employee');
      else if (c.includes('logged')) await submit('Logged only');
      else { say('Okay, nothing was saved.'); again(); }
    });
  } else {
    say('This looks low severity. Should I log it anonymously so HR can spot patterns if it keeps happening?');
    choices(['Yes, log it', 'No, discard it'], async c => { if (c.startsWith('Yes')) await submit('Logged only'); else { say('Okay, nothing was saved.'); again(); } });
  }
}
async function submit(route) {
  if (!db) { say('The HR inbox is not connected yet (Firebase settings missing in config.js), so this report was not saved. Please tell HR directly.'); again(); return; }
  try {
    const ref = await addDoc(collection(db, 'reports'), {
      desc: R.desc.slice(0, 2000), source: R.source, freq: R.freq, dept: R.dept,
      score: R.score, level: R.level, category: R.category, summary: R.summary, reason: R.reason, action: R.action,
      engine: R.engine, route, status: 'New', contact: '', hrNote: '', createdAt: serverTimestamp()
    });
    R.ref = ref; R.code = ref.id.slice(0, 6).toUpperCase();
    say(route === 'Logged only' ? `Logged anonymously for pattern tracking. Reference: ${R.code}`
      : `Sent to HR${R.level === 'Critical' ? ' as URGENT' : R.level === 'High' ? ' as high priority' : ''}. Reference: ${R.code}.\nRecommended action shared with HR: ${R.action}`);
    if (route !== 'Logged only') {
      say('Do you want HR to follow up with you? This is optional.');
      choices(['Add a contact', 'Stay anonymous'], c => { if (c === 'Add a contact') { step = 'contact'; say('Type a phone number, email or staff ID HR can use (within 30 minutes).'); } else { say('You stay anonymous.'); again(); } });
    } else again();
  } catch (e) {
    console.error(e); say(`The report could not be saved (${e.code || 'error'}). Please tell HR directly.`); again();
  }
}
function again() { choices(['Report another incident'], () => { $('log').innerHTML = ''; start(); }); }

$('f').addEventListener('submit', async e => {
  e.preventDefault(); const v = $('inp').value.trim(); if (!v) return; $('inp').value = ''; say(v, 'me');
  if (step === 'desc') {
    if (v.length < 8) { say('Could you add a little more detail about what was said or done?'); return; }
    R.desc = v; step = 'source'; ask();
  } else if (step === 'contact') {
    try { await updateDoc(doc(db, 'reports', R.ref.id), { contact: v.slice(0, 120) }); say('Added. HR may contact you about this report.'); }
    catch (err) { say('Could not add the contact. Please give HR your reference ' + R.code + '.'); }
    step = 'done'; again();
  } else say('Please use the buttons above, or start a new report.');
});
$('inp').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('f').requestSubmit(); } });
start();
