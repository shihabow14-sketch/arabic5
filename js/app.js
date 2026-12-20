/* لغتي الجميلة - الصف الخامس - المحرّك الرئيسي */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const strip = s => String(s).replace(/[\u064B-\u065F\u0670\u0640]/g, '');
const norm = s => strip(s).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[«»"'.,،؛:!؟?()\-–]/g, ' ').replace(/\s+/g, ' ').trim();
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const L = window.LESSONS, T = window.TEXTS, PARTS = [window.PART1, window.PART2];
const AXCOL = { 4: '#7b3fa0', 5: '#1f9ad6', 6: '#e2477c' };
const app = $('#app');

/* ---------- progress ---------- */
const PK = 'a5_progress';
const prog = () => { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch (e) { return {}; } };
function setStars(id, n) { const p = prog(); p[id] = Math.max(p[id] || 0, n); localStorage.setItem(PK, JSON.stringify(p)); }
const starStr = id => { const n = prog()[id] || 0; return n ? '⭐'.repeat(n) : ''; };

/* ---------- audio ---------- */
const Audio1 = new Audio(); let speakTimer = null, seqToken = 0;
function stopAudio() { seqToken++; Audio1.pause(); Audio1.onended = Audio1.onerror = null; if (window.speechSynthesis) speechSynthesis.cancel(); clearTimeout(speakTimer); }
function speakTTS(text, rate = 0.85) {
  return new Promise(res => {
    if (!window.speechSynthesis) { speakTimer = setTimeout(res, Math.max(2500, text.length * 70)); return; }
    const u = new SpeechSynthesisUtterance(strip(text)); u.lang = 'ar-SA'; u.rate = rate;
    const v = speechSynthesis.getVoices().find(v => /^ar/i.test(v.lang)); if (v) u.voice = v;
    u.onend = u.onerror = () => res(); speechSynthesis.speak(u);
  });
}
function playOne(url, text, token) {
  return new Promise(res => {
    if (token !== seqToken) return res(false);
    if (!url) return speakTTS(text).then(() => res(true));
    Audio1.src = url; Audio1.playbackRate = +(localStorage.getItem('a5_rate') || 1);
    Audio1.onended = () => res(true);
    Audio1.onerror = () => { if (token !== seqToken) return res(false); speakTTS(text).then(() => res(true)); };
    Audio1.play().catch(() => Audio1.onerror && Audio1.onerror());
  });
}
async function playSeq(items, onIdx, from = 0) {
  stopAudio(); const tk = seqToken;
  for (let i = from; i < items.length; i++) {
    if (tk !== seqToken) return false;
    onIdx && onIdx(i);
    await playOne(items[i].url, items[i].text, tk);
    if (tk !== seqToken) return false;
    await new Promise(r => setTimeout(r, items[i].gap ?? 350));
  }
  if (tk === seqToken) onIdx && onIdx(-1);
  return true;
}
window.addEventListener('hashchange', stopAudio);

/* ---------- sfx & confetti ---------- */
let AC;
function tone(f, d = .12, type = 'sine', v = .08, delay = 0) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(AC.destination); const t = AC.currentTime + delay; o.start(t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.stop(t + d + .02); } catch (e) { } }
const sfx = { ok: () => { tone(660, .12, 'triangle'); tone(990, .2, 'triangle', .08, .1); }, no: () => { tone(220, .25, 'sawtooth', .05); }, win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .25, 'square', .05, i * .12)), tap: () => tone(800, .04, 'square', .03) };
function confetti(n = 80) { const c = document.createElement('div'); c.className = 'confetti'; const cols = ['#ffd23f', '#e2477c', '#7b3fa0', '#1f9ad6', '#21a663', '#ff8a3d']; for (let i = 0; i < n; i++) { const p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % 6]; p.style.animationDelay = Math.random() * .5 + 's'; p.style.animationDuration = 2 + Math.random() + 's'; c.appendChild(p); } document.body.appendChild(c); setTimeout(() => c.remove(), 3500); }

/* ---------- tooltip ---------- */
let tipEl;
function tip(e, text) { hideTip(); tipEl = document.createElement('div'); tipEl.className = 'tip'; tipEl.textContent = text; document.body.appendChild(tipEl); const r = e.target.getBoundingClientRect(); tipEl.style.top = (r.bottom + 8) + 'px'; tipEl.style.left = Math.max(8, Math.min(innerWidth - 270, r.left + r.width / 2 - 130)) + 'px'; setTimeout(hideTip, 3500); }
function hideTip() { tipEl && tipEl.remove(); tipEl = null; }
document.addEventListener('scroll', hideTip, true);

/* ---------- helpers ---------- */
const lessonUrl = (id, tab) => `#/l/${id}${tab ? '/' + tab : ''}`;
function partOf(id) { return id.startsWith('w') ? window.PART2 : window.PART1; }
function crumbs(html) { $('#crumbs').innerHTML = html; }
function setAc(col) { document.documentElement.style.setProperty('--ac', col); }
function audioPath(id, kind, i) { return `audio/${id}/${kind}${i}.mp3`; }

/* ========== ROUTER ========== */
function route() {
  const h = location.hash.replace(/^#\/?/, '').split('/');
  window.scrollTo(0, 0); hideTip();
  if (h[0] === 'p') return viewPart(h[1]);
  if (h[0] === 'l' && L[h[1]]) return viewLesson(h[1], h[2]);
  viewHome();
}
window.addEventListener('hashchange', route);

/* ========== HOME ========== */
function viewHome() {
  setAc('#7b3fa0'); crumbs('الرّئيسيّة');
  const p = prog(), total = Object.keys(L).length, done = Object.keys(p).filter(k => L[k]).length;
  app.innerHTML = `
  <section class="hero">
    <span class="float" style="top:14px;left:24px">📚</span><span class="float" style="bottom:20px;left:120px;animation-delay:1s">✏️</span><span class="float" style="top:40%;left:46%;animation-delay:2s;font-size:34px">⭐</span>
    <div style="font-weight:800;opacity:.9">لُغتي الجميلةُ • الصّفُّ الخامسُ • الفصلُ الدّراسيُّ الثّاني</div>
    <h1>دروسٌ تفاعليّةٌ ممتعةٌ 🎉</h1>
    <p>اقرأْ واستمعْ، وشاهدْ مقاطعَ كرتونيّةً، وتعلّمِ النّحوَ والإملاءَ والخطَّ والتّعبيرَ، ثمَّ العبْ وتسابقْ في كلِّ درسٍ!</p>
    <div class="row"><span class="pill" style="color:var(--ink)">🏅 أنجزتَ ${AR(done)} من ${AR(total)} درسًا</span></div>
  </section>
  <div class="grid g2">
    <a class="partcard p1bg" href="#/p/p1"><span class="big">📖</span><div class="pill" style="width:max-content;color:var(--ink)">القسمُ الأوّلُ</div><h2>مهاراتي في القراءةِ</h2><div>الاستماعُ • التّحدّثُ • النّصوصُ • القرآنُ الكريمُ • الشّعرُ</div></a>
    <a class="partcard p2bg" href="#/p/p2"><span class="big">✍️</span><div class="pill" style="width:max-content;color:var(--ink)">القسمُ الثّاني</div><h2>مهاراتي في الكتابةِ</h2><div>النّحوُ • الإملاءُ • خطُّ الرّقعةِ • التّعبيرُ الكتابيُّ</div></a>
  </div>
  <h2 style="margin-top:28px">🎮 ساحةُ التّحدّي</h2>
  <div class="grid g3">
    <a class="partcard p3bg" style="min-height:160px" href="game.html"><span class="big">👾</span><h2>تحدّي اللّغةِ العربيّةِ</h2><div>لعبةُ المغامراتِ والوحوشِ</div></a>
    <a class="partcard" style="min-height:160px;background:linear-gradient(135deg,#1d2340,#7b3fa0)" href="javascript:openBoard()"><span class="big">🧑‍🏫</span><h2>السّبورةُ التّفاعليّةُ</h2><div>عجلةُ الأسماءِ • الحضورُ • نجمُ الشّهرِ</div></a>
    <a class="partcard" style="min-height:160px;background:linear-gradient(135deg,#ff8a3d,#ffd23f);color:#3b2000" href="#/l/${randomLesson()}/games"><span class="big">🎲</span><h2>لعبةٌ عشوائيّةٌ</h2><div>جرّبْ ألعابَ درسٍ مفاجئٍ</div></a>
  </div>`;
}
function randomLesson() { const ks = Object.keys(L).filter(k => L[k].games); return ks[Math.floor(Math.random() * ks.length)]; }

/* ========== PART ========== */
function viewPart(pid) {
  const P = PARTS.find(p => p.id === pid) || PARTS[0];
  setAc(pid === 'p2' ? '#e2477c' : '#7b3fa0');
  crumbs(`<a href="#/">الرّئيسيّة</a> ‹ ${P.short}`);
  app.innerHTML = `<section class="hero ${pid === 'p2' ? 'p2bg' : 'p1bg'}" style="background:none" ><div class="hero ${pid === 'p2' ? 'p2bg' : 'p1bg'}" style="margin:0"><span class="float" style="top:10px;left:20px;font-size:70px">${P.icon}</span><h1>${P.title}</h1><p>${pid === 'p1' ? 'نصوصٌ مسموعةٌ ومقروءةٌ، ومقاطعُ كرتونيّةٌ، وشروحٌ مصوّرةٌ، وألعابٌ في كلِّ درسٍ.' : 'شرحٌ تفاعليٌّ للنّحوِ والإملاءِ، ولوحةٌ لتجريبِ خطِّ الرّقعةِ، ومساعدٌ للتّعبيرِ الكتابيِّ، وقواعدُ في نهايةِ كلِّ درسٍ.'}</p>
    <a class="btn ghost" href="#/p/${pid === 'p1' ? 'p2' : 'p1'}">انتقلْ إلى ${pid === 'p1' ? 'القسمِ الثّاني: الكتابة ✍️' : 'القسمِ الأوّلِ: القراءة 📖'}</a></div></section>
  ${P.axes.map(ax => `<section class="axis"><div class="axishead" style="background:linear-gradient(135deg,${ax.color},color-mix(in srgb,${ax.color} 55%,#ff8a5b))"><span class="ic">${ax.icon}</span><div><small style="opacity:.9;font-weight:800">المحورُ ${['', '', '', '', 'الرّابعُ', 'الخامسُ', 'السّادسُ'][ax.n]}</small><h2 style="margin:0">${ax.title}</h2></div></div>
    <div class="grid g3">${ax.lessons.map(id => { const x = L[id]; return `<a class="lcard" style="--ac:${ax.color}" href="${lessonUrl(id)}"><span class="stars">${starStr(id)}</span><span class="ic">${x.icon}</span><span><small>${x.label} • ص${AR(x.page)}</small><b>${x.short || x.title}</b></span></a>`; }).join('')}</div></section>`).join('')}`;
}

/* ========== LESSON ========== */
const TABSETS = {
  reading: [['text', '📖 النّصُّ'], ['video', '🎬 المقطعُ'], ['explain', '💡 الشّرحُ'], ['grammar', '✏️ النّحوُ والقواعدُ'], ['games', '🎮 مسابقاتٌ وألعابٌ']],
  poem: [['poem', '🎵 القصيدةُ'], ['video', '🎬 المقطعُ'], ['explain', '💡 الشّرحُ'], ['grammar', '✏️ النّحوُ والقواعدُ'], ['games', '🎮 مسابقاتٌ وألعابٌ']],
  quran: [['quran', '📗 الآياتُ'], ['video', '🎬 المقطعُ'], ['explain', '💡 التّفسيرُ'], ['games', '🎮 مسابقاتٌ وألعابٌ']],
  listen: [['listen', '🎧 استمعْ'], ['video', '🎬 المقطعُ'], ['explain', '💡 الشّرحُ'], ['games', '🎮 مسابقاتٌ وألعابٌ']],
  speak: [['speak', '🎤 تحدّثْ'], ['explain', '💡 الشّرحُ'], ['games', '🎮 مسابقاتٌ وألعابٌ']],
  free: [['free', '📚 القراءةُ الحرّةُ']],
  writing: [['nahw', '✏️ النّحوُ'], ['imlaa', '🔤 الإملاءُ'], ['khat', '🖋️ الخطُّ'], ['taabir', '📝 التّعبيرُ'], ['rules', '📌 القواعدُ'], ['video', '🎬 المقطعُ'], ['games', '🎮 مسابقاتٌ وألعابٌ']]
};
function tabsFor(x) {
  let t = TABSETS[x.kind].slice();
  if (!x.video) t = t.filter(a => a[0] !== 'video');
  if (!x.games) t = t.filter(a => a[0] !== 'games');
  if (x.kind === 'speak' && !x.games) t = t.filter(a => a[0] !== 'games');
  if (x.kind === 'writing') { if (!x.imlaa) t = t.filter(a => a[0] !== 'imlaa'); if (!x.khat) t = t.filter(a => a[0] !== 'khat'); if (x.dictation) t.splice(1, 0, ['dict', '🎧 إملاءٌ اختباريٌّ']); }
  return t;
}
function viewLesson(id, tab) {
  const x = L[id], P = partOf(id), tabs = tabsFor(x);
  if (!tab || !tabs.find(t => t[0] === tab)) tab = tabs[0][0];
  setAc(AXCOL[x.axis]);
  const ax = P.axes.find(a => a.n === x.axis), list = ax.lessons, i = list.indexOf(id);
  crumbs(`<a href="#/">الرّئيسيّة</a> ‹ <a href="#/p/${P.id}">${P.short}</a> ‹ ${esc(x.short || x.title)}`);
  app.innerHTML = `
  <div class="lhead"><span class="bigic">${x.icon}</span><div class="row"><span class="pill" style="color:var(--ink)">المحورُ ${['', '', '', '', 'الرّابعُ', 'الخامسُ', 'السّادسُ'][x.axis]}: ${ax.title}</span><span class="pill" style="color:var(--ink)">${x.label}</span><span class="pill" style="color:var(--ink)">📄 ص${AR(x.page)}</span>${starStr(id) ? `<span class="pill" style="color:var(--ink)">${starStr(id)}</span>` : ''}</div>
    <h1>${esc(x.kind === 'writing' ? x.short : x.title)}</h1>${x.kind === 'writing' ? `<div style="opacity:.95">${esc(x.title)}</div>` : ''}${x.source ? `<div style="opacity:.9;font-size:15px">✍️ ${esc(x.source)}</div>` : ''}</div>
  <nav class="tabs">${tabs.map(([k, t]) => `<a class="tab ${k === 'games' ? 'game' : ''} ${k === tab ? 'on' : ''}" href="${lessonUrl(id, k)}">${t}</a>`).join('')}</nav>
  <div id="panel" class="panel"></div>
  <div class="row" style="margin-top:26px">${i > 0 ? `<a class="btn ghost" href="${lessonUrl(list[i - 1])}">→ ${esc(L[list[i - 1]].short || L[list[i - 1]].title)}</a>` : ''}<span class="sp"></span>${i < list.length - 1 ? `<a class="btn" href="${lessonUrl(list[i + 1])}">${esc(L[list[i + 1]].short || L[list[i + 1]].title)} ←</a>` : ''}</div>`;
  const panel = $('#panel');
  const V = { text: vText, poem: vPoem, quran: vQuran, listen: vListen, speak: vSpeak, free: vFree, video: vVideo, explain: vExplain, grammar: vGrammar, games: vGames, nahw: vNahw, imlaa: vImlaa, khat: vKhat, taabir: vTaabir, rules: vRules, dict: vDict };
  V[tab](panel, x, id);
}

/* ---------- reading text ---------- */
function markVocab(text, vocab, scan) {
  let h = esc(text);
  (vocab || []).forEach(v => { const w = esc(v.w); const re = new RegExp(`(${w.split('').map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\u064B-\\u065F\\u0670]*').join('')})`); h = h.replace(re, `<span class="vw" data-m="${esc(v.m)}">$1</span>`); });
  if (scan) scan.forEach(w => { const pat = strip(w).split('').map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\u064B-\\u065F\\u0670]*').join(''); h = h.replace(new RegExp(`(^|[\\s(«"])(و?ف?${pat})(?=[\\s،.؛:!؟»")]|$)`, 'g'), '$1<span class="gw">$2</span>'); });
  return h;
}
function bindVocab(root) { $$('.vw', root).forEach(e => { e.onclick = ev => { ev.stopPropagation(); tip(ev, '💡 ' + e.dataset.m); }; }); }
function playerBar(id) {
  return `<div class="playerbar" id="pb"><button class="btn sm" id="pbPlay">▶️ استمعْ للنّصِّ كاملًا</button><button class="btn sm ghost" id="pbStop">⏹️</button><div class="prog"><i id="pbProg"></i></div>
  <label style="font-size:14px">السّرعة <select id="pbRate" style="border-radius:8px;font:inherit">${[0.75, 1, 1.25].map(r => `<option ${+(localStorage.getItem('a5_rate') || 1) === r ? 'selected' : ''} value="${r}">${AR(r)}×</option>`).join('')}</select></label></div>`;
}
function bindPlayer(items, els, cls = 'now') {
  const mark = i => { els.forEach((e, k) => e.classList.toggle(cls, k === i)); $('#pbProg').style.width = i < 0 ? '0' : ((i + 1) / items.length * 100) + '%'; if (i >= 0) els[i].scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  $('#pbPlay').onclick = () => playSeq(items, mark);
  $('#pbStop').onclick = () => { stopAudio(); mark(-1); };
  $('#pbRate').onchange = e => { localStorage.setItem('a5_rate', e.target.value); Audio1.playbackRate = +e.target.value; };
  els.forEach((e, k) => e.addEventListener('click', ev => { if (ev.target.closest('.vw')) return; playSeq(items, mark, k); }));
}
function vText(p, x, id) {
  const paras = T[id];
  p.innerHTML = `<div class="card"><div class="row" style="margin-bottom:8px"><span class="pill">👆 اضغطْ على أيِّ فقرةٍ لسماعِها</span><span class="pill"><span class="vw">كلمةٌ ملوّنةٌ</span> = اضغطْ لمعرفةِ معناها</span></div>
    <h2 class="center" style="color:var(--ac)">${esc(x.title)}</h2>
    <div class="reader">${paras.map((t, i) => `<p class="para"><span class="pn">${AR(i + 1)}</span>${markVocab(t, x.vocab)}</p>`).join('')}</div>
    <p class="muted" style="text-align:left">${esc(x.source || '')}</p></div>${playerBar(id)}`;
  bindVocab(p);
  bindPlayer(paras.map((t, i) => ({ url: audioPath(id, 'p', i), text: t })), $$('.para', p));
}

/* ---------- poem ---------- */
function vPoem(p, x, id) {
  const v = T[id];
  p.innerHTML = `<div class="card"><div class="row"><span class="pill">🎵 اضغطْ على البيتِ لسماعِهِ</span><span class="pill">🧠 وضعُ الحفظِ يُخفي كلماتٍ لتتذكّرَها</span><span class="sp"></span><button class="btn sm warn" id="memo">🧠 وضعُ الحفظِ</button></div>
  <h2 class="center" style="color:var(--ac)">${esc(x.title)}</h2>
  <div class="poem">${v.map((b, i) => `<div class="bayt"><span class="n">${AR(i + 1)}</span><span class="sh">${markVocab(b[0], x.vocab)}</span><span class="sh">${markVocab(b[1], x.vocab)}</span></div>`).join('')}</div>
  <p class="muted" style="text-align:left">${esc(x.source)}</p></div>${playerBar(id)}`;
  bindVocab(p);
  bindPlayer(v.map((b, i) => ({ url: audioPath(id, 'v', i), text: b[0] + '، ' + b[1], gap: 500 })), $$('.bayt', p));
  let memo = 0;
  $('#memo').onclick = () => {
    memo = (memo + 1) % 3;
    $$('.bayt .sh', p).forEach((s, k) => {
      if (!s.dataset.orig) s.dataset.orig = s.innerHTML;
      if (memo === 0) s.innerHTML = s.dataset.orig;
      else if (memo === 1) { const words = s.textContent.split(' '); s.innerHTML = words.map((w, j) => (j % 2 ? `<span style="filter:blur(6px);cursor:pointer" onclick="this.style.filter=''">${esc(w)}</span>` : esc(w))).join(' '); }
      else if (k % 2 === 1) s.innerHTML = `<span style="filter:blur(7px);cursor:pointer" onclick="this.style.filter=''">${esc(s.textContent)}</span>`;
    });
    $('#memo').textContent = ['🧠 وضعُ الحفظِ', '🧠 المستوى ٢: إخفاءُ الشّطرِ الثّاني', '↩️ إظهارُ القصيدةِ'][memo];
  };
}

/* ---------- quran ---------- */
function vQuran(p, x, id) {
  const reciters = [['Husary_Muallim_128kbps', 'الحصري (المعلّم)'], ['Minshawy_Mujawwad_192kbps', 'المنشاوي'], ['Alafasy_128kbps', 'العفاسي'], ['Abdul_Basit_Murattal_192kbps', 'عبد الباسط']];
  const rc = localStorage.getItem('a5_reciter') || reciters[0][0];
  p.innerHTML = `<div class="card"><div class="row"><span class="pill">📗 قالَ اللهُ تعالى</span><span class="sp"></span><label>القارئ: <select id="rec" style="font:inherit;border-radius:10px;padding:4px">${reciters.map(r => `<option value="${r[0]}" ${r[0] === rc ? 'selected' : ''}>${r[1]}</option>`).join('')}</select></label></div>
  <div class="quran" style="margin-top:12px"><div class="center" style="text-align:center;font-size:.9em">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>${x.verses.map((v, i) => `<span class="ayah">${v}</span><span class="an">${AR(x.from + i)}</span> `).join('')}</div>
  <p class="center" style="text-align:center;font-weight:800">${x.ref}</p>
  <div class="box idea"><b>🎧 طريقةُ الحفظِ:</b> استمعْ إلى الآيةِ، ثمَّ أوقفْ وردّدْها، واضغطْ على «تكرارُ الآيةِ» حتّى تحفظَها.</div></div>
  <div class="playerbar"><button class="btn sm" id="qPlay">▶️ تلاوةُ الآياتِ</button><button class="btn sm ghost" id="qStop">⏹️</button><button class="btn sm warn" id="qRep">🔁 تكرارُ الآيةِ ×٣: <span id="qN">١</span></button><div class="prog"><i id="pbProg"></i></div></div>`;
  const ay = $$('.ayah', p); let cur = 0;
  const url = (i, r) => `https://everyayah.com/data/${r}/${String(x.surah).padStart(3, '0')}${String(x.from + i).padStart(3, '0')}.mp3`;
  const items = r => x.verses.map((v, i) => ({ url: url(i, r), text: v, gap: 600 }));
  const mark = i => { ay.forEach((e, k) => e.classList.toggle('now', k === i)); if (i >= 0) { cur = i; $('#qN').textContent = AR(i + 1); } $('#pbProg').style.width = i < 0 ? 0 : (i + 1) / ay.length * 100 + '%'; };
  $('#rec').onchange = e => localStorage.setItem('a5_reciter', e.target.value);
  $('#qPlay').onclick = () => playSeq(items($('#rec').value), mark);
  $('#qStop').onclick = () => { stopAudio(); mark(-1); };
  $('#qRep').onclick = () => { const it = items($('#rec').value)[cur]; playSeq([it, it, it], () => mark(cur)); };
  ay.forEach((e, k) => e.onclick = () => playSeq(items($('#rec').value), mark, k));
}

/* ---------- listening ---------- */
function vListen(p, x, id) {
  p.innerHTML = `<div class="grid g2"><div class="card center" style="text-align:center">
    <div style="font-size:90px" class="a-float">🎧</div><h2>${esc(x.title)}</h2><p class="muted">استمعْ إلى النّصِّ جيّدًا، ثمَّ أجبْ عن الأسئلةِ. يمكنُكَ إظهارُ النّصِّ بعدَ الاستماعِ.</p>
    <div class="row" style="justify-content:center"><button class="btn" id="lPlay">▶️ استمعْ</button><button class="btn ghost" id="lStop">⏹️ إيقاف</button><button class="btn warn" id="lShow">👁️ إظهارُ النّصِّ</button></div>
    <div class="prog" style="margin-top:16px;background:#eee"><i id="pbProg"></i></div></div>
    <div class="card"><h3>❓ أسئلةُ الاستماعِ</h3><ol>${(x.games?.mcq || []).slice(0, 4).map(q => `<li style="margin:6px 0"><b>${esc(q.q)}</b> <details style="display:inline"><summary class="muted" style="display:inline;cursor:pointer">(الإجابة)</summary> ${esc(q.o[q.a])}</details></li>`).join('')}</ol>
    ${x.phrase ? `<div class="box idea"><b>بيّنْ معنى:</b> «${esc(x.phrase.w)}» <details><summary>الإجابة</summary>${esc(x.phrase.m)}</details></div>` : ''}${x.note ? `<div class="box rule">${esc(x.note)}</div>` : ''}</div></div>
    <div class="card" id="ltxt" style="display:none;margin-top:16px"><div class="reader">${x.listenText.map((t, i) => `<p class="para"><span class="pn">${AR(i + 1)}</span>${esc(t)}</p>`).join('')}</div></div>`;
  const items = x.listenText.map((t, i) => ({ url: audioPath(id, 'l', i), text: t }));
  const paras = () => $$('#ltxt .para');
  const mark = i => { paras().forEach((e, k) => e.classList.toggle('now', k === i)); $('#pbProg').style.width = i < 0 ? '100%' : ((i + 1) / items.length * 100) + '%'; };
  $('#lPlay').onclick = () => playSeq(items, mark);
  $('#lStop').onclick = () => stopAudio();
  $('#lShow').onclick = () => { const t = $('#ltxt'); t.style.display = t.style.display === 'none' ? 'block' : 'none'; };
}

/* ---------- speaking ---------- */
function recorder() {
  return `<div class="recbox"><b>🎙️ سجِّلْ صوتَكَ:</b><button class="btn sm bad" id="recB">⏺️ ابدأِ التّسجيلَ</button><span id="recS" class="muted">اضغطْ وتحدّثْ، ثمَّ استمعْ إلى نفسِكَ</span><audio id="recA" controls style="display:none;max-width:100%"></audio></div>`;
}
function bindRecorder() {
  const b = $('#recB'); if (!b) return; let mr, chunks = [], t0, iv;
  b.onclick = async () => {
    if (mr && mr.state === 'recording') { mr.stop(); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true }); mr = new MediaRecorder(s); chunks = [];
      mr.ondataavailable = e => chunks.push(e.data);
      mr.onstop = () => { clearInterval(iv); s.getTracks().forEach(t => t.stop()); const a = $('#recA'); a.src = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType })); a.style.display = 'block'; b.innerHTML = '⏺️ سجّلْ مرّةً أخرى'; $('#recS').innerHTML = '✅ أحسنتَ! استمعْ إلى تسجيلِكَ 👇'; confetti(40); };
      mr.start(); t0 = Date.now(); b.innerHTML = '⏹️ إيقافُ التّسجيلِ'; iv = setInterval(() => $('#recS').innerHTML = `<span class="recdot" style="display:inline-block"></span> جارٍ التّسجيلُ… ${AR(Math.round((Date.now() - t0) / 1000))} ث`, 500);
    } catch (e) { $('#recS').textContent = 'لم نتمكّنْ من الوصولِ إلى الميكروفونِ. اسمحْ للمتصفّحِ باستخدامِهِ.'; }
  };
}
function vSpeak(p, x, id) {
  p.innerHTML = `<div class="card"><h2>${x.icon} ${esc(x.title)}</h2><p style="font-size:20px">${esc(x.intro)}</p>
  <div class="grid g2"><div><h3>💬 تحدّثْ مستعينًا بالأسئلةِ</h3><div class="grid" style="gap:8px">${x.prompts.map((q, i) => `<div class="lcard" style="cursor:pointer;box-shadow:none" data-q="${i}"><span class="ic" style="width:44px;height:44px;font-size:22px">${AR(i + 1)}</span><b style="font-size:18px">${esc(q)}</b></div>`).join('')}</div></div>
  <div><h3>⭐ آدابُ التّحدّثِ</h3><ul class="rules">${x.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>${x.safety ? `<div class="box val"><b>🛡️ الاستخدامُ الآمنُ للإنترنتِ</b><ul>${x.safety.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}</div></div>
  <div class="box idea"><b>⏱️ مؤقّتُ التّحدّثِ:</b> <button class="btn sm" id="tmB">ابدأْ دقيقتينِ</button> <span id="tmS" style="font-family:Lalezar;font-size:28px"></span></div>
  ${recorder()}</div>${x.visual ? `<div class="card" style="margin-top:16px" id="vis"></div>` : ''}`;
  $$('[data-q]', p).forEach(e => e.onclick = () => speakTTS(x.prompts[e.dataset.q]));
  bindRecorder();
  let iv; $('#tmB').onclick = () => { clearInterval(iv); let s = 120; const f = () => { $('#tmS').textContent = AR(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); if (s-- <= 0) { clearInterval(iv); sfx.win(); $('#tmS').textContent = 'انتهى الوقتُ 👏'; } }; f(); iv = setInterval(f, 1000); };
  if (x.visual) widget($('#vis'), x.visual, x);
}

/* ---------- free reading ---------- */
function vFree(p, x, id) {
  const k = 'a5_free_' + id;
  p.innerHTML = `<div class="card"><h2>📚 ${esc(x.title)}</h2><p style="font-size:20px">${esc(x.intro)}</p>
  <div class="grid g3">${x.list.map((t, i) => `<div class="card" style="background:linear-gradient(135deg,#fff,#f4f1ff)"><div style="font-size:40px">${['📜', '📘', '📗'][i % 3]}</div><b>${esc(t)}</b></div>`).join('')}</div>
  <h3 style="margin-top:18px">✅ المهامُّ</h3><div class="checklist">${x.tasks.map((t, i) => `<label><input type="checkbox" data-i="${i}"> ${esc(t)}</label>`).join('')}</div>
  <h3>✍️ اكتبْ هنا</h3><textarea class="write" id="fw" placeholder="اكتبِ الأبياتَ أو التّلخيصَ هنا… (يُحفظُ تلقائيًّا)"></textarea>
  ${recorder()}</div>`;
  const s = JSON.parse(localStorage.getItem(k) || '{}');
  $('#fw').value = s.t || ''; $$('.checklist input', p).forEach(c => { c.checked = !!(s.c || {})[c.dataset.i]; });
  const sv = () => { const c = {}; $$('.checklist input', p).forEach(e => c[e.dataset.i] = e.checked); localStorage.setItem(k, JSON.stringify({ t: $('#fw').value, c })); if (Object.values(c).filter(Boolean).length === x.tasks.length) { setStars(id, 3); } };
  $('#fw').oninput = sv; $$('.checklist input', p).forEach(c => c.onchange = () => { sv(); sfx.ok(); });
  bindRecorder();
}

/* ---------- VIDEO (cartoon) ---------- */
const BGS = {
  space: 'radial-gradient(circle at 30% 30%,#2b2f77,#0a0b26 70%)', mars: 'radial-gradient(circle at 70% 30%,#5a1f2a,#120717 70%)',
  library: 'linear-gradient(#f3e1c4 0 70%,#a9744f 70%)', lab: 'linear-gradient(#dff3ff 0 72%,#9fb7c8 72%)', city: 'linear-gradient(#8fd3ff 0 65%,#6fbf73 65%)',
  jungle: 'linear-gradient(#a8e6a1 0 62%,#4f9a45 62%)', desert: 'linear-gradient(#ffe3a3 0 60%,#e8b86b 60%)', river: 'linear-gradient(#bfe9ff 0 55%,#3fa3d8 55% 80%,#c9a36b 80%)',
  rain: 'linear-gradient(#7f97ad 0 65%,#6fae5a 65%)', farm: 'linear-gradient(#bfe9ff 0 62%,#8bc96b 62%)', mountain: 'linear-gradient(#cdeeff 0 60%,#9a7b5a 60%)',
  village: 'linear-gradient(#ffd7a8 0 66%,#e5c08a 66%)', sand: 'linear-gradient(#bfe9ff 0 52%,#e8c98f 52%)', night: 'linear-gradient(#1b2050 0 70%,#3b3060 70%)',
  room: 'linear-gradient(#ffe9f1 0 70%,#c89f7b 70%)', park: 'linear-gradient(#bfe9ff 0 60%,#7cc56b 60%)', clinic: 'linear-gradient(#e8fbff 0 70%,#bfd9e6 70%)',
  kitchen: 'linear-gradient(#fff4dc 0 68%,#d8b48a 68%)', forest: 'linear-gradient(#c5f0c0 0 64%,#5e9c4c 64%)', garden: 'linear-gradient(#d6f3ff 0 62%,#7fbf5f 62%)',
  storm: 'linear-gradient(#4b5563 0 64%,#3f6b3a 64%)', hill: 'linear-gradient(#bfe9ff 0 50%,#9bd06d 50%)', board: 'linear-gradient(#f9efe1 0 75%,#c89f7b 75%)'
};
const DECO = {
  space: ['⭐', '✨', '⭐', '✨', '🌟'], mars: ['⭐', '✨'], jungle: ['🌴', '🌿', '🌴'], forest: ['🌲', '🌳', '🍄'], garden: ['🌷', '🌻', '🌼'], desert: ['🌵', '🪨'],
  city: ['🏢', '🏬', '🏙️'], farm: ['🌾', '🌻'], rain: ['💧', '💧', '💧', '💧'], night: ['⭐', '✨', '⭐'], park: ['🌳', '🌷', '🌳'], village: ['🌴', '🏠'],
  hill: ['☁️', '☁️'], river: ['🐟', '🌿'], mountain: ['⛰️', '🌸'], storm: ['🌧️', '⚡', '🌧️'], sand: ['🌴', '☀️'], clinic: ['➕', '💊'], kitchen: ['🍳', '🥕'], library: ['📚', '📖'], lab: ['💡', '🔬'], room: ['🖼️', '🪴']
};
function vVideo(p, x, id) {
  const sc = x.video.scenes; let i = 0, playing = false;
  p.innerHTML = `<div class="card" style="padding:14px"><div class="row" style="margin-bottom:10px"><b style="font-family:Lalezar;font-size:24px">🎬 مقطعٌ كرتونيٌّ: ${esc(x.short || x.title)}</b><span class="sp"></span><span class="pill">🔊 شغّلِ الصّوتَ</span></div>
    <div class="stage" id="stg"></div>
    <div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost sm" id="vPrev">⏮️ السّابق</button><button class="btn" id="vPlay">▶️ تشغيل</button><button class="btn ghost sm" id="vNext">التّالي ⏭️</button></div>
    <div class="row" style="justify-content:center;margin-top:8px" id="dots"></div></div>
    <div class="card" style="margin-top:14px"><b>📺 مقاطعُ إضافيّةٌ:</b> <a class="btn sm ghost" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent((x.kind === 'writing' ? x.short : x.title) + ' للأطفال شرح')}">ابحثْ في يوتيوب عن «${esc(x.kind === 'writing' ? x.short : x.title)}» ↗</a> <span class="muted">(بإشرافِ وليِّ الأمرِ أو المعلّمِ)</span></div>`;
  const stg = $('#stg');
  $('#dots').innerHTML = sc.map((_, k) => `<button class="chip" data-k="${k}">${AR(k + 1)}</button>`).join('');
  function show(k, autoplay) {
    i = k; const s = sc[k];
    $$('#dots .chip').forEach((c, j) => c.classList.toggle('on', j === k));
    const deco = (DECO[s.bg] || []).map((d, j) => `<span class="deco a-float" style="font-size:${26 + (j % 3) * 10}px;top:${8 + (j * 37) % 45}%;left:${(j * 23 + 5) % 92}%;animation-delay:${j * .4}s;opacity:.8">${d}</span>`).join('');
    stg.innerHTML = `<div class="bg" style="background:${BGS[s.bg] || BGS.park}"></div>${deco}
      ${s.text ? `<div class="board">${esc(s.text)}</div>` : ''}
      ${s.actors.map(a => `<div class="actor" style="right:${100 - a.x}%;top:${a.y}%;font-size:${a.s * 0.9}px;z-index:${a.z ?? 2}"><span class="a-${a.a}">${a.e}</span></div>`).join('')}
      <div class="scn">المشهدُ ${AR(k + 1)} / ${AR(sc.length)}</div><div class="cap">${esc(s.t)}</div>${!autoplay && !playing ? `<div class="big-play"><button aria-label="تشغيل">▶️</button></div>` : ''}`;
    const bp = $('.big-play button', stg); if (bp) bp.onclick = start;
  }
  async function start() {
    playing = true; $('#vPlay').textContent = '⏸️ إيقاف';
    const items = sc.map((s, k) => ({ url: audioPath(id, 's', k), text: s.t, gap: 700 }));
    const ok = await playSeq(items, k => { if (k >= 0) show(k, true); }, i);
    playing = false; $('#vPlay') && ($('#vPlay').textContent = '▶️ تشغيل');
    if (ok) { i = 0; stg.insertAdjacentHTML('beforeend', `<div class="big-play"><div class="center" style="color:#fff;text-align:center"><div style="font-size:70px">🎉</div><h2>انتهى المقطعُ!</h2><a class="btn" href="${lessonUrl(id, 'games')}">🎮 هيّا إلى الألعابِ</a> <button class="btn ghost" id="again">🔁 إعادة</button></div></div>`); $('#again').onclick = () => { show(0); start(); }; }
  }
  $('#vPlay').onclick = () => { if (playing) { stopAudio(); playing = false; $('#vPlay').textContent = '▶️ تشغيل'; } else start(); };
  $('#vPrev').onclick = () => { stopAudio(); playing = false; show(Math.max(0, i - 1)); };
  $('#vNext').onclick = () => { stopAudio(); playing = false; show(Math.min(sc.length - 1, i + 1)); };
  $$('#dots .chip').forEach(c => c.onclick = () => { stopAudio(); playing = false; show(+c.dataset.k); });
  show(0);
}

/* ---------- EXPLAIN ---------- */
function vExplain(p, x, id) {
  p.innerHTML = `
  ${x.mainIdea ? `<div class="box idea" style="font-size:21px"><b>🎯 الفكرةُ العامّةُ:</b> ${esc(x.mainIdea)}</div>` : ''}
  ${x.visual ? `<div class="card" id="vis" style="margin:14px 0"></div>` : ''}
  ${x.tafsir ? `<div class="grid g2">${x.tafsir.map((t, i) => `<div class="card" style="border-top:6px solid var(--ac)"><div style="font-size:54px" class="a-float">${t.i}</div><h3>${AR(i + 1)}. ${esc(t.h)}</h3><p>${esc(t.t)}</p></div>`).join('')}</div>` : ''}
  ${x.ideas ? `<div class="card" style="margin-top:14px"><h3>🧩 الأفكارُ ${x.kind === 'poem' ? 'الجزئيّةُ للأبياتِ' : 'الرّئيسةُ'}</h3><div class="grid" style="gap:10px">${x.ideas.map((t, i) => `<div class="row" style="gap:12px;padding:10px;border-radius:16px;background:#faf8ff;animation:fadein .4s ${i * .12}s both"><span class="pn" style="width:38px;height:38px;border-radius:50%;background:var(--ac);color:#fff;display:grid;place-items:center;font-weight:800;flex:none">${AR(i + 1)}</span><b>${esc(t)}</b></div>`).join('')}</div></div>` : ''}
  ${x.vocab ? `<div class="card" style="margin-top:14px"><h3>📖 ثروتي اللّغويّةُ <small class="muted">(اضغطْ على البطاقةِ لقلبِها)</small></h3><div class="grid g4">${x.vocab.map(v => `<div class="flip"><div><div class="f">${esc(v.w)}</div><div class="b">${esc(v.m)}</div></div></div>`).join('')}</div></div>` : ''}
  ${x.values ? `<div class="box val"><h3>🌱 القيمُ المستفادةُ</h3><div class="chips">${x.values.map(v => `<span class="chip" style="font-size:18px">${esc(v)}</span>`).join('')}</div></div>` : ''}`;
  $$('.flip', p).forEach(f => f.onclick = () => { f.classList.toggle('on'); sfx.tap(); });
  if (x.visual) widget($('#vis'), x.visual, x);
}

/* ---------- WIDGETS ---------- */
function widget(el, key, x) {
  const W = {
    'timeline-computer': () => {
      const pts = [['١٩٦٥م', '🗄️', 120, 'الحاسوبُ جهازٌ ضخمٌ مثلُ الخِزانةِ، و(تيم) في العاشرةِ.'], ['١٩٧٦م', '🖥️', 80, 'تخرّجَ (تيم) في أكسفورد، وخزّنَ مكتبةَ أبيهِ في الحاسوبِ.'], ['تبادلُ المعلوماتِ', '🔗', 70, 'دائرةُ الأصدقاءِ تتّسعُ وتصلُ إلى بلدانٍ عدّةٍ: الإنترنت!'], ['١٩٨٩م', '🌐', 75, 'أعلنَ (تيم) مشروعَ الرّوابطِ، فصارَ العالمُ أصغرَ.'], ['اليومَ', '📱', 45, 'الحاسوبُ بحجمِ كفِّ طفلٍ صغيرٍ!']];
      el.innerHTML = `<h3>⏳ رحلةُ الحاسوبِ عبرَ الزّمنِ <small class="muted">(اضغطْ على المحطّاتِ)</small></h3><div class="tl">${pts.map((q, i) => `<div class="tlp" data-i="${i}"><span class="e" style="font-size:${q[2]}px">${q[1]}</span><span class="y">${q[0]}</span></div>`).join('')}</div><div class="box idea" id="tlx" style="font-size:20px">👆 اضغطْ على محطّةٍ لتعرفَ ماذا حدثَ.</div>`;
      $$('.tlp', el).forEach(t => t.onclick = () => { $$('.tlp', el).forEach(z => z.classList.remove('on')); t.classList.add('on'); $('#tlx', el).textContent = pts[t.dataset.i][3]; sfx.tap(); $('.e', t).animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 400); });
    },
    'dino-cards': () => {
      const d = [['🦕', 'أورنيثبود', 'أقدامُ الطّيرِ', 'نباتات 🌿', 15, '٣ أصابع مثل الطّير، وزنُها حتّى ٢٠ طنًّا'], ['🦖', 'ثيرابود', 'أقدامُ الوحشِ', 'لحوم 🍖', 12, 'أشهرُ آكلاتِ اللّحومِ وأكبرُ المفترساتِ'], ['🦕', 'ساروبود', 'أقدامُ السّحالي', 'أعشاب 🌿', 30, 'من أضخمِ الكائناتِ، ارتفاعُها ١٨ مترًا'], ['🦆', 'هادروسورس', 'السّحليّةُ القويّةُ', 'نباتات 🌿', 10, 'منقارٌ كالبطّةِ، اكتُشفتْ عظامُهُ عام ١٩٨٧']];
      el.innerHTML = `<h3>🦴 بطاقاتُ ديناصوراتِ عُمانَ <small class="muted">(اقلبِ البطاقةَ)</small></h3><div class="grid g4">${d.map(z => `<div class="flip" style="height:230px"><div><div class="f"><div><div style="font-size:70px">${z[0]}</div>${z[1]}<div style="font-size:16px;opacity:.9">${z[2]}</div></div></div><div class="b"><div><b>🍽️ ${z[3]}</b><br>📏 الطّول: نحو ${AR(z[4])} م<div style="height:10px;border-radius:9px;background:#eee;margin:6px 0"><i style="display:block;height:100%;width:${z[4] / 30 * 100}%;background:var(--ac);border-radius:9px"></i></div>${z[5]}</div></div></div></div>`).join('')}</div>
      <div class="box idea"><b>📍 أينَ وُجدتِ العظامُ؟</b><div class="grid g2" style="margin-top:8px"><div class="card center" style="text-align:center"><div style="font-size:40px">📍</div><b>قريةُ الخوضِ</b><div class="muted">ولايةُ السّيبِ - محافظةُ مسقط</div></div><div class="card center" style="text-align:center"><div style="font-size:40px">📍</div><b>منطقةُ السّيحِ الأحمرِ</b><div class="muted">ولايةُ بدبد - محافظةُ الدّاخليّة</div></div></div></div>
      <div class="box rule"><b>🧪 كيفَ حُفظتِ العظامُ؟</b> الأنهارُ حملتِ العظامَ ← رسّبتْها في المصابِّ ← غطّتْها الرّواسبُ ← نقصُ الأوكسجينِ ← لم تتحلّلْ فتحجّرتْ.</div>`;
      $$('.flip', el).forEach(f => f.onclick = () => f.classList.toggle('on'));
    },
    'quran-wonders': () => { el.innerHTML = `<h3>✨ تأمّلْ قدرةَ اللهِ</h3><div class="grid g4">${[['🌧️➡️🌱', 'مطرٌ يُحيي الأرضَ'], ['🐄➡️🥛', 'لبنٌ خالصٌ'], ['🌴🍇', 'رزقٌ حسنٌ'], ['🐝➡️🍯', 'عسلٌ فيه شفاءٌ']].map(z => `<div class="card center" style="text-align:center"><div style="font-size:44px" class="a-pulse">${z[0]}</div><b>${z[1]}</b></div>`).join('')}</div>`; },
    'anbar-field': () => {
      el.innerHTML = `<h3>🏟️ ملعبُ العنبرِ <small class="muted">(اضغطْ «ارمِ الكرةَ»)</small></h3><div class="field" id="fld"><div class="mid"></div><span style="position:absolute;top:6px;right:10px;color:#fff;font-weight:800">الطّول ٤٠ م</span><span style="position:absolute;bottom:6px;left:10px;color:#fff;font-weight:800">العرض ٢٠ م</span>
        <div id="cans" style="position:absolute;left:46%;top:30%;font-size:34px;line-height:.8;text-align:center">🥫<br>🥫<br>🥫</div><div id="ball" style="position:absolute;right:8%;top:45%;font-size:30px;transition:all .7s cubic-bezier(.3,.6,.5,1)">⚽</div>
        ${['🏃', '🏃', '🏃', '🏃', '🏃'].map((e, i) => `<span style="position:absolute;right:${5 + i * 3}%;top:${15 + i * 15}%;font-size:28px">${e}</span>`).join('')}${['🧍', '🧍', '🧍', '🧍', '🧍'].map((e, i) => `<span style="position:absolute;left:${6 + (i % 2) * 8}%;top:${12 + i * 16}%;font-size:28px">${e}</span>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="btn" id="thr">⚽ ارمِ الكرةَ!</button><button class="btn ghost" id="rst">🔄 أعدِ العُلَبَ</button><span class="pill">👥 الفريقُ: ٥ - ٨ لاعبينَ</span><span class="pill">🧰 الأدواتُ: كرةٌ صغيرةٌ + عُلَبٌ فارغةٌ</span></div>
        <div class="grid g3" style="margin-top:12px">${[['🤝', 'التّعاون'], ['✋', 'الأمانة'], ['⚡', 'سرعة الحركة'], ['🎯', 'دقّة التّصويب'], ['💪', 'تقوية البدن'], ['😊', 'راحة النّفس']].map(z => `<div class="pill" style="justify-content:center;font-size:18px">${z[0]} ${z[1]}</div>`).join('')}</div>`;
      $('#thr', el).onclick = () => { const b = $('#ball', el); b.style.right = '52%'; b.style.top = '35%'; setTimeout(() => { $('#cans', el).innerHTML = '<span style="display:inline-block;transform:rotate(80deg)">🥫</span> <span style="display:inline-block;transform:rotate(-60deg)">🥫</span> 🥫'; $('#cans', el).style.top = '62%'; sfx.ok(); }, 650); };
      $('#rst', el).onclick = () => { $('#cans', el).innerHTML = '🥫<br>🥫<br>🥫'; $('#cans', el).style.top = '30%'; const b = $('#ball', el); b.style.right = '8%'; b.style.top = '45%'; sfx.win(); speakTTS('عنبر!'); };
    },
    'screen-balance': () => {
      const items = [['📱', 'ألعابٌ إلكترونيّةٌ طويلةٌ', 0], ['⚽', 'الرّياضةُ', 1], ['📚', 'المطالعةُ', 1], ['👨‍👩‍👧', 'الأسرةُ', 1], ['🤝', 'الأصدقاءُ', 1], ['🎮', 'ألعابٌ عنيفةٌ', 0], ['🧩', 'ألغازٌ مفيدةٌ', 1], ['😴', 'السّهرُ أمامَ الشّاشةِ', 0]];
      let L1 = 0, R1 = 0;
      el.innerHTML = `<h3>⚖️ ميزانُ يومي <small class="muted">(اضغطْ على النّشاطِ لتضعَهُ في الميزانِ)</small></h3><div class="scale"><div class="beam" id="beam"></div><div class="pan" id="pg"><b>حياةٌ متوازنةٌ 😊</b><div></div></div><div class="pan" id="pb2"><b>نصرٌ زائفٌ 😵</b><div></div></div></div>
      <div class="chips" style="justify-content:center;margin-top:10px">${items.map((z, i) => `<button class="chip" data-i="${i}">${z[0]} ${z[1]}</button>`).join('')}</div><div class="box idea" id="bmsg">ضعِ الأنشطةَ في الميزانِ، ولاحظْ أيُّ الكفّتينِ أثقلُ!</div>`;
      $$('[data-i]', el).forEach(b => b.onclick = () => { const z = items[b.dataset.i]; b.disabled = true; b.style.opacity = .4; const pan = z[2] ? $('#pg div', el) : $('#pb2 div', el); pan.insertAdjacentHTML('beforeend', `<span style="font-size:30px" class="a-pop">${z[0]}</span>`); z[2] ? L1++ : R1++; const tilt = Math.max(-12, Math.min(12, (R1 - L1) * 4)); $('#beam', el).style.transform = `rotate(${tilt}deg)`; $('#pg', el).style.transform = `translateY(${-tilt * 3}px)`; $('#pb2', el).style.transform = `translateY(${tilt * 3}px)`; $('#bmsg', el).textContent = L1 > R1 ? '👏 رائعٌ! حياتُكَ متوازنةٌ: عقلٌ وجسمٌ وروحٌ.' : L1 < R1 ? '⚠️ انتبهْ! الشّاشاتُ تسرقُ وقتَكَ وصحّتَكَ.' : 'الكفّتانِ متساويتانِ… أضفْ أنشطةً مفيدةً!'; z[2] ? sfx.ok() : sfx.no(); });
    },
    'health-plate': () => {
      const g = [['🍞', 'الحبوبُ والنّشويّاتُ', 'الخبزُ والأرزُّ والمعكرونةُ: تمنحُ الطّاقةَ (أكبرُ حصّةٍ).', 72, 25], ['🥦', 'الخضرواتُ', 'غنيّةٌ بالفيتاميناتِ والألياف.', 25, 30], ['🍎', 'الفواكهُ', 'حلوةٌ ومفيدةٌ، ٢-٤ حصصٍ يوميًّا.', 20, 62], ['🍗', 'اللّحومُ والأسماكُ والبيضُ', 'تبني العضلاتِ.', 42, 82], ['🥛', 'الحليبُ والألبانُ', 'تقوّي العظامَ والأسنانَ.', 70, 75], ['🫘', 'البقولُ', 'العدسُ والفولُ: بروتينٌ نباتيٌّ.', 58, 88]];
      el.innerHTML = `<h3>🍽️ الطّبقُ العُمانيُّ الصّحّيُّ <small class="muted">(اضغطْ على الطّعامِ)</small></h3><div class="plate">${g.map((z, i) => `<span data-i="${i}" style="right:${z[3]}%;top:${z[4]}%">${z[0]}</span>`).join('')}</div><div class="box idea" id="pmsg" style="margin-top:22px">«غذاؤكَ طريقُكَ إلى صحّتِكَ» — وزارةُ الصّحّةِ</div><div class="box val">💧 اشربِ الماءَ كثيرًا، وقلّلِ السّكّرَ والملحَ والمشروباتِ الغازيّةَ.</div>`;
      $$('.plate span', el).forEach(s => s.onclick = () => { const z = g[s.dataset.i]; $('#pmsg', el).innerHTML = `<b>${z[0]} ${z[1]}:</b> ${z[2]}`; sfx.tap(); });
    },
    'doctor-tips': () => { el.innerHTML = `<h3>🩺 وصفةُ الطّبيبِ</h3><div class="grid g4">${[['🏃', 'رياضةٌ يوميّةٌ'], ['⚖️', 'وزنٌ مناسبٌ'], ['🥗', 'غذاءٌ صحّيٌّ'], ['🧑‍⚕️', 'زيارةُ الطّبيبِ'], ['😴', 'نومٌ مبكّرٌ'], ['🧠', 'عقلٌ سليمٌ']].map((z, i) => `<div class="card center" style="text-align:center;animation:a-pop .5s ${i * .1}s both"><div style="font-size:50px" class="a-bounce" >${z[0]}</div><b>${z[1]}</b></div>`).join('')}</div><div class="box rule">🎼 القافيةُ في القصيدةِ: (سليما، مستقيما، فهيما...) تنتهي بـ <b>«ـيما»</b>.</div>`; },
    'three-questions': () => {
      const q = [['⏰', 'ما أفضلُ الأوقاتِ للقيامِ بعملٍ ما؟', 'الوقتُ الذي تعملُ فيه عملًا صالحًا.'], ['👤', 'مَن أكثرُ النّاسِ أهمّيّةً؟', 'الذي تقومُ بعملٍ من أجلِ مساعدتِهِ.'], ['✅', 'ما التّصرّفُ الصّحيحُ؟', 'الخيرُ الذي تبذلُهُ في سبيلِ الآخرينَ.']];
      el.innerHTML = `<h3>❓ الأسئلةُ الثّلاثةُ وإجاباتُ الغيلمِ الحكيمِ 🐢 <small class="muted">(اقلبِ البطاقةَ)</small></h3><div class="grid g3">${q.map(z => `<div class="flip" style="height:200px"><div><div class="f"><div><div style="font-size:50px">${z[0]}</div>${z[1]}</div></div><div class="b"><div><div style="font-size:40px">🐢</div><b>${z[2]}</b></div></div></div></div>`).join('')}</div>`;
      $$('.flip', el).forEach(f => f.onclick = () => { f.classList.toggle('on'); sfx.tap(); });
    },
    'jar-path': () => {
      el.innerHTML = `<h3>🏺 دربُ الجرّةِ المتشقّقةِ <small class="muted">(اضغطْ «امشِ» عدّةَ مرّاتٍ)</small></h3><div class="path" id="pth"><span style="position:absolute;top:8px;left:12px;font-size:40px">🏠</span><span style="position:absolute;top:8px;right:12px;font-size:36px">🏞️</span><div id="lal" style="position:absolute;right:6%;top:42%;font-size:50px;transition:right 1.2s linear">🧔🏽</div><div id="flw" style="position:absolute;inset:auto 0 6px 0;height:40px;font-size:28px;white-space:nowrap;overflow:hidden"></div></div>
        <div class="row" style="margin-top:10px"><button class="btn" id="walk">🚶 امشِ بالجرّتينِ</button><span class="pill" id="days">الرّحلات: ٠</span></div><div class="box idea" id="jmsg">الجرّةُ اليُسرى متشقّقةٌ… يرشحُ منها الماءُ قطرةً قطرةً 💧</div>`;
      let n = 0; $('#walk', el).onclick = () => { n++; const l = $('#lal', el); l.style.right = '80%'; setTimeout(() => { l.style.transition = 'none'; l.style.right = '6%'; setTimeout(() => l.style.transition = 'right 1.2s linear', 50); }, 1300); $('#flw', el).textContent = (n < 3 ? '💧 ' : '🌸🌼🌺🌷 ').repeat(n * 2); $('#days', el).textContent = 'الرّحلات: ' + AR(n); if (n >= 3) { $('#jmsg', el).innerHTML = '🌸 <b>انظرْ!</b> نبتتِ الأزهارُ على جانبِ الجرّةِ المتشقّقةِ فقط! لكلِّ شيءٍ فائدةٌ.'; sfx.win(); } else sfx.tap(); };
    },
    'fox-crow': () => {
      const st = [['🦊', 'سلامٌ أيا صاحبي المحترمْ!'], ['🦊', 'لعمريَ إنّكَ باهرُ شكلٍ، بديعُ الملامحِ!'], ['🦊', 'ريشُكَ زاهي الجمالِ… فلو أنَّ صوتَكَ مثلُ ريشِكَ!'], ['🐦‍⬛', 'غاااق! 🎵'], ['🧀', 'سقطتِ الجبنةُ… وتلقّفَها الثّعلبُ!'], ['😔', 'ندمَ الغرابُ… ولكنْ تأخّرَ القسمُ.']];
      let i = 0; el.innerHTML = `<h3>🎭 حوارُ الغرابِ والثّعلبِ</h3><div class="stage" style="aspect-ratio:21/9"><div class="bg" style="background:${BGS.forest}"></div><div class="actor" style="right:30%;top:30%;font-size:70px"><span class="a-float">🐦‍⬛</span></div><div class="actor" style="right:75%;top:70%;font-size:80px"><span class="a-bounce">🦊</span></div><div class="cap" id="fc">اضغطْ «التّالي» لتتابعَ الحوارَ</div></div><div class="row" style="margin-top:10px"><button class="btn" id="fn">التّالي ←</button></div><div class="box val">🧠 العبرةُ: لا تغترَّ بالمديحِ الكاذبِ، ففي المتملّقِ مصلحةٌ خفيّةٌ.</div>`;
      $('#fn', el).onclick = () => { const z = st[i % st.length]; $('#fc', el).textContent = z[0] + ' ' + z[1]; speakTTS(z[1]); i++; };
    },
    'planets': () => { el.innerHTML = `<h3>🪐 رحلةٌ إلى الفضاءِ</h3><div class="stage" style="aspect-ratio:21/9"><div class="bg" style="background:${BGS.space}"></div>${['☀️', '🌍', '🌕', '🔴', '🪐'].map((e, i) => `<div class="actor" style="right:${10 + i * 20}%;top:50%;font-size:${[80, 60, 40, 50, 70][i]}px"><span class="a-float" style="animation-delay:${i * .3}s">${e}</span></div>`).join('')}<div class="cap">الشّمسُ • الأرضُ • القمرُ • المرّيخُ • زُحَل</div></div>`; },
    'website': () => { el.innerHTML = `<h3>🖥️ أجزاءُ الموقعِ الإلكترونيِّ</h3><div class="grid g4">${[['🏷️', 'اسمُ الموقعِ وشعارُهُ'], ['🧭', 'القائمةُ الرّئيسةُ'], ['📰', 'أحدثُ الدّروسِ والأخبارِ'], ['🔍', 'مربّعُ البحثِ'], ['🎮', 'الألعابُ والأنشطةُ'], ['✉️', 'تواصلْ معنا']].map(z => `<div class="card center" style="text-align:center"><div style="font-size:40px">${z[0]}</div><b>${z[1]}</b></div>`).join('')}</div>`; },
    'proverb': () => { el.innerHTML = `<div class="center" style="text-align:center"><div style="font-size:60px">✋🐦 &nbsp;&gt;&nbsp; 🌳🐦🐦🐦🐦🐦🐦🐦🐦🐦🐦</div><h2>عصفورٌ في اليدِ خيرٌ من عشرةٍ على الشّجرةِ</h2><p class="muted">المعنى: القليلُ المضمونُ خيرٌ من الكثيرِ غيرِ المضمونِ.</p></div>`; },
    'story-builder': () => {
      const parts = [['👤 الشّخصيّة', ['صيّادٌ شجاعٌ', 'جدّتي الحكيمةُ', 'بحّارٌ عُمانيٌّ', 'راعي غنمٍ']], ['📍 المكان', ['البحرِ', 'الصّحراءِ', 'الجبلِ الأخضرِ', 'القريةِ']], ['⚡ المشكلة', ['هبّتْ عاصفةٌ', 'ضلَّ الطّريقَ', 'فقدَ ناقتَهُ', 'نفدَ الماءُ']], ['🌟 الحلّ', ['تعاونَ مع أصحابِهِ', 'اهتدى بالنّجومِ', 'صبرَ وفكّرَ', 'ساعدَهُ غريبٌ طيّبٌ']]];
      el.innerHTML = `<h3>🎲 مولِّدُ الحكاياتِ <small class="muted">(لمساعدتِكَ على البدءِ)</small></h3><div class="grid g4">${parts.map((z, i) => `<div class="card center" style="text-align:center"><b>${z[0]}</b><div class="khatwords" style="font-family:Lalezar;font-size:24px;color:var(--ac)" id="sb${i}">؟</div></div>`).join('')}</div><button class="btn" id="sbg" style="margin-top:10px">🎲 حكايةٌ جديدةٌ</button><div class="box idea" id="sbt">يُحكى أنَّ...</div>`;
      $('#sbg', el).onclick = () => { const r = parts.map((z, i) => { const v = z[1][Math.floor(Math.random() * 4)]; $('#sb' + i, el).textContent = v; return v; }); $('#sbt', el).textContent = `يُحكى أنَّ ${r[0]} كانَ في ${r[1]}، وفجأةً ${r[2]}، ف${r[3]}، وعادَ سالمًا. والعبرةُ: …`; sfx.win(); };
    }
  };
  (W[key] || (() => { el.remove(); }))();
}

/* ---------- reading lesson grammar tab ---------- */
function vGrammar(p, x, id) {
  const g = L[x.grammar], n = g.nahw;
  const scan = x.scan || [];
  const txt = T[id] ? (Array.isArray(T[id][0]) ? T[id].map(b => b.join(' ... ')) : T[id]) : [];
  const hits = txt.map(t => markVocab(t, null, scan)).filter(h => h.includes('class="gw"'));
  p.innerHTML = `<div class="card" style="border-top:6px solid var(--ac)"><div class="row"><h2 style="margin:0">✏️ ${esc(n.title)}</h2><span class="sp"></span><a class="btn" href="${lessonUrl(x.grammar, 'nahw')}">الدّرسُ الكاملُ في قسمِ الكتابةِ ←</a></div>
    <p class="muted">هذا الدّرسُ النّحويُّ مرتبطٌ بنصِّ «${esc(x.title)}». ابحثْ عن الكلماتِ الملوّنةِ في النّصِّ.</p>
    ${n.sisters ? `<div class="chips" style="margin:10px 0">${n.sisters.slice(0, 8).map(s => `<span class="chip on" title="${esc(s.m)}">${s.v}</span>`).join('')}</div>` : ''}
    ${hits.length ? `<div class="box idea"><b>🔎 من النّصِّ: (النّواسخُ ملوّنةٌ بالأزرقِ)</b><div class="reader" style="font-size:20px">${hits.slice(0, 5).map(h => `<p class="para">${h}</p>`).join('')}</div></div>` : ''}
    <div id="mach"></div>
    <div class="box rule"><h3>القواعدُ</h3><ul class="rules">${n.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
    <div class="row"><a class="btn ok" href="${lessonUrl(x.grammar, 'games')}">🎮 العبْ ألعابَ النّحوِ</a><a class="btn ghost" href="${lessonUrl(x.grammar, 'imlaa')}">🔤 الإملاءُ</a><a class="btn ghost" href="${lessonUrl(x.grammar, 'khat')}">🖋️ الخطُّ</a><a class="btn ghost" href="${lessonUrl(x.grammar, 'taabir')}">📝 التّعبيرُ</a></div></div>`;
  machine($('#mach'), g);
}

/* ---------- grammar machine ---------- */
function machine(el, g) {
  const n = g.nahw, isInna = /inna/.test(n.kind) || (n.kind === 'irab' && n.sisters[0].v === 'إنَّ');
  const kanaVerbs = ['كانَ', 'أصبحَ', 'أضحى', 'أمسى', 'ظلَّ', 'باتَ', 'صارَ', 'ليسَ'], innaVerbs = ['إنَّ', 'كأنَّ', 'لكنَّ', 'ليتَ', 'لعلَّ'];
  const KD = [{ m: 'الحاسوبُ', k: 'ضخمٌ', kn: 'ضخمًا' }, { m: 'العملُ', k: 'منظّمٌ', kn: 'منظّمًا' }, { m: 'الطّفلُ', k: 'سعيدٌ', kn: 'سعيدًا' }, { m: 'السّماءُ', k: 'صافيةٌ', kn: 'صافيةً' }, { m: 'الدّيناصورُ', k: 'عملاقٌ', kn: 'عملاقًا' }];
  const ID = [{ m: 'الرّياضةُ', mn: 'الرّياضةَ', k: 'مفيدةٌ' }, { m: 'الفريقُ', mn: 'الفريقَ', k: 'فائزٌ' }, { m: 'النّومُ', mn: 'النّومَ', k: 'ضروريٌّ' }, { m: 'الطّعامُ', mn: 'الطّعامَ', k: 'صحّيٌّ' }, { m: 'اللاعبُ', mn: 'اللاعبَ', k: 'سريعٌ' }];
  let mode = isInna ? 'inna' : 'kana', si = 0, verb = null;
  const end = (w, last) => `${esc(w.slice(0, -1))}<span class="end">${esc(w.slice(-1))}</span>`;
  function draw() {
    const D = mode === 'kana' ? KD : ID, s = D[si % D.length], vs = mode === 'kana' ? kanaVerbs : innaVerbs;
    let words;
    if (!verb) words = [[s.m, 'مبتدأ مرفوع', 'raf'], [s.k, 'خبر مرفوع', 'raf']];
    else if (mode === 'kana') words = [[verb, 'فعل ناقص', 'verb'], [s.m, `اسم ${strip(verb)} مرفوع`, 'raf'], [s.kn, `خبر ${strip(verb)} منصوب`, 'nasb']];
    else words = [[verb, 'حرف ناسخ', 'verb'], [s.mn, `اسم ${strip(verb)} منصوب`, 'nasb'], [s.k, `خبر ${strip(verb)} مرفوع`, 'raf']];
    el.innerHTML = `<div class="machine"><div class="row" style="justify-content:center"><b style="font-family:Lalezar;font-size:24px">⚙️ آلةُ النّواسخِ</b>
      <button class="chip ${mode === 'kana' ? 'on' : ''}" data-m="kana">كانَ وأخواتُها</button><button class="chip ${mode === 'inna' ? 'on' : ''}" data-m="inna">إنَّ وأخواتُها</button></div>
      <p style="opacity:.85;margin:6px 0">1️⃣ اخترْ ناسخًا ← 2️⃣ شاهدْ كيفَ تتغيّرُ حركةُ آخرِ الكلمةِ 🟡</p>
      <div class="chips" style="justify-content:center">${vs.map(v => `<button class="chip ${v === verb ? 'on' : ''}" data-v="${v}" style="color:var(--ink)">${v}</button>`).join('')}<button class="chip" data-v="" style="color:var(--ink)">✖ بدون</button></div>
      <div class="sent">${words.map(w => `<span class="wbox ${w[2]}">${w[2] === 'verb' ? esc(w[0]) : end(w[0])}<small>${w[1]}</small></span>`).join('')}</div>
      <div class="row" style="justify-content:center"><button class="btn sm warn" id="nx">🔄 جملةٌ أخرى</button><button class="btn sm ghost" id="sp">🔊 اقرأ</button></div>
      <p style="margin:8px 0 0;font-size:15px;opacity:.85">🟩 خطٌّ أخضرُ = مرفوعٌ (ـُ)  •  🟧 خطٌّ برتقاليٌّ = منصوبٌ (ـَ)</p></div>`;
    $$('[data-m]', el).forEach(b => b.onclick = () => { mode = b.dataset.m; verb = null; draw(); });
    $$('[data-v]', el).forEach(b => b.onclick = () => { verb = b.dataset.v || null; sfx.ok(); draw(); });
    $('#nx', el).onclick = () => { si++; draw(); };
    $('#sp', el).onclick = () => speakTTS(words.map(w => w[0]).join(' '));
  }
  draw();
}

/* ---------- writing: nahw ---------- */
function vNahw(p, x, id) {
  const n = x.nahw;
  p.innerHTML = `<div class="card"><h2>✏️ أوّلًا: الأنشطةُ النّحويّةُ — ${esc(n.title)}</h2>
    ${n.remember ? `<div class="box idea"><b>💡 أتذكّرُ:</b><ul>${n.remember.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>` : ''}
    <h3>📖 أقرأُ وألاحظُ <small class="muted">(اضغطْ على الكلماتِ الملوّنةِ)</small></h3>
    <p class="passage reader" style="font-size:21px">${n.passage}</p><div class="box idea" id="pexp" style="display:none"></div>
    <h3>⚙️ جرّبْ بنفسِكَ</h3><div id="mach"></div>
    ${n.irab ? `<h3 style="margin-top:18px">🔍 الإعرابُ خطوةً خطوةً <small class="muted">(اضغطْ على كلِّ كلمةٍ)</small></h3>${n.irab.map((s, i) => `<div class="card" style="margin:10px 0;box-shadow:none"><div class="center" style="text-align:center">${s.parts.map((w, j) => `<span class="irabw" data-s="${i}" data-j="${j}">${esc(w.w)}</span>`).join('')}</div><div class="irabr" id="ir${i}">👆 اضغطْ على كلمةٍ لترى إعرابَها</div></div>`).join('')}` : ''}
    <h3 style="margin-top:18px">🃏 ${n.sisters.length > 8 ? 'النّواسخُ ومعانيها' : 'الأخواتُ ومعانيها'} <small class="muted">(اقلبِ البطاقةَ)</small></h3>
    <div class="grid g4">${n.sisters.map(s => `<div class="flip" style="height:170px"><div><div class="f">${s.v}</div><div class="b"><div><b>${esc(s.m)}</b><br><span class="muted">مثال: ${esc(s.ex)}</span></div></div></div></div>`).join('')}</div>
    ${n.compare ? `<div class="box rule" style="font-size:20px">⚖️ ${esc(n.compare)}</div>` : ''}
    <div class="box rule"><h3>القواعدُ</h3><ul class="rules">${n.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div></div>`;
  machine($('#mach'), x);
  $$('.flip', p).forEach(f => f.onclick = () => { f.classList.toggle('on'); sfx.tap(); });
  $$('.passage b', p).forEach(b => b.onclick = () => {
    const w = strip(b.textContent), e = $('#pexp');
    const kv = ['كان', 'كانت', 'اصبح', 'أصبح', 'أصبحت', 'اضحى', 'أضحى', 'امسى', 'أمست', 'أمسى', 'ظل', 'ظلّ', 'ظلت', 'بات', 'صار', 'صارت', 'ليس'].map(strip);
    const iv = ['إن', 'أن', 'كأن', 'لكن', 'ليت', 'لعل'].map(strip);
    let msg;
    if (kv.some(k => w === k || w.startsWith(k))) msg = `«${b.textContent}» فعلٌ ناقصٌ من أخواتِ كانَ: يرفعُ الاسمَ وينصبُ الخبرَ.`;
    else if (iv.includes(w.replace(/^و/, ''))) msg = `«${b.textContent}» حرفٌ ناسخٌ من أخواتِ إنَّ: ينصبُ الاسمَ ويرفعُ الخبرَ.`;
    else if (/[ًَ]$/.test(b.textContent) || /اً?$/.test(w) && /[ًَ]/.test(b.textContent)) msg = `«${b.textContent}» كلمةٌ منصوبةٌ (لاحظِ الفتحةَ/تنوينَ الفتحِ في آخرِها) — ابحثْ: هل هي خبرُ كانَ أم اسمُ إنَّ؟`;
    else msg = `«${b.textContent}» كلمةٌ مرفوعةٌ (لاحظِ الضّمّةَ في آخرِها) — ابحثْ: هل هي اسمُ كانَ أم خبرُ إنَّ؟`;
    e.style.display = 'block'; e.textContent = '💡 ' + msg; sfx.tap();
  });
  $$('.irabw', p).forEach(w => w.onclick = () => { const s = n.irab[w.dataset.s], part = s.parts[w.dataset.j]; $$(`.irabw[data-s="${w.dataset.s}"]`, p).forEach(z => z.classList.remove('on')); w.classList.add('on'); $('#ir' + w.dataset.s).innerHTML = `<b>${esc(part.w)}:</b> ${esc(part.r)}`; sfx.tap(); });
}

/* ---------- writing: imlaa ---------- */
function vImlaa(p, x, id) {
  const m = x.imlaa;
  p.innerHTML = `<div class="card"><h2>🔤 ثانيًا: ${esc(m.title)}</h2>
    <div class="box idea" style="font-size:20px">${esc(m.explain)}</div>
    ${m.passage ? `<h3>📖 أقرأُ وألاحظُ</h3><div class="reader" style="font-size:20px;background:#f7fcff;padding:14px;border-radius:16px">${esc(m.passage).replace(/«([^»]*)»/g, '<span style="background:#ffe58a;border-radius:6px;padding:0 3px">«$1»</span>')}</div><p class="muted" style="text-align:left">${esc(m.passageSrc || '')}</p>` : ''}
    ${m.alif ? `<h3>🔎 اضغطْ على الفعلِ لترى سرَّ كتابتِهِ</h3><div class="grid g4">${m.alif.map((a, i) => `<div class="flip" style="height:120px" ><div><div class="f" style="font-size:34px">${esc(a.p)}</div><div class="b"><div><b>${esc(a.m)}</b><br>${a.t === 'a' ? '⬅️ ألفٌ ممدودةٌ (ا)' : '⬅️ ألفٌ مقصورةٌ (ى)'}</div></div></div></div>`).join('')}</div>` : ''}
    <h3 style="margin-top:16px">✍️ أمثلةٌ</h3>${m.examples.map(e => `<div class="row" style="padding:10px 14px;margin:8px 0;border-radius:16px;background:#faf8ff;border:2px solid var(--line)"><b style="flex:1;font-size:20px">${esc(e.s).replace(/([؛«»])/g, '<span style="color:#e2477c;font-size:1.3em">$1</span>')}</b><span class="pill">${esc(e.why)}</span></div>`).join('')}
    <div class="box rule"><h3>القواعدُ</h3><ul class="rules">${m.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div></div>`;
  $$('.flip', p).forEach(f => f.onclick = () => { f.classList.toggle('on'); sfx.tap(); });
}

/* ---------- writing: khat ---------- */
function vKhat(p, x, id) {
  const k = x.khat; const targets = [...k.letters, ...k.words, k.sentence]; let t = 0;
  p.innerHTML = `<div class="card"><h2>🖋️ خطُّ الرّقعةِ: (${k.letters.join('، ')})</h2>
    <div class="grid g2"><div><div class="khatmodel" id="km">${k.letters.join(' ')}</div><div class="khatwords center" style="text-align:center">${k.words.join(' • ')}</div><div class="khatwords center" style="text-align:center;color:var(--ac)">${esc(k.sentence)}</div></div>
    <div><h3>💡 نصائحُ</h3><ul class="rules">${k.tips.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div></div>
    <h3 style="margin-top:16px">✍️ لوحةُ التّدريبِ <small class="muted">(اكتبْ بإصبعِكَ أو بالفأرةِ فوقَ النّموذجِ الباهتِ)</small></h3>
    <div class="row" style="margin-bottom:8px">${targets.map((w, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-t="${i}" style="font-family:'Aref Ruqaa'">${esc(w)}</button>`).join('')}</div>
    <div class="canvaswrap lines"><canvas id="kc"></canvas></div>
    <div class="row" style="margin-top:10px"><button class="btn ghost" id="kclr">🧽 امسحْ</button><button class="btn ghost" id="kgh">👻 إظهارُ/إخفاءُ النّموذجِ</button><label>اللّون <input type="color" id="kcol" value="#1d2340"></label><label>السُّمك <input type="range" id="kw" min="3" max="16" value="8"></label><button class="btn ok" id="kdone">✅ أنهيتُ</button></div></div>`;
  const cv = $('#kc'), ctx = cv.getContext('2d'); let ghost = true, drawing = false, last;
  function size() { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); paint(); }
  const strokes = []; let cur = null;
  function paint() {
    const r = cv.getBoundingClientRect(); ctx.clearRect(0, 0, r.width, r.height);
    if (ghost) { const w = targets[t]; const fs = Math.min(r.height * .62, r.width / Math.max(1.2, w.length * .55)); ctx.font = `${fs}px "Aref Ruqaa", serif`; ctx.fillStyle = 'rgba(123,63,160,.16)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.fillText(w, r.width / 2, r.height / 2); }
    ctx.lineCap = ctx.lineJoin = 'round';
    strokes.forEach(s => { ctx.strokeStyle = s.c; ctx.lineWidth = s.w; ctx.beginPath(); s.p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); });
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = e => { drawing = true; cv.setPointerCapture(e.pointerId); cur = { c: $('#kcol').value, w: +$('#kw').value, p: [pos(e)] }; strokes.push(cur); };
  cv.onpointermove = e => { if (!drawing) return; cur.p.push(pos(e)); paint(); };
  cv.onpointerup = cv.onpointercancel = () => drawing = false;
  $('#kclr').onclick = () => { strokes.length = 0; paint(); };
  $('#kgh').onclick = () => { ghost = !ghost; paint(); };
  $('#kdone').onclick = () => { if (!strokes.length) return; sfx.win(); confetti(50); if (t < targets.length - 1) { t++; $$('[data-t]', p).forEach((c, i) => c.classList.toggle('on', i === t)); strokes.length = 0; paint(); } else setStars(id, Math.max(prog()[id] || 0, 1)); };
  $$('[data-t]', p).forEach(c => c.onclick = () => { t = +c.dataset.t; $$('[data-t]', p).forEach(z => z.classList.toggle('on', z === c)); strokes.length = 0; paint(); });
  document.fonts && document.fonts.load('40px "Aref Ruqaa"').then(size); size(); addEventListener('resize', size, { once: true });
}

/* ---------- writing: taabir ---------- */
function vTaabir(p, x, id) {
  const tb = x.taabir, key = 'a5_write_' + id, cols = ['#7b3fa0', '#1f9ad6', '#e2477c', '#21a663', '#f5a524'];
  p.innerHTML = `<div class="card"><h2>📝 التّعبيرُ: ${esc(tb.title)}</h2>
    <div class="box idea" style="font-size:20px">${esc(tb.def)}</div>
    <h3>🧱 بناءُ النّصِّ</h3><div class="parts">${tb.parts.map((q, i) => `<div class="part" style="background:${cols[i % 5]}"><b>${esc(q.h)}</b><span>${esc(q.t)}</span></div>`).join('')}</div>
    <h3 style="margin-top:16px">📄 نموذجٌ <button class="btn sm ghost" id="mPlay">🔊 استمعْ للنّموذجِ</button></h3><pre class="model">${esc(tb.model)}</pre>
    <h3 style="margin-top:16px">✍️ دورُكَ الآنَ</h3><div class="box rule" style="font-size:19px">📌 ${esc(tb.prompt)}</div>
    <p class="muted">كلماتٌ تساعدُكَ (اضغطْ لإضافتِها):</p><div class="chips">${tb.words.map(w => `<button class="chip" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>
    <input id="wtitle" placeholder="✏️ العنوان" style="width:100%;margin:10px 0;padding:10px 14px;border-radius:14px;border:3px solid var(--line);font:800 20px Tajawal">
    <textarea class="write" id="wt" placeholder="اكتبْ نصَّكَ هنا… (يُحفظُ تلقائيًّا)"></textarea>
    <div class="row"><span class="pill" id="wc">٠ كلمة</span><button class="btn ghost sm" id="wread">🔊 اقرأْ نصّي</button><button class="btn ghost sm" id="wprint">🖨️ طباعة</button><button class="btn ghost sm" id="wcopy">📋 نسخ</button></div>
    <h3 style="margin-top:16px">✅ قائمةُ التّقييمِ الذّاتيِّ</h3><div class="checklist">${tb.checklist.map((c, i) => `<label><input type="checkbox" data-i="${i}"> ${esc(c)}</label>`).join('')}</div>
    <div id="wmsg"></div></div>`;
  const s = JSON.parse(localStorage.getItem(key) || '{}');
  $('#wt').value = s.t || ''; $('#wtitle').value = s.h || ''; $$('.checklist input', p).forEach(c => c.checked = !!(s.c || {})[c.dataset.i]);
  const sv = () => { const c = {}; $$('.checklist input', p).forEach(e => c[e.dataset.i] = e.checked); localStorage.setItem(key, JSON.stringify({ t: $('#wt').value, h: $('#wtitle').value, c })); const wc = $('#wt').value.trim().split(/\s+/).filter(Boolean).length; $('#wc').textContent = AR(wc) + ' كلمة'; const done = Object.values(c).filter(Boolean).length; if (done === tb.checklist.length && wc >= 40) { $('#wmsg').innerHTML = '<div class="box val center" style="text-align:center;font-size:22px">🏆 ممتازٌ! أكملتَ كتابةَ نصِّكَ وقيّمتَهُ. اعرضْهُ على معلّمِكَ.</div>'; setStars(id, Math.max(prog()[id] || 0, 2)); } };
  sv();
  $('#wt').oninput = $('#wtitle').oninput = sv; $$('.checklist input', p).forEach(c => c.onchange = () => { sv(); sfx.ok(); });
  $$('[data-w]', p).forEach(b => b.onclick = () => { const ta = $('#wt'), pos = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, pos) + ' ' + b.dataset.w + ' ' + ta.value.slice(pos); ta.focus(); sv(); sfx.tap(); });
  $('#mPlay').onclick = () => playSeq([{ url: audioPath(id, 'm', 0), text: tb.model }]);
  $('#wread').onclick = () => speakTTS(($('#wtitle').value + '. ' + $('#wt').value) || 'اكتبْ نصَّكَ أوّلًا');
  $('#wcopy').onclick = () => { navigator.clipboard?.writeText($('#wtitle').value + '\n' + $('#wt').value); sfx.ok(); };
  $('#wprint').onclick = () => { const w = open('', '_blank'); w.document.write(`<html dir="rtl"><head><meta charset="utf-8"><title>${esc(tb.title)}</title></head><body style="font:22px/2 Tajawal,sans-serif;padding:30px"><h2>${esc($('#wtitle').value || tb.title)}</h2><p style="white-space:pre-wrap">${esc($('#wt').value)}</p><p>الاسم: ................  الصّف: ......</p></body></html>`); w.document.close(); w.print(); };
}

/* ---------- writing: rules summary ---------- */
function vRules(p, x, id) {
  const sec = [['✏️ النّحو: ' + x.nahw.title, x.nahw.rules]];
  if (x.imlaa) sec.push(['🔤 الإملاء: ' + x.imlaa.title, x.imlaa.rules]);
  if (x.khat) sec.push(['🖋️ خطّ الرّقعة', x.khat.tips]);
  if (x.taabir) sec.push(['📝 التّعبير: ' + x.taabir.title, [x.taabir.def, 'البناء: ' + x.taabir.parts.map(q => q.h).join(' ← ')]]);
  p.innerHTML = `<div class="card"><div class="row"><h2 style="margin:0">📌 خلاصةُ قواعدِ الدّرسِ</h2><span class="sp"></span><button class="btn ghost sm" onclick="print()">🖨️ طباعةُ القواعدِ</button><button class="btn sm" id="rRead">🔊 استمعْ</button></div>
    ${sec.map(s => `<div class="box rule"><h3>${esc(s[0])}</h3><ul class="rules">${s[1].map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>`).join('')}
    <div class="center" style="text-align:center"><a class="btn ok" href="${lessonUrl(id, 'games')}">🎮 اختبرْ نفسَكَ الآنَ</a></div></div>`;
  $('#rRead').onclick = () => playSeq(sec.flatMap(s => s[1]).map(r => ({ url: null, text: r })));
}

/* ---------- writing: dictation ---------- */
function vDict(p, x, id) {
  p.innerHTML = `<div class="card"><h2>🎧 إملاءٌ اختباريٌّ</h2><p class="muted">استمعْ إلى الجملةِ (تُكرَّرُ مرّتينِ)، ثمَّ اكتبْها، واضغطْ «صحِّحْ». لا تنسَ علاماتِ التّرقيمِ!</p>
    ${x.dictation.map((d, i) => `<div class="card" style="box-shadow:none;margin:10px 0"><div class="row"><span class="pn" style="width:34px;height:34px;border-radius:50%;background:var(--ac);color:#fff;display:grid;place-items:center">${AR(i + 1)}</span><button class="btn sm" data-p="${i}">🔊 استمعْ</button><button class="btn sm ghost" data-s="${i}">🐢 ببطءٍ</button><span class="sp"></span><button class="btn sm ok" data-c="${i}">✔️ صحِّحْ</button><button class="btn sm ghost" data-h="${i}">👁️</button></div>
    <textarea class="write" style="min-height:80px;margin-top:8px" id="dt${i}" placeholder="اكتبِ الجملةَ هنا…"></textarea><div id="dr${i}"></div></div>`).join('')}
    <div class="center" style="text-align:center"><button class="btn warn" id="dAll">🏁 صحِّحِ الكلَّ</button></div><div id="dres"></div></div>`;
  const res = [];
  const check = i => {
    const a = norm(x.dictation[i]).split(' '), b = norm($('#dt' + i).value).split(' ').filter(Boolean);
    let ok = 0; const html = a.map((w, k) => { const g = b[k] === w; if (g) ok++; return `<span style="padding:0 4px;border-radius:6px;background:${g ? '#dcfce7' : '#fee2e2'}">${esc(x.dictation[i].replace(/[«»"]/g, '').split(/\s+/)[k] || w)}</span>`; }).join(' ');
    const sc = Math.round(ok / a.length * 100); res[i] = sc;
    $('#dr' + i).innerHTML = `<div class="box ${sc === 100 ? 'val' : 'idea'}" style="margin:6px 0">${sc === 100 ? '🌟 ممتاز! ' : '📝 '}الصّحيحُ: ${html} <b>(${AR(sc)}٪)</b></div>`;
    sc === 100 ? sfx.ok() : sfx.no(); return sc;
  };
  $$('[data-p]', p).forEach(b => b.onclick = () => { const i = +b.dataset.p, it = { url: audioPath(id, 'd', i), text: x.dictation[i], gap: 1500 }; playSeq([it, it]); });
  $$('[data-s]', p).forEach(b => b.onclick = () => speakTTS(x.dictation[+b.dataset.s], .6));
  $$('[data-c]', p).forEach(b => b.onclick = () => check(+b.dataset.c));
  $$('[data-h]', p).forEach(b => b.onclick = () => { const i = +b.dataset.h; $('#dr' + i).innerHTML = `<div class="box idea">${esc(x.dictation[i])}</div>`; });
  $('#dAll').onclick = () => { const s = x.dictation.map((_, i) => check(i)); const avg = Math.round(s.reduce((a, b) => a + b, 0) / s.length); $('#dres').innerHTML = `<div class="result"><div class="medal">${avg >= 90 ? '🏆' : avg >= 60 ? '🥈' : '💪'}</div><h2>نتيجتُكَ: ${AR(avg)}٪</h2></div>`; if (avg >= 60) { confetti(); sfx.win(); setStars(id, avg >= 90 ? 3 : 2); } };
}

/* ========== GAMES ========== */
const GTYPES = {
  mcq: ['🧠', 'سؤالٌ وجوابٌ', '#7b3fa0'], tf: ['✅', 'صحٌّ أم خطأ؟', '#21a663'], match: ['🔗', 'صِلْ بينَ الكلماتِ', '#1f9ad6'], memory: ['🃏', 'بطاقاتُ الذّاكرةِ', '#e2477c'],
  order: ['🔢', 'رتِّبِ الأحداثَ', '#ff8a3d'], sort: ['🗂️', 'صنِّفْ في السّلّةِ', '#0fa3a3'], fill: ['✏️', 'أكملِ الفراغَ', '#c03ab8'], scramble: ['🔤', 'رتِّبِ الحروفَ', '#3a56d4'],
  irab: ['🔍', 'تحدّي الإعرابِ', '#8a5a2b'], builder: ['🧱', 'ابنِ الجملةَ', '#f5a524'], race: ['⚡', 'سباقُ الأبطالِ (مختلط)', '#e5484d']
};
function vGames(p, x, id) {
  const g = x.games, types = Object.keys(GTYPES).filter(t => t === 'memory' ? (g.match || x.vocab) : t === 'race' ? (g.mcq || g.tf) : g[t]);
  p.innerHTML = `<div class="card" style="background:linear-gradient(135deg,#fff8e1,#fff)"><div class="row"><h2 style="margin:0">🎮 ساحةُ المسابقاتِ والألعابِ</h2><span class="sp"></span><span class="pill">🏅 أفضلُ نتيجةٍ: ${starStr(id) || 'لم تلعبْ بعدُ'}</span></div><p class="muted">اخترْ لعبةً، واجمعِ النّجومَ! ⭐⭐⭐</p>
  <div class="grid g3 ghub">${types.map(t => `<div class="gcard" data-g="${t}" style="background:linear-gradient(135deg,${GTYPES[t][2]},color-mix(in srgb,${GTYPES[t][2]} 55%,#ffd23f))"><span class="e">${GTYPES[t][0]}</span><b>${GTYPES[t][1]}</b></div>`).join('')}</div></div><div id="gs" class="card gstage" style="display:none;margin-top:16px"></div>`;
  $$('.gcard', p).forEach(c => c.onclick = () => { const gs = $('#gs'); gs.style.display = 'block'; gs.scrollIntoView({ behavior: 'smooth' }); runGame(gs, c.dataset.g, x, id); });
}
function finish(el, score, total, id, again) {
  const pct = total ? score / total : 0, stars = pct >= .9 ? 3 : pct >= .6 ? 2 : pct > 0 ? 1 : 0;
  if (stars) setStars(id, stars);
  el.innerHTML = `<div class="result"><div class="medal">${['💪', '🥉', '🥈', '🏆'][stars]}</div><h2>${['حاولْ مرّةً أخرى!', 'جيّد!', 'رائعٌ جدًّا!', 'ممتازٌ يا بطلُ!'][stars]}</h2><div style="font-size:44px">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><p class="score">النّتيجة: ${AR(score)} / ${AR(total)}</p><button class="btn" id="ga">🔁 العبْ مرّةً أخرى</button></div>`;
  if (stars >= 2) { sfx.win(); confetti(); }
  $('#ga', el).onclick = again;
}
function head(el, title, i, n, score) { return `<div class="ghead"><b style="font-family:Lalezar;font-size:22px">${title}</b><span class="sp"></span><span class="pill">${AR(i + 1)} / ${AR(n)}</span><span class="score">⭐ ${AR(score)}</span></div><div class="timer"><i style="width:${(i / n) * 100}%"></i></div>`; }
function runGame(el, t, x, id) {
  const g = x.games, again = () => runGame(el, t, x, id), title = GTYPES[t][0] + ' ' + GTYPES[t][1];
  if (t === 'mcq' || t === 'irab' || t === 'race') {
    let qs;
    if (t === 'mcq') qs = shuffle(g.mcq).map(q => ({ q: q.q, o: q.o, a: q.a }));
    else if (t === 'irab') qs = shuffle(g.irab).map(q => ({ q: `ما إعرابُ «${q.w}» في: ${q.s}؟`, o: q.o, a: q.a }));
    else qs = shuffle([...(g.mcq || []).map(q => ({ q: q.q, o: q.o, a: q.a })), ...(g.tf || []).map(q => ({ q: q.s, o: ['✔️ صحيح', '✖️ خطأ'], a: q.a ? 0 : 1, fixed: 1 })), ...(g.fill || []).map(q => ({ q: q.s, o: q.o, a: q.o.indexOf(q.a) }))]).slice(0, 10);
    let i = 0, score = 0, timer, hearts = 3;
    const next = () => {
      clearInterval(timer); if (i >= qs.length || (t === 'race' && hearts <= 0)) return finish(el, score, qs.length, id, again);
      const q = qs[i], order = q.fixed ? q.o.map((_, k) => k) : shuffle(q.o.map((_, k) => k));
      el.innerHTML = head(el, title, i, qs.length, score) + (t === 'race' ? `<div class="row"><span class="hearts">${'❤️'.repeat(hearts)}${'🖤'.repeat(3 - hearts)}</span><span class="sp"></span><span class="pill" id="tm">⏱️ ١٥</span></div>` : '') + `<div class="q">${esc(q.q)}</div><div class="opts">${order.map(k => `<button class="opt" data-k="${k}">${esc(q.o[k])}</button>`).join('')}</div>`;
      let left = 15; if (t === 'race') timer = setInterval(() => { left--; $('#tm', el).textContent = '⏱️ ' + AR(left); if (left <= 0) { clearInterval(timer); hearts--; sfx.no(); i++; next(); } }, 1000);
      $$('.opt', el).forEach(b => b.onclick = () => {
        clearInterval(timer); $$('.opt', el).forEach(z => z.disabled = true);
        const ok = +b.dataset.k === q.a; b.classList.add(ok ? 'ok' : 'no'); if (!ok) { $(`.opt[data-k="${q.a}"]`, el).classList.add('ok'); if (t === 'race') hearts--; } else score++;
        ok ? sfx.ok() : sfx.no(); i++; setTimeout(next, ok ? 800 : 1500);
      });
    }; next();
  }
  else if (t === 'tf') {
    const qs = shuffle(g.tf); let i = 0, score = 0;
    const next = () => { if (i >= qs.length) return finish(el, score, qs.length, id, again); const q = qs[i];
      el.innerHTML = head(el, title, i, qs.length, score) + `<div class="q" style="font-size:28px">${esc(q.s)}</div><div class="tfbtns"><button class="opt" data-v="1">✔️<br><small>صحيح</small></button><button class="opt" data-v="0">✖️<br><small>خطأ</small></button></div>`;
      $$('.opt', el).forEach(b => b.onclick = () => { const ok = (b.dataset.v === '1') === q.a; b.classList.add(ok ? 'ok' : 'no'); ok ? (score++, sfx.ok()) : sfx.no(); $$('.opt', el).forEach(z => z.disabled = true); i++; setTimeout(next, 900); }); };
    next();
  }
  else if (t === 'match') {
    const pairs = shuffle(g.match).slice(0, 6); let sel = null, done = 0, mistakes = 0;
    const L1 = shuffle(pairs.map((p, i) => [p[0], i])), R1 = shuffle(pairs.map((p, i) => [p[1], i]));
    el.innerHTML = `<div class="ghead"><b style="font-family:Lalezar;font-size:22px">${title}</b><span class="sp"></span><span class="pill" id="mm">الأخطاء: ٠</span></div><p class="muted center" style="text-align:center">اضغطْ كلمةً من اليمينِ ثمَّ ما يناسبُها من اليسارِ</p><div class="match"><div class="grid" style="gap:10px">${L1.map(a => `<div class="mi" data-s="L" data-i="${a[1]}">${esc(a[0])}</div>`).join('')}</div><div class="grid" style="gap:10px">${R1.map(a => `<div class="mi" data-s="R" data-i="${a[1]}">${esc(a[0])}</div>`).join('')}</div></div>`;
    $$('.mi', el).forEach(m => m.onclick = () => {
      if (!sel || sel.dataset.s === m.dataset.s) { $$('.mi.sel', el).forEach(z => z.classList.remove('sel')); sel = m; m.classList.add('sel'); sfx.tap(); return; }
      if (sel.dataset.i === m.dataset.i) { sel.classList.add('done'); m.classList.add('done'); sfx.ok(); done++; if (done === pairs.length) setTimeout(() => finish(el, Math.max(0, pairs.length - mistakes), pairs.length, id, again), 600); }
      else { mistakes++; $('#mm', el).textContent = 'الأخطاء: ' + AR(mistakes); [sel, m].forEach(z => { z.classList.add('no'); setTimeout(() => z.classList.remove('no'), 700); }); sfx.no(); }
      sel.classList.remove('sel'); sel = null;
    });
  }
  else if (t === 'memory') {
    const src = g.match ? g.match : x.vocab.map(v => [v.w, v.m]);
    const pairs = shuffle(src).slice(0, 6); const cards = shuffle(pairs.flatMap((p, i) => [[p[0], i], [p[1], i]]));
    let open = [], found = 0, moves = 0;
    el.innerHTML = `<div class="ghead"><b style="font-family:Lalezar;font-size:22px">${title}</b><span class="sp"></span><span class="pill" id="mv">المحاولات: ٠</span></div><div class="memory">${cards.map((c, k) => `<div class="mem" data-i="${c[1]}"><div><div class="f">❓</div><div class="b">${esc(c[0])}</div></div></div>`).join('')}</div>`;
    $$('.mem', el).forEach(m => m.onclick = () => {
      if (m.classList.contains('on') || m.classList.contains('done') || open.length === 2) return;
      m.classList.add('on'); open.push(m); sfx.tap();
      if (open.length === 2) { moves++; $('#mv', el).textContent = 'المحاولات: ' + AR(moves);
        if (open[0].dataset.i === open[1].dataset.i) { open.forEach(z => z.classList.add('done')); open = []; found++; sfx.ok(); if (found === pairs.length) setTimeout(() => finish(el, Math.max(1, pairs.length * 2 - moves + pairs.length), pairs.length * 2, id, again), 700); }
        else setTimeout(() => { open.forEach(z => z.classList.remove('on')); open = []; }, 900); }
    });
  }
  else if (t === 'order' || t === 'builder') {
    const sets = t === 'order' ? [{ items: g.order.items, prompt: g.order.prompt }] : g.builder.map(b => ({ items: b.words, prompt: 'رتِّبِ الكلماتِ لتكوِّنَ جملةً صحيحةً — ' + b.hint }));
    let si = 0, total = 0;
    const play = () => {
      if (si >= sets.length) return finish(el, total, sets.length, id, again);
      const S = sets[si]; let cur = shuffle(S.items.map((v, k) => k)); if (cur.every((v, k) => v === k)) cur.reverse();
      const draw = () => { el.innerHTML = `<div class="ghead"><b style="font-family:Lalezar;font-size:22px">${title}</b><span class="sp"></span>${sets.length > 1 ? `<span class="pill">${AR(si + 1)} / ${AR(sets.length)}</span>` : ''}</div><p class="center" style="text-align:center;font-weight:800">${esc(S.prompt)}</p><p class="muted center" style="text-align:center">اسحبْ العناصرَ أو استخدمِ الأسهمَ ⬆️⬇️</p>
        <div class="orderlist ${t === 'builder' ? 'row' : ''}" style="${t === 'builder' ? 'justify-content:center' : ''}">${cur.map((k, pos) => `<div class="oi" data-k="${k}" ${t === 'builder' ? 'style="font-size:26px"' : ''}><span class="n">${AR(pos + 1)}</span><span style="flex:1">${esc(S.items[k])}</span><button class="btn sm ghost" data-up="${pos}">${t === 'builder' ? '→' : '⬆️'}</button><button class="btn sm ghost" data-dn="${pos}">${t === 'builder' ? '←' : '⬇️'}</button></div>`).join('')}</div>
        <div class="center" style="text-align:center;margin-top:14px"><button class="btn ok" id="chk">✔️ تحقّقْ</button></div>`;
        $$('[data-up]', el).forEach(b => b.onclick = () => { const i = +b.dataset.up; if (i > 0) { [cur[i - 1], cur[i]] = [cur[i], cur[i - 1]]; sfx.tap(); draw(); } });
        $$('[data-dn]', el).forEach(b => b.onclick = () => { const i = +b.dataset.dn; if (i < cur.length - 1) { [cur[i + 1], cur[i]] = [cur[i], cur[i + 1]]; sfx.tap(); draw(); } });
        dragSort($('.orderlist', el), () => { cur = $$('.oi', el).map(e => +e.dataset.k); draw(); });
        $('#chk', el).onclick = () => { let good = 0; $$('.oi', el).forEach((e, pos) => { const ok = +e.dataset.k === pos; if (ok) good++; e.classList.add(ok ? 'good' : 'badp'); }); const all = good === cur.length; all ? (sfx.win(), total++) : sfx.no(); setTimeout(() => { if (all || t === 'builder') { si++; play(); } else { $$('.oi', el).forEach(e => e.classList.remove('good', 'badp')); } }, all ? 1000 : 1400); if (!all && t === 'order') { el.querySelector('#chk').textContent = '🔁 حاولْ مجدّدًا'; } };
      };
      draw();
    }; play();
  }
  else if (t === 'sort') {
    const S = g.sort, items = shuffle(S.items); let sel = null, placed = 0, score = 0;
    el.innerHTML = `<div class="ghead"><b style="font-family:Lalezar;font-size:22px">${title}</b></div><p class="center" style="text-align:center;font-weight:800">${esc(S.prompt)}</p><p class="muted center" style="text-align:center">اضغطْ بطاقةً ثمَّ اضغطِ السّلّةَ المناسبةَ</p>
      <div class="pool">${items.map((it, k) => `<span class="tok" data-k="${k}">${esc(it[0])}</span>`).join('')}</div>
      <div class="sortzone">${S.groups.map((gname, gi) => `<div class="bin" data-g="${gi}"><h4>${esc(gname)}</h4></div>`).join('')}</div>`;
    $$('.tok', el).forEach(tk => tk.onclick = () => { $$('.tok.sel', el).forEach(z => z.classList.remove('sel')); sel = tk; tk.classList.add('sel'); sfx.tap(); });
    $$('.bin', el).forEach(b => b.onclick = () => { if (!sel) return; const it = items[sel.dataset.k], ok = it[1] === +b.dataset.g; sel.classList.remove('sel'); sel.classList.add(ok ? 'ok' : 'no'); b.appendChild(sel); sel.onclick = null; if (ok) { score++; sfx.ok(); } else { sfx.no(); } sel = null; placed++; if (placed === items.length) setTimeout(() => finish(el, score, items.length, id, again), 900); });
  }
  else if (t === 'fill') {
    const qs = shuffle(g.fill); let i = 0, score = 0;
    const next = () => { if (i >= qs.length) return finish(el, score, qs.length, id, again); const q = qs[i];
      el.innerHTML = head(el, title, i, qs.length, score) + `<div class="q">${esc(q.s).replace('____', '<span class="slot" style="display:inline-grid;min-width:90px;vertical-align:middle" id="sl">؟</span>').replace(/__/, '<span class="slot" style="display:inline-grid;min-width:50px;vertical-align:middle" id="sl">؟</span>')}</div><div class="opts" style="grid-template-columns:repeat(${q.o.length},1fr)">${shuffle(q.o).map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      $$('.opt', el).forEach(b => b.onclick = () => { const ok = b.dataset.o === q.a; $('#sl', el).textContent = q.a; b.classList.add(ok ? 'ok' : 'no'); ok ? (score++, sfx.ok()) : sfx.no(); $$('.opt', el).forEach(z => z.disabled = true); i++; setTimeout(next, 1100); }); };
    next();
  }
  else if (t === 'scramble') {
    const ws = shuffle(g.scramble); let i = 0, score = 0;
    const next = () => { if (i >= ws.length) return finish(el, score, ws.length, id, again); const w = ws[i], letters = [...w]; let pool = shuffle(letters.map((c, k) => k)); if (letters.length > 1 && pool.every((v, k) => v === k)) pool.reverse(); let ans = [];
      const draw = () => { el.innerHTML = head(el, title, i, ws.length, score) + `<p class="center muted" style="text-align:center">رتِّبِ الحروفَ لتكوّنَ كلمةً من الدّرسِ 💡 تبدأُ بحرفِ «${w[0]}»</p><div class="slots">${letters.map((_, k) => `<span class="slot">${ans[k] !== undefined ? letters[ans[k]] : ''}</span>`).join('')}</div><div class="pool">${pool.map(k => `<span class="tok" style="font-size:28px" data-k="${k}">${letters[k]}</span>`).join('')}</div><div class="center" style="text-align:center;margin-top:10px"><button class="btn ghost sm" id="undo">↩️ تراجع</button></div>`;
        $$('.pool .tok', el).forEach(tk => tk.onclick = () => { ans.push(+tk.dataset.k); pool = pool.filter(k => k !== +tk.dataset.k); sfx.tap(); if (ans.length === letters.length) { const ok = ans.map(k => letters[k]).join('') === w; draw(); $$('.slot', el).forEach(s => s.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)'); ok ? (score++, sfx.ok()) : sfx.no(); if (!ok) $('.slots', el).insertAdjacentHTML('afterend', `<p class="center" style="text-align:center">الكلمةُ: <b>${w}</b></p>`); i++; setTimeout(next, 1300); } else draw(); });
        $('#undo', el).onclick = () => { if (ans.length) { pool.push(ans.pop()); draw(); } }; };
      draw(); };
    next();
  }
}
function dragSort(list, onDrop) {
  let drag = null;
  $$('.oi', list).forEach(it => {
    it.onpointerdown = e => { if (e.target.closest('button')) return; drag = it; it.classList.add('dragging'); it.setPointerCapture(e.pointerId); };
    it.onpointermove = e => { if (drag !== it) return; const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.oi'); if (over && over !== it && over.parentNode === list) { const r = over.getBoundingClientRect(); const after = list.classList.contains('row') ? e.clientX < r.left + r.width / 2 : e.clientY > r.top + r.height / 2; list.insertBefore(it, after ? over.nextSibling : over); } };
    it.onpointerup = () => { if (drag === it) { it.classList.remove('dragging'); drag = null; onDrop(); } };
  });
}

route();
if (window.speechSynthesis) speechSynthesis.getVoices();
})();
