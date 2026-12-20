/* السبورة التفاعلية للمعلم: الشعب، العجلة العشوائية، الحضور، النقاط والملاحظات، نجم الشهر
   كل البيانات تُحفظ في متصفح المعلم (localStorage) حسب التاريخ. لا تُرسَل إلى أي خادم. */
(function () {
  const KEY = 'a5_board_v1';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const pad = n => String(n).padStart(2, '0');
  const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const COLORS = ['#7b3fa0', '#e2477c', '#1f9ad6', '#21a663', '#f5a524', '#ff6b3d', '#3a56d4', '#c03ab8', '#0fa3a3', '#8a5a2b'];
  const AV = ['🦁', '🐯', '🦊', '🐼', '🐨', '🐸', '🦉', '🐬', '🦅', '🐢', '🐝', '🦋', '🐙', '🦄', '🐳', '🐧', '🦒', '🐘', '🐪', '🦈'];
  const ATT = { p: ['حاضر', '#21a663', '✅'], a: ['غائب', '#e5484d', '❌'], l: ['متأخر', '#f5a524', '⏰'], e: ['مستأذن', '#1f9ad6', '📝'] };
  const NOTES = {
    good: [['🙋', 'مشاركة فعّالة'], ['💡', 'إجابة مبدعة'], ['📘', 'واجب ممتاز'], ['🤝', 'مساعدة زميل'], ['🧹', 'نظام وترتيب'], ['🌟', 'سلوك مثالي']],
    bad: [['🗣️', 'كثرة الكلام'], ['📕', 'لم يُحضر الكتاب'], ['📝', 'واجب غير مكتمل'], ['📱', 'استخدام جهاز'], ['😴', 'عدم انتباه'], ['⚠️', 'سلوك غير مناسب'], ['🥊', 'مشاجرة'], ['🚪', 'خروج دون إذن']]
  };
  const W = { present: 1, late: -0.5, absent: -1, correct: 3, tried: 1, point: 1, good: 2, bad: -3 };

  let S = load();
  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
    if (!s || !s.classes) s = { v: 1, classes: [], cur: null, pin: '', days: {}, opts: { skipAbsent: true, sound: true } };
    /* الشعب والأسماء المضمّنة في الموقع (js/data/students.js) */
    (window.STUDENTS || []).forEach(k => {
      let c = s.classes.find(x => x.name === k.name);
      if (!c) { const blank = s.classes.find(x => !x.students.length && !(window.STUDENTS || []).some(z => z.name === x.name)); if (blank) { c = blank; c.name = k.name; } else { c = { id: uid(), name: k.name, students: [] }; s.classes.push(c); } }
      if (!c.students.length) c.students = k.students.map((n, i) => ({ id: uid(), name: n, av: AV[i % AV.length] }));
    });
    if (!s.classes.length) s.classes.push({ id: uid(), name: 'شعبة جديدة', students: [] });
    if (!s.classes.some(c => c.id === s.cur)) s.cur = s.classes[0].id;
    return s;
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  const cls = () => S.classes.find(c => c.id === S.cur) || S.classes[0];
  function day(date = dkey(), cid = S.cur) {
    S.days[date] = S.days[date] || {};
    const d = S.days[date][cid] = S.days[date][cid] || {};
    d.att = d.att || {}; d.picked = d.picked || []; d.ans = d.ans || {}; d.pts = d.pts || {}; d.notes = d.notes || [];
    return d;
  }
  const stu = id => cls().students.find(s => s.id === id);
  const short = n => n.split(' ').slice(0, 2).join(' ');

  /* ---------- sound ---------- */
  let AC;
  function beep(f = 600, d = 0.05, type = 'triangle', v = 0.08) {
    if (!S.opts.sound) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) { }
  }
  const fanfare = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .25, 'square', .06), i * 130));
  function confetti() {
    const c = document.createElement('div'); c.className = 'bd-conf';
    for (let i = 0; i < 90; i++) { const p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = COLORS[i % COLORS.length]; p.style.animationDelay = Math.random() * .6 + 's'; p.style.animationDuration = 2 + Math.random() * 1.5 + 's'; c.appendChild(p); }
    document.body.appendChild(c); setTimeout(() => c.remove(), 4200);
  }

  /* ---------- styles ---------- */
  const css = `
#bd-fab{position:fixed;left:14px;bottom:96px;z-index:900;width:66px;height:66px;border-radius:22px;border:0;cursor:pointer;font-size:32px;background:linear-gradient(135deg,#1d2340,#7b3fa0);color:#fff;box-shadow:0 10px 25px -8px rgba(40,20,90,.7),inset 0 -4px 0 rgba(0,0,0,.25);transition:transform .2s}
#bd-fab:hover{transform:scale(1.08) rotate(-6deg)}#bd-fab span{position:absolute;top:-8px;right:-8px;background:#ffd23f;color:#3b2000;font:800 12px Tajawal,sans-serif;border-radius:99px;padding:2px 7px}
#bd{position:fixed;inset:0;z-index:1000;display:none;font-family:Tajawal,system-ui,sans-serif;direction:rtl;color:#1d2340;background:#0f1330;background-image:radial-gradient(circle at 15% 10%,#3a2b6b 0,transparent 45%),radial-gradient(circle at 90% 90%,#123a5c 0,transparent 45%)}
#bd.on{display:flex;flex-direction:column;animation:bdin .35s}@keyframes bdin{from{opacity:0;transform:scale(.97)}}
#bd *{box-sizing:border-box;min-width:0}
.bd-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 16px;color:#fff;border-bottom:1px solid rgba(255,255,255,.12)}
.bd-top h2{margin:0;font:400 26px Lalezar,Tajawal;display:flex;align-items:center;gap:8px}
.bd-top select,.bd-in{font:700 16px Tajawal;padding:8px 12px;border-radius:12px;border:2px solid #d9d4f2;background:#fff;color:#1d2340}
.bd-date{background:rgba(255,255,255,.12);padding:6px 12px;border-radius:12px;font-weight:700}
.bd-x{margin-inline-start:auto;width:44px;height:44px;border-radius:14px;border:0;background:#e5484d;color:#fff;font-size:22px;cursor:pointer}
.bd-tabs{display:flex;gap:8px;padding:10px 16px;overflow-x:auto}
.bd-tab{flex:none;border:0;cursor:pointer;padding:10px 16px;border-radius:14px;font:800 16px Tajawal;background:rgba(255,255,255,.1);color:#fff}
.bd-tab.on{background:#ffd23f;color:#3b2000;box-shadow:0 4px 0 #c99a00}
.bd-body{flex:1;overflow:auto;padding:12px 16px 30px}
.bd-card{background:#fff;border-radius:22px;padding:18px;box-shadow:0 12px 30px -14px rgba(0,0,0,.5)}
.bd-g{display:grid;gap:14px}.bd-g2{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)}@media(max-width:860px){.bd-g2{grid-template-columns:1fr}}
.bd-btn{display:inline-flex;align-items:center;gap:6px;border:0;cursor:pointer;padding:10px 16px;border-radius:14px;font:800 16px Tajawal;background:#7b3fa0;color:#fff;box-shadow:0 4px 0 rgba(0,0,0,.2)}
.bd-btn:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.2)}
.bd-btn.g{background:#21a663}.bd-btn.r{background:#e5484d}.bd-btn.y{background:#ffd23f;color:#3b2000}.bd-btn.w{background:#f1eefb;color:#1d2340}.bd-btn.b{background:#1f9ad6}.bd-btn.s{padding:6px 10px;font-size:14px;border-radius:10px}
.bd-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.bd-muted{color:#6b7096;font-size:15px}
.bd-wheelbox{position:relative;max-width:560px;margin:auto}
.bd-wheelbox canvas{width:100%;height:auto;display:block;filter:drop-shadow(0 18px 25px rgba(0,0,0,.45))}
.bd-ptr{position:absolute;top:50%;left:-6px;transform:translateY(-50%);width:0;height:0;border-top:22px solid transparent;border-bottom:22px solid transparent;border-left:44px solid #ffd23f;filter:drop-shadow(0 3px 3px rgba(0,0,0,.5));z-index:2}
.bd-hub{position:absolute;inset:0;margin:auto;width:22%;aspect-ratio:1;border-radius:50%;border:0;cursor:pointer;background:radial-gradient(#fff,#ffe9a8);box-shadow:0 0 0 8px #1d2340,0 0 0 14px #ffd23f,0 10px 20px rgba(0,0,0,.4);font:400 clamp(18px,3vw,30px) Lalezar;color:#7b3fa0}
.bd-hub:disabled{opacity:.8;cursor:wait}
.bd-chips{display:flex;flex-wrap:wrap;gap:6px}
.bd-chip{display:inline-flex;align-items:center;gap:4px;padding:5px 10px;border-radius:99px;background:#f1eefb;font-weight:700;font-size:14px}
.bd-chip button{border:0;background:none;cursor:pointer;font-size:14px}
.bd-modal{position:fixed;inset:0;z-index:1100;background:rgba(8,6,30,.7);display:grid;place-items:center;padding:16px;animation:bdin .25s}
.bd-win{background:#fff;border-radius:28px;padding:26px;max-width:560px;width:100%;text-align:center;position:relative;overflow:hidden}
.bd-win .av{font-size:90px;line-height:1;animation:bdpop .6s cubic-bezier(.3,1.8,.5,1)}@keyframes bdpop{from{transform:scale(0) rotate(-40deg)}}
.bd-win .nm{font:400 clamp(30px,6vw,46px) Lalezar;color:#7b3fa0;margin:8px 0}
.bd-list{display:grid;gap:8px}
.bd-st{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:16px;background:#f8f7fd;border:2px solid #ece9f8}
.bd-st .n{flex:1;font-weight:800}
.bd-st .ix{width:30px;height:30px;border-radius:50%;background:#1d2340;color:#fff;display:grid;place-items:center;font-size:13px;flex:none}
.bd-att button{border:2px solid #e2def3;background:#fff;border-radius:12px;padding:6px 10px;cursor:pointer;font:800 14px Tajawal}
.bd-att button.on{color:#fff}
.bd-sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.bd-sc{background:#fff;border-radius:18px;padding:12px;text-align:center;border:3px solid #ece9f8;cursor:pointer;transition:.15s;position:relative}
.bd-sc:hover{border-color:#7b3fa0;transform:translateY(-3px)}
.bd-sc .av{font-size:38px}.bd-sc .n{font-weight:800;font-size:15px;line-height:1.4}
.bd-sc .pt{position:absolute;top:8px;left:8px;background:#ffd23f;border-radius:99px;padding:0 8px;font-weight:800;font-size:13px}
.bd-sc.abs{opacity:.45}
.bd-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
.bd-kpi{border-radius:18px;padding:12px;color:#fff;text-align:center}.bd-kpi b{display:block;font:400 32px Lalezar}
.bd-pod{display:flex;justify-content:center;align-items:flex-end;gap:12px;margin:10px 0 18px}
.bd-pod>div{flex:1;max-width:200px;text-align:center}
.bd-pod .bar{border-radius:18px 18px 6px 6px;color:#fff;font:400 36px Lalezar;display:grid;place-items:center}
.bd-pod .who{font-weight:800;margin:6px 0;line-height:1.3}
.bd-crown{font-size:60px;animation:bdfl 2.4s ease-in-out infinite}@keyframes bdfl{50%{transform:translateY(-10px) rotate(-8deg)}}
.bd-t{width:100%;border-collapse:collapse;font-size:15px}.bd-t th,.bd-t td{padding:8px;border-bottom:1px solid #ece9f8;text-align:center}.bd-t th{background:#f4f1ff;position:sticky;top:0}
.bd-t td:nth-child(2){text-align:right;font-weight:700}
.bd-ev{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border-radius:14px;margin:6px 0;background:#f8f7fd}
.bd-ev.good{background:#ecfbf2}.bd-ev.bad{background:#fff0f0}
textarea.bd-in{width:100%;min-height:220px;line-height:1.8}
.bd-conf{position:fixed;inset:0;pointer-events:none;z-index:1200;overflow:hidden}
.bd-conf i{position:absolute;top:-20px;width:10px;height:16px;border-radius:3px;animation:bdcf 2.6s ease-in forwards}@keyframes bdcf{to{transform:translateY(110vh) rotate(720deg)}}
.bd-cert{border:12px double #c9a24a;border-radius:20px;padding:30px;background:linear-gradient(#fffdf3,#fff4d6);text-align:center}
@media print{body>*:not(#bd-print){display:none!important}#bd-print{display:block!important}}
#bd-print{display:none}
.bd-picks{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px;max-width:980px;margin:auto}
.bd-pick{border:0;cursor:pointer;border-radius:28px;padding:26px 16px;color:#fff;font-family:Tajawal;display:flex;flex-direction:column;align-items:center;gap:6px;background:linear-gradient(160deg,var(--c),#1d2340);box-shadow:0 14px 30px -12px rgba(0,0,0,.6),inset 0 -6px 0 rgba(0,0,0,.25);transition:transform .2s;animation:bdpop .5s cubic-bezier(.3,1.6,.5,1) backwards}
.bd-pick:nth-child(2){animation-delay:.08s}.bd-pick:nth-child(3){animation-delay:.16s}
.bd-pick:hover{transform:translateY(-6px) scale(1.03)}
.bd-pick .ic{font-size:64px;animation:bdfl 2.6s ease-in-out infinite}.bd-pick b{font:400 36px Lalezar}.bd-pick span{font-weight:800;font-size:17px}.bd-pick .sm{font-size:14px;opacity:.9}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  if (!document.querySelector('link[href*="Lalezar"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Lalezar&family=Tajawal:wght@500;700;800&display=swap'; document.head.appendChild(l); }

  /* ---------- shell ---------- */
  const fab = document.createElement('button'); fab.id = 'bd-fab'; fab.title = 'السبورة التفاعلية (المعلم)'; fab.innerHTML = '🧑‍🏫';
  const root = document.createElement('div'); root.id = 'bd';
  document.body.append(fab, root);
  let tab = 'wheel', unlocked = false, picking = true;
  fab.onclick = open;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('on') && !$('.bd-modal')) close(); });
  function open() {
    if (S.pin && !unlocked) { const p = prompt('أدخل الرّقمَ السّرّيَّ للسّبورة:'); if (p !== S.pin) { if (p !== null) alert('الرّقمُ غيرُ صحيحٍ'); return; } unlocked = true; }
    root.classList.add('on'); document.body.style.overflow = 'hidden'; picking = S.classes.length > 1; render();
  }
  /* شاشة اختيار الشعبة */
  function vPick() {
    const t = dkey();
    root.innerHTML = `
      <div class="bd-top"><h2>🧑‍🏫 السّبورةُ التّفاعليّةُ</h2><span class="bd-date">📆 ${new Date().toLocaleDateString('ar-OM', { weekday: 'long', day: 'numeric', month: 'long' })}</span><button class="bd-x" title="إغلاق">✕</button></div>
      <div class="bd-body"><h2 style="text-align:center;color:#fff;font:400 clamp(28px,5vw,44px) Lalezar;margin:20px 0 6px">اخترِ الشّعبةَ 👇</h2>
      <p style="text-align:center;color:#cfd3ff;margin:0 0 22px">لكلِّ شعبةٍ سبورتُها الخاصّةُ: أسماؤها، عجلتُها، حضورُها ونقاطُها.</p>
      <div class="bd-picks">${S.classes.map((c, i) => {
        const d = (S.days[t] || {})[c.id] || {}; const att = d.att || {}; const pr = Object.values(att).filter(v => v === 'p' || v === 'l').length;
        return `<button class="bd-pick" data-c="${c.id}" style="--c:${COLORS[i % COLORS.length]}"><span class="ic">${['🦁', '🦅', '🐬', '🦉', '🐯', '🦊'][i % 6]}</span><b>${esc(c.name)}</b><span>👥 ${AR(c.students.length)} طالبًا</span>${Object.keys(att).length ? `<span class="sm">✅ حاضر اليوم: ${AR(pr)}</span>` : ''}${(d.picked || []).length ? `<span class="sm">🎯 اختيروا اليوم: ${AR(d.picked.length)}</span>` : ''}</button>`;
      }).join('')}</div></div>`;
    $('.bd-x', root).onclick = close;
    root.querySelectorAll('.bd-pick').forEach(b => b.onclick = () => { S.cur = b.dataset.c; save(); picking = false; beep(700, .08); render(); });
  }
  function close() { root.classList.remove('on'); document.body.style.overflow = ''; }
  window.openBoard = open;

  const TABS = [['wheel', '🎡 العجلة'], ['att', '✅ الحضور والغياب'], ['pts', '⭐ النقاط والملاحظات'], ['log', '📅 السجلّ اليوميّ'], ['star', '🏆 نجم الشّهر'], ['groups', '🎲 المجموعات'], ['classes', '👥 الشّعب والطّلاب']];
  function render() {
    if (picking) return vPick();
    const c = cls();
    const today = new Date().toLocaleDateString('ar-OM', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    root.innerHTML = `
      <div class="bd-top"><h2>🧑‍🏫 السّبورةُ التّفاعليّةُ</h2>
        <button class="bd-btn w s" id="bd-back" title="اختيار شعبة أخرى">🏫 الشّعب</button>
        <select id="bd-cls">${S.classes.map(x => `<option value="${x.id}" ${x.id === S.cur ? 'selected' : ''}>${esc(x.name)} (${AR(x.students.length)})</option>`).join('')}</select>
        <span class="bd-date">📆 ${today}</span>
        <button class="bd-x" title="إغلاق">✕</button></div>
      <div class="bd-tabs">${TABS.map(([k, t]) => `<button class="bd-tab ${k === tab ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div>
      <div class="bd-body" id="bd-body"></div>`;
    $('.bd-x', root).onclick = close;
    $('#bd-back', root).onclick = () => { picking = true; render(); };
    $('#bd-cls', root).onchange = e => { S.cur = e.target.value; save(); render(); };
    root.querySelectorAll('.bd-tab').forEach(b => b.onclick = () => { tab = b.dataset.t; render(); });
    const body = $('#bd-body', root);
    if (!c.students.length && tab !== 'classes') { body.innerHTML = emptyMsg(); bindEmpty(body); return; }
    ({ wheel: vWheel, att: vAtt, pts: vPts, log: vLog, star: vStar, groups: vGroups, classes: vClasses })[tab](body);
  }
  function emptyMsg() {
    return `<div class="bd-card" style="max-width:640px;margin:30px auto;text-align:center"><div style="font-size:80px">👥</div><h2 style="font:400 30px Lalezar">لا توجدُ أسماءُ طلابٍ في هذه الشّعبةِ بعدُ</h2>
    <p class="bd-muted">الصقِ الأسماءَ من تبويبِ «الشّعب والطّلاب».</p>
    <div class="bd-row" style="justify-content:center"><button class="bd-btn y" id="bd-imp0">📂 استيرادُ ملفِّ الطّلابِ</button><button class="bd-btn w" id="bd-go">👥 إدخالُ الأسماءِ يدويًّا</button></div></div>`;
  }
  function bindEmpty(b) { $('#bd-go', b).onclick = () => { tab = 'classes'; render(); }; $('#bd-imp0', b).onclick = importFile; }

  /* ---------- wheel ---------- */
  let rot = 0, spinning = false;
  function eligible() {
    const d = day(), c = cls();
    return c.students.filter(s => !d.picked.includes(s.id) && !(S.opts.skipAbsent && (d.att[s.id] === 'a' || d.att[s.id] === 'e')));
  }
  function vWheel(b) {
    const d = day(), el = eligible(), c = cls();
    b.innerHTML = `<div class="bd-g bd-g2">
      <div class="bd-card" style="background:linear-gradient(160deg,#1d2340,#3a2b6b);color:#fff">
        <div class="bd-row"><b style="font:400 22px Lalezar">🎡 عجلةُ الأبطالِ</b><span class="bd-muted" style="color:#cfd3ff">متبقٍّ اليومَ: ${AR(el.length)} من ${AR(c.students.length)}</span></div>
        <div class="bd-wheelbox" style="margin-top:10px"><div class="bd-ptr"></div><canvas id="bd-wh" width="900" height="900"></canvas><button class="bd-hub" id="bd-spin">${el.length ? 'لِفّ!' : '✔'}</button></div>
        <div class="bd-row" style="justify-content:center;margin-top:12px">
          <button class="bd-btn y" id="bd-spin2">🎯 اخترْ طالبًا</button>
          <label class="bd-row" style="gap:4px"><input type="checkbox" id="bd-skip" ${S.opts.skipAbsent ? 'checked' : ''}> استبعادُ الغائبينَ</label>
          <label class="bd-row" style="gap:4px"><input type="checkbox" id="bd-snd" ${S.opts.sound ? 'checked' : ''}> الصّوتُ</label>
        </div></div>
      <div class="bd-g">
        <div class="bd-card"><b>🗓️ اختيروا اليومَ (${AR(d.picked.length)})</b><p class="bd-muted" style="margin:4px 0 8px">مَن يظهرُ اسمُهُ يُحذَفُ من العجلةِ حتّى نهايةِ اليومِ، ويعودُ تلقائيًّا غدًا.</p>
          <div class="bd-chips">${d.picked.map(id => { const s = stu(id); if (!s) return ''; const a = d.ans[id] || {}; return `<span class="bd-chip">${a.c ? '✅' : a.w ? '❌' : '🎯'} ${esc(short(s.name))} <button data-back="${id}" title="إرجاعُهُ إلى العجلةِ">↩️</button></span>`; }).join('') || '<span class="bd-muted">لم يُخترْ أحدٌ بعدُ</span>'}</div>
          <div class="bd-row" style="margin-top:10px"><button class="bd-btn w s" id="bd-reset">🔄 إعادةُ الجميعِ إلى العجلةِ</button></div></div>
        <div class="bd-card"><b>📊 إجاباتُ اليومِ</b>${todayStats()}</div>
      </div></div>`;
    drawWheel(el);
    $('#bd-spin', b).onclick = $('#bd-spin2', b).onclick = () => spin(el);
    $('#bd-skip', b).onchange = e => { S.opts.skipAbsent = e.target.checked; save(); render(); };
    $('#bd-snd', b).onchange = e => { S.opts.sound = e.target.checked; save(); };
    $('#bd-reset', b).onclick = () => { if (confirm('إعادةُ كلِّ الطّلابِ إلى العجلةِ اليومَ؟')) { day().picked = []; save(); render(); } };
    b.querySelectorAll('[data-back]').forEach(x => x.onclick = () => { const d = day(); d.picked = d.picked.filter(i => i !== x.dataset.back); save(); render(); });
  }
  function todayStats() {
    const d = day(); let c = 0, w = 0; Object.values(d.ans).forEach(a => { c += a.c || 0; w += a.w || 0; });
    return `<div class="bd-kpis" style="margin-top:8px"><div class="bd-kpi" style="background:#21a663"><b>${AR(c)}</b>صحيحة</div><div class="bd-kpi" style="background:#e5484d"><b>${AR(w)}</b>لم يُجب</div><div class="bd-kpi" style="background:#1f9ad6"><b>${AR(d.picked.length)}</b>شاركوا</div></div>`;
  }
  function drawWheel(list) {
    const cv = $('#bd-wh'); if (!cv) return; const x = cv.getContext('2d'), R = 440, C = 450;
    x.clearRect(0, 0, 900, 900);
    x.save(); x.translate(C, C); x.rotate(rot);
    const n = Math.max(list.length, 1), a = 2 * Math.PI / n;
    for (let i = 0; i < n; i++) {
      x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, i * a, (i + 1) * a); x.closePath();
      x.fillStyle = list.length ? COLORS[i % COLORS.length] : '#3a3f63'; x.fill();
      x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 3; x.stroke();
      if (list.length) {
        const ang = i * a + a / 2, abs = ((ang + rot) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), flip = abs > Math.PI / 2 && abs < 3 * Math.PI / 2;
        x.save(); x.rotate(flip ? ang + Math.PI : ang); x.textAlign = flip ? 'left' : 'right'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
        const fs = Math.max(16, Math.min(40, 600 / n)); x.font = `800 ${fs}px Tajawal, sans-serif`;
        x.fillText(short(list[i].name), flip ? -(R - 24) : R - 24, 0); x.restore();
      }
    }
    x.beginPath(); x.arc(0, 0, R, 0, 2 * Math.PI); x.lineWidth = 16; x.strokeStyle = '#ffd23f'; x.stroke();
    for (let i = 0; i < 24; i++) { x.save(); x.rotate(i * Math.PI / 12); x.beginPath(); x.arc(R, 0, 6, 0, 7); x.fillStyle = '#fff'; x.fill(); x.restore(); }
    x.restore();
    if (!list.length) { x.fillStyle = '#fff'; x.font = '800 34px Tajawal'; x.textAlign = 'center'; x.fillText('شاركَ الجميعُ اليومَ 🎉', C, C + 150); }
  }
  function spin(list) {
    if (spinning || !list.length) { if (!list.length) alert('شاركَ جميعُ الطّلابِ اليومَ! اضغطْ «إعادةُ الجميعِ» إن أردتَ جولةً جديدةً.'); return; }
    spinning = true; $('#bd-spin').disabled = true;
    const n = list.length, a = 2 * Math.PI / n, win = Math.floor(Math.random() * n);
    // pointer at angle PI (left). want segment center at PI
    const target = Math.PI - (win * a + a / 2);
    const start = rot, base = start - (start % (2 * Math.PI));
    let end = base + target + 2 * Math.PI * (6 + Math.floor(Math.random() * 3)); if (end < start) end += 2 * Math.PI;
    const dur = 5200 + Math.random() * 1200, t0 = performance.now(); let lastSeg = -1;
    (function fr(t) {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      rot = start + (end - start) * e; drawWheel(list);
      const seg = Math.floor(((Math.PI - rot) % (2 * Math.PI) + 4 * Math.PI) % (2 * Math.PI) / a);
      if (seg !== lastSeg) { lastSeg = seg; beep(900 + Math.random() * 200, .03, 'square', .04); }
      if (p < 1) requestAnimationFrame(fr); else { spinning = false; announce(list[win]); }
    })(t0);
  }
  function announce(s) {
    const d = day(); if (!d.picked.includes(s.id)) d.picked.push(s.id); save();
    fanfare(); confetti();
    const m = document.createElement('div'); m.className = 'bd-modal';
    m.innerHTML = `<div class="bd-win"><div class="av">${s.av || AV[0]}</div><div class="bd-muted">البطلُ المختارُ هو…</div><div class="nm">${esc(s.name)}</div>
      <p class="bd-muted">سجّلْ نتيجةَ الإجابةِ:</p>
      <div class="bd-row" style="justify-content:center"><button class="bd-btn g" data-r="c">✅ إجابةٌ صحيحةٌ (+${AR(W.correct)})</button><button class="bd-btn r" data-r="w">❌ لم يُجبْ</button><button class="bd-btn y" data-r="s">⭐ إجابةٌ مميّزةٌ (+${AR(W.correct + 2)})</button></div>
      <div class="bd-row" style="justify-content:center;margin-top:10px"><button class="bd-btn w s" data-r="back">↩️ إرجاعُهُ للعجلةِ (غائب/خطأ في الاختيار)</button><button class="bd-btn w s" data-r="x">إغلاق</button></div></div>`;
    document.body.appendChild(m);
    m.onclick = e => {
      const r = e.target.closest('[data-r]')?.dataset.r; if (!r) return;
      const d = day(); d.ans[s.id] = d.ans[s.id] || { c: 0, w: 0 };
      if (r === 'c') d.ans[s.id].c++;
      if (r === 's') { d.ans[s.id].c++; d.pts[s.id] = (d.pts[s.id] || 0) + 2; }
      if (r === 'w') d.ans[s.id].w++;
      if (r === 'back') d.picked = d.picked.filter(i => i !== s.id);
      if (r === 'c' || r === 's') fanfare();
      save(); m.remove(); render();
    };
  }

  /* ---------- attendance ---------- */
  function vAtt(b) {
    const d = day(), c = cls(); const cnt = { p: 0, a: 0, l: 0, e: 0, n: 0 };
    c.students.forEach(s => cnt[d.att[s.id] || 'n']++);
    b.innerHTML = `<div class="bd-card">
      <div class="bd-kpis">${Object.entries(ATT).map(([k, [t, col, ic]]) => `<div class="bd-kpi" style="background:${col}"><b>${AR(cnt[k])}</b>${ic} ${t}</div>`).join('')}<div class="bd-kpi" style="background:#6b7096"><b>${AR(cnt.n)}</b>لم يُسجَّلْ</div></div>
      <div class="bd-row" style="margin:12px 0"><button class="bd-btn g" id="bd-allp">✅ الجميعُ حاضرٌ</button><button class="bd-btn w" id="bd-clr">مسحُ تسجيلِ اليومِ</button><span class="bd-muted">اضغطْ على الحالةِ لكلِّ طالبٍ — يُحفظُ تلقائيًّا ليومِ ${AR(dkey())}</span></div>
      <div class="bd-list">${c.students.map((s, i) => `<div class="bd-st"><span class="ix">${AR(i + 1)}</span><span style="font-size:24px">${s.av || ''}</span><span class="n">${esc(s.name)}</span>
        <span class="bd-att bd-row">${Object.entries(ATT).map(([k, [t, col, ic]]) => `<button data-s="${s.id}" data-k="${k}" class="${d.att[s.id] === k ? 'on' : ''}" style="${d.att[s.id] === k ? `background:${col};border-color:${col}` : ''}">${ic} ${t}</button>`).join('')}</span></div>`).join('')}</div></div>`;
    b.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { const d = day(); d.att[x.dataset.s] = d.att[x.dataset.s] === x.dataset.k ? undefined : x.dataset.k; save(); beep(700); vAtt(b); });
    $('#bd-allp', b).onclick = () => { const d = day(); c.students.forEach(s => { if (!d.att[s.id]) d.att[s.id] = 'p'; }); save(); vAtt(b); };
    $('#bd-clr', b).onclick = () => { if (confirm('مسحُ الحضورِ لهذا اليومِ؟')) { day().att = {}; save(); vAtt(b); } };
  }

  /* ---------- points & notes ---------- */
  function vPts(b) {
    const d = day(), c = cls();
    b.innerHTML = `<div class="bd-card"><div class="bd-row"><b style="font:400 22px Lalezar">⭐ النّقاطُ والملاحظاتُ اليوميّةُ</b><span class="bd-muted">اضغطْ على بطاقةِ الطّالبِ لإضافةِ نقطةٍ أو ملاحظةٍ (إيجابيّةٍ أو مشكلةٍ).</span></div>
      <div class="bd-sgrid" style="margin-top:12px">${c.students.map(s => { const p = dayScore(d, s.id); const nb = d.notes.filter(n => n.sid === s.id); return `<div class="bd-sc ${d.att[s.id] === 'a' ? 'abs' : ''}" data-s="${s.id}"><span class="pt">${p >= 0 ? '+' : ''}${AR(p)}</span><div class="av">${s.av || ''}</div><div class="n">${esc(s.name)}</div><div>${nb.map(n => n.ic).join('')}</div></div>`; }).join('')}</div></div>`;
    b.querySelectorAll('.bd-sc').forEach(x => x.onclick = () => noteModal(x.dataset.s, () => vPts(b)));
  }
  function dayScore(d, id) {
    let p = d.pts[id] || 0; d.notes.forEach(n => { if (n.sid === id) p += n.type === 'good' ? W.good : W.bad; }); const a = d.ans[id]; if (a) p += a.c * W.correct; return p;
  }
  function noteModal(id, after) {
    const s = stu(id), d = day();
    const m = document.createElement('div'); m.className = 'bd-modal';
    const list = () => d.notes.filter(n => n.sid === id).map(n => `<div class="bd-ev ${n.type}"><span>${n.ic}</span><span style="flex:1;text-align:right">${esc(n.text)} <small class="bd-muted">${n.t}</small></span><button class="bd-btn w s" data-del="${n.id}">🗑️</button></div>`).join('') || '<p class="bd-muted">لا ملاحظاتَ اليومَ</p>';
    m.innerHTML = `<div class="bd-win" style="max-width:640px;text-align:right"><div class="bd-row"><span style="font-size:46px">${s.av || ''}</span><b style="font:400 26px Lalezar;flex:1">${esc(s.name)}</b><button class="bd-btn w s" data-x>✕</button></div>
      <div class="bd-row" style="margin:8px 0"><b>نقاطٌ سريعةٌ:</b><button class="bd-btn g s" data-p="1">+١</button><button class="bd-btn g s" data-p="2">+٢</button><button class="bd-btn r s" data-p="-1">−١</button><span class="bd-muted">المجموع اليومَ: <b id="bd-ds">${AR(dayScore(d, id))}</b></span></div>
      <b>🌟 ملاحظاتٌ إيجابيّةٌ</b><div class="bd-row" style="margin:6px 0 10px">${NOTES.good.map(([ic, t]) => `<button class="bd-btn s" style="background:#21a663" data-n="good|${ic}|${t}">${ic} ${t}</button>`).join('')}</div>
      <b>⚠️ مشكلاتٌ وسلوكيّاتٌ</b><div class="bd-row" style="margin:6px 0 10px">${NOTES.bad.map(([ic, t]) => `<button class="bd-btn s r" data-n="bad|${ic}|${t}">${ic} ${t}</button>`).join('')}</div>
      <div class="bd-row"><input class="bd-in" id="bd-nt" placeholder="ملاحظةٌ خاصّةٌ أو تفاصيلُ المشكلةِ…" style="flex:1"><button class="bd-btn g s" data-c="good">+ إيجابيّة</button><button class="bd-btn r s" data-c="bad">+ مشكلة</button></div>
      <h4 style="margin:14px 0 4px">سجلُّ اليومِ</h4><div id="bd-nl">${list()}</div></div>`;
    document.body.appendChild(m);
    const refresh = () => { save(); $('#bd-nl', m).innerHTML = list(); $('#bd-ds', m).textContent = AR(dayScore(d, id)); };
    const add = (type, ic, text) => { d.notes.push({ id: uid(), sid: id, type, ic, text, t: new Date().toLocaleTimeString('ar-OM', { hour: '2-digit', minute: '2-digit' }) }); beep(type === 'good' ? 880 : 300, .15); refresh(); };
    m.onclick = e => {
      const t = e.target.closest('button'); if (!t) { if (e.target === m) { m.remove(); after(); } return; }
      if (t.hasAttribute('data-x')) { m.remove(); after(); }
      else if (t.dataset.p) { d.pts[id] = (d.pts[id] || 0) + +t.dataset.p; beep(+t.dataset.p > 0 ? 880 : 300); refresh(); }
      else if (t.dataset.n) { const [ty, ic, tx] = t.dataset.n.split('|'); add(ty, ic, tx); }
      else if (t.dataset.c) { const v = $('#bd-nt', m).value.trim(); if (!v) return; add(t.dataset.c, t.dataset.c === 'good' ? '✍️' : '❗', v); $('#bd-nt', m).value = ''; }
      else if (t.dataset.del) { d.notes = d.notes.filter(n => n.id !== t.dataset.del); refresh(); }
    };
  }

  /* ---------- daily log ---------- */
  let logDate = dkey();
  function vLog(b) {
    const d = (S.days[logDate] || {})[S.cur] || { att: {}, picked: [], ans: {}, pts: {}, notes: [] };
    const c = cls(); const nm = id => esc(stu(id)?.name || '—');
    const group = k => c.students.filter(s => d.att[s.id] === k).map(s => esc(short(s.name))).join('، ') || '—';
    const dates = Object.keys(S.days).filter(k => S.days[k][S.cur]).sort().reverse();
    b.innerHTML = `<div class="bd-g bd-g2"><div class="bd-card">
      <div class="bd-row"><b style="font:400 22px Lalezar">📅 سجلُّ يومِ</b><input type="date" class="bd-in" id="bd-ld" value="${logDate}"><button class="bd-btn w s" id="bd-pr">🖨️ طباعة</button><button class="bd-btn b s" id="bd-csv">⬇️ تصديرُ حضورِ الشّهرِ (Excel)</button></div>
      <div class="bd-kpis" style="margin:12px 0">${Object.entries(ATT).map(([k, [t, col, ic]]) => `<div class="bd-kpi" style="background:${col}"><b>${AR(c.students.filter(s => d.att[s.id] === k).length)}</b>${ic} ${t}</div>`).join('')}</div>
      <p><b>❌ الغائبون:</b> ${group('a')}</p><p><b>⏰ المتأخّرون:</b> ${group('l')}</p><p><b>📝 المستأذنون:</b> ${group('e')}</p>
      <p><b>🎡 شاركوا في العجلةِ:</b> ${d.picked.map(id => `${nm(id)}${d.ans[id]?.c ? ' ✅' : d.ans[id]?.w ? ' ❌' : ''}`).join('، ') || '—'}</p>
      <h3 style="font:400 20px Lalezar;margin:12px 0 4px">الملاحظاتُ والمشكلاتُ</h3>
      ${d.notes.map(n => `<div class="bd-ev ${n.type}"><span>${n.ic}</span><span style="flex:1"><b>${nm(n.sid)}</b> — ${esc(n.text)} <small class="bd-muted">${n.t}</small></span></div>`).join('') || '<p class="bd-muted">لا توجدُ ملاحظاتٌ في هذا اليومِ.</p>'}
      </div><div class="bd-card"><b>🗂️ الأيّامُ المسجّلةُ (${AR(dates.length)})</b><div class="bd-chips" style="margin-top:8px">${dates.map(k => `<button class="bd-chip" style="border:0;cursor:pointer;${k === logDate ? 'background:#ffd23f' : ''}" data-d="${k}">${AR(k)}</button>`).join('') || '<span class="bd-muted">لا يوجدُ</span>'}</div></div></div>`;
    $('#bd-ld', b).onchange = e => { logDate = e.target.value; vLog(b); };
    b.querySelectorAll('[data-d]').forEach(x => x.onclick = () => { logDate = x.dataset.d; vLog(b); });
    $('#bd-pr', b).onclick = () => printHTML(`<h2>سجلُّ ${esc(c.name)} — ${logDate}</h2>` + b.querySelector('.bd-card').innerHTML);
    $('#bd-csv', b).onclick = () => exportCSV(logDate.slice(0, 7));
  }
  function exportCSV(month) {
    const c = cls(); const ds = Object.keys(S.days).filter(k => k.startsWith(month) && S.days[k][S.cur]).sort();
    const rows = [['الطالب', ...ds, 'حضور', 'غياب', 'تأخر', 'مستأذن']];
    c.students.forEach(s => { const cnt = { p: 0, a: 0, l: 0, e: 0 }; const r = [s.name]; ds.forEach(k => { const v = S.days[k][S.cur].att[s.id]; r.push(v ? ATT[v][0] : ''); if (v) cnt[v]++; }); r.push(cnt.p, cnt.a, cnt.l, cnt.e); rows.push(r); });
    const csv = '\ufeff' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    download(`حضور-${c.name.replace(/[\/ ]/g, '-')}-${month}.csv`, csv, 'text/csv');
  }

  /* ---------- star of month ---------- */
  let starMonth = dkey().slice(0, 7);
  function monthStats(month) {
    const c = cls(); const res = {};
    c.students.forEach(s => res[s.id] = { s, present: 0, late: 0, absent: 0, correct: 0, tried: 0, point: 0, good: 0, bad: 0, score: 0 });
    Object.keys(S.days).filter(k => k.startsWith(month)).forEach(k => {
      const d = S.days[k][S.cur]; if (!d) return;
      Object.entries(d.att || {}).forEach(([id, v]) => { if (!res[id]) return; if (v === 'p') res[id].present++; if (v === 'l') res[id].late++; if (v === 'a') res[id].absent++; });
      (d.picked || []).forEach(id => res[id] && res[id].tried++);
      Object.entries(d.ans || {}).forEach(([id, a]) => res[id] && (res[id].correct += a.c || 0));
      Object.entries(d.pts || {}).forEach(([id, p]) => res[id] && (res[id].point += p));
      (d.notes || []).forEach(n => res[n.sid] && res[n.sid][n.type]++);
    });
    Object.values(res).forEach(r => r.score = r.present * W.present + r.late * W.late + r.absent * W.absent + r.correct * W.correct + r.tried * W.tried + r.point * W.point + r.good * W.good + r.bad * W.bad);
    return Object.values(res).sort((a, b) => b.score - a.score || b.correct - a.correct || a.bad - b.bad);
  }
  function vStar(b) {
    const list = monthStats(starMonth), top = list.slice(0, 3), has = list.some(r => r.score !== 0);
    const mName = new Date(starMonth + '-01').toLocaleDateString('ar-OM', { month: 'long', year: 'numeric' });
    const pod = (r, h, col, medal) => r ? `<div><div style="font-size:44px">${r.s.av || ''}</div><div class="who">${medal} ${esc(short(r.s.name))}</div><div class="bar" style="height:${h}px;background:${col}">${AR(Math.round(r.score))}</div></div>` : '<div></div>';
    b.innerHTML = `<div class="bd-card" style="background:linear-gradient(160deg,#fff,#fff7dc)">
      <div class="bd-row"><b style="font:400 26px Lalezar">🏆 نجمُ الشّهرِ — ${mName}</b><input type="month" class="bd-in" id="bd-m" value="${starMonth}">${has ? '<button class="bd-btn y" id="bd-cert">📜 شهادةُ نجمِ الشّهرِ</button>' : ''}</div>
      ${has ? `<div class="center" style="text-align:center"><div class="bd-crown">👑</div><div style="font:400 clamp(28px,5vw,44px) Lalezar;color:#7b3fa0">${esc(top[0].s.name)}</div><div class="bd-muted">اختيرَ تلقائيًّا حسبَ مؤشّراتِ الأداءِ طوالَ الشّهرِ</div></div>
      <div class="bd-pod">${pod(top[1], 120, '#9aa3b5', '🥈')}${pod(top[0], 170, '#f5a524', '🥇')}${pod(top[2], 90, '#c47a45', '🥉')}</div>` : '<p class="bd-muted" style="text-align:center;padding:20px">لا توجدُ بياناتٌ لهذا الشّهرِ بعدُ. سجّلِ الحضورَ واستخدمِ العجلةَ والنّقاطَ ليظهرَ نجمُ الشّهرِ.</p>'}
      <details style="margin:10px 0"><summary><b>📐 كيفَ تُحسَبُ النّقاطُ؟</b></summary><div class="bd-chips" style="margin-top:8px">
        <span class="bd-chip">✅ حضور +${AR(W.present)}</span><span class="bd-chip">⏰ تأخّر ${AR(W.late)}</span><span class="bd-chip">❌ غياب ${AR(W.absent)}</span><span class="bd-chip">🎯 مشاركة في العجلة +${AR(W.tried)}</span><span class="bd-chip">💯 إجابة صحيحة +${AR(W.correct)}</span><span class="bd-chip">⭐ نقطة يدويّة +${AR(W.point)}</span><span class="bd-chip">🌟 ملاحظة إيجابيّة +${AR(W.good)}</span><span class="bd-chip">⚠️ مشكلة ${AR(W.bad)}</span></div></details>
      <div style="overflow:auto;max-height:420px"><table class="bd-t"><tr><th>#</th><th>الطّالب</th><th>✅</th><th>⏰</th><th>❌</th><th>🎯</th><th>💯</th><th>⭐</th><th>🌟</th><th>⚠️</th><th>المجموع</th></tr>
      ${list.map((r, i) => `<tr><td>${i < 3 && has ? ['🥇', '🥈', '🥉'][i] : AR(i + 1)}</td><td>${esc(r.s.name)}</td><td>${AR(r.present)}</td><td>${AR(r.late)}</td><td>${AR(r.absent)}</td><td>${AR(r.tried)}</td><td>${AR(r.correct)}</td><td>${AR(r.point)}</td><td>${AR(r.good)}</td><td>${AR(r.bad)}</td><td><b>${AR(Math.round(r.score * 10) / 10)}</b></td></tr>`).join('')}</table></div></div>`;
    $('#bd-m', b).onchange = e => { starMonth = e.target.value; vStar(b); };
    const cb = $('#bd-cert', b); if (cb) cb.onclick = () => printHTML(`<div class="bd-cert" style="font-family:Tajawal"><div style="font-size:70px">🏆</div><h1 style="font-family:Lalezar;font-size:46px;color:#7b3fa0;margin:0">شهادةُ نجمِ الشّهرِ</h1><p style="font-size:22px">يسرُّنا أن نمنحَ الطّالبَ المتميّزَ</p><h2 style="font-family:Lalezar;font-size:52px;color:#e2477c;margin:10px 0">${esc(top[0].s.name)}</h2><p style="font-size:22px">لقبَ <b>نجمِ الشّهرِ</b> في مادّةِ اللّغةِ العربيّةِ — ${esc(cls().name)}<br>لشهرِ ${mName}، تقديرًا لتميّزِهِ في المشاركةِ والانضباطِ والسّلوكِ.</p><p style="font-size:40px">⭐⭐⭐⭐⭐</p><p style="font-size:20px">معلّمُ اللّغةِ العربيّةِ: ............................</p></div>`);
    if (has) setTimeout(confetti, 300);
  }

  /* ---------- groups ---------- */
  function vGroups(b) {
    b.innerHTML = `<div class="bd-card"><div class="bd-row"><b style="font:400 22px Lalezar">🎲 تقسيمُ المجموعاتِ عشوائيًّا</b>
      <label>عددُ المجموعاتِ <input type="number" class="bd-in" id="bd-gn" min="2" max="12" value="${S.opts.groups || 5}" style="width:90px"></label>
      <label class="bd-row" style="gap:4px"><input type="checkbox" id="bd-gp" checked> الحاضرون فقط</label><button class="bd-btn y" id="bd-gg">🎲 قسِّمْ</button></div><div id="bd-gout" class="bd-sgrid" style="margin-top:12px"></div></div>`;
    $('#bd-gg', b).onclick = () => {
      const n = Math.max(2, +$('#bd-gn', b).value || 5); S.opts.groups = n; save();
      const d = day(); let arr = cls().students.filter(s => !$('#bd-gp', b).checked || !['a', 'e'].includes(d.att[s.id]));
      arr = arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
      const g = Array.from({ length: n }, () => []); arr.forEach((s, i) => g[i % n].push(s));
      const names = ['الصّقور', 'النّجوم', 'الأبطال', 'العباقرة', 'المبدعون', 'الفرسان', 'النّسور', 'الرّوّاد', 'المتألّقون', 'القادة', 'الأذكياء', 'المكتشفون'];
      $('#bd-gout', b).innerHTML = g.map((m, i) => `<div class="bd-sc" style="cursor:default;border-color:${COLORS[i % 10]};text-align:right"><b style="color:${COLORS[i % 10]};font:400 20px Lalezar">${AV[i % 20]} مجموعةُ ${names[i % 12]}</b>${m.map(s => `<div>• ${esc(short(s.name))}</div>`).join('')}</div>`).join('');
      fanfare();
    };
  }

  /* ---------- classes & students ---------- */
  function vClasses(b) {
    const c = cls();
    b.innerHTML = `<div class="bd-g bd-g2"><div class="bd-card">
      <div class="bd-row"><b style="font:400 22px Lalezar">👥 طلابُ الشّعبةِ</b><input class="bd-in" id="bd-cn" value="${esc(c.name)}" style="flex:1"><button class="bd-btn s" id="bd-ren">حفظُ الاسمِ</button></div>
      <p class="bd-muted">اكتبْ اسمَ كلِّ طالبٍ في سطرٍ مستقلٍّ (يمكنُكَ لصقُ الأسماءِ من Excel أو من نظامِ نور).</p>
      <textarea class="bd-in" id="bd-names">${esc(c.students.map(s => s.name).join('\n'))}</textarea>
      <div class="bd-row" style="margin-top:8px"><button class="bd-btn g" id="bd-sv">💾 حفظُ القائمةِ</button><button class="bd-btn w s" id="bd-sort">ترتيبٌ أبجديٌّ</button><span class="bd-muted">${AR(c.students.length)} طالبًا</span></div>
      </div><div class="bd-g">
      <div class="bd-card"><b>🏫 الشّعبُ</b><div class="bd-list" style="margin-top:8px">${S.classes.map(x => `<div class="bd-st"><span class="n">${esc(x.name)} <small class="bd-muted">(${AR(x.students.length)})</small></span><button class="bd-btn s ${x.id === S.cur ? 'y' : 'w'}" data-sel="${x.id}">${x.id === S.cur ? 'الحاليّة' : 'اختيار'}</button><button class="bd-btn r s" data-del="${x.id}">🗑️</button></div>`).join('')}</div>
        <div class="bd-row" style="margin-top:8px"><input class="bd-in" id="bd-new" placeholder="اسمُ شعبةٍ جديدةٍ مثل: الخامس / 4" style="flex:1"><button class="bd-btn g s" id="bd-add">+ إضافة</button></div></div>
      <div class="bd-card"><b>💾 الاستيرادُ والنّسخُ الاحتياطيُّ</b><p class="bd-muted">البياناتُ محفوظةٌ في هذا المتصفّحِ فقط. احفظْ نسخةً احتياطيّةً أسبوعيًّا.</p>
        <div class="bd-row"><button class="bd-btn y" id="bd-imp">📂 استيرادُ ملفِّ الطّلابِ / نسخةٍ احتياطيّةٍ</button><button class="bd-btn b" id="bd-exp">⬇️ تنزيلُ نسخةٍ احتياطيّةٍ</button></div></div>
      <div class="bd-card"><b>🔒 الرّقمُ السّرّيُّ</b><p class="bd-muted">${S.pin ? 'السّبورةُ محميّةٌ برقمٍ سرّيٍّ.' : 'اختياريٌّ: لمنعِ الطّلابِ من فتحِ السّبورةِ.'}</p><div class="bd-row"><input class="bd-in" id="bd-pin" type="password" inputmode="numeric" placeholder="رقمٌ سرّيٌّ جديدٌ" style="width:180px"><button class="bd-btn s" id="bd-spin-pin">حفظ</button>${S.pin ? '<button class="bd-btn r s" id="bd-nopin">إزالة</button>' : ''}</div></div>
      </div></div>`;
    $('#bd-ren', b).onclick = () => { c.name = $('#bd-cn', b).value.trim() || c.name; save(); render(); };
    $('#bd-sv', b).onclick = () => { setNames(c, $('#bd-names', b).value.split('\n')); save(); beep(880, .2); render(); };
    $('#bd-sort', b).onclick = () => { c.students.sort((x, y) => x.name.localeCompare(y.name, 'ar')); save(); render(); };
    b.querySelectorAll('[data-sel]').forEach(x => x.onclick = () => { S.cur = x.dataset.sel; save(); render(); });
    b.querySelectorAll('[data-del]').forEach(x => x.onclick = () => { if (S.classes.length < 2) return alert('يجبُ أن تبقى شعبةٌ واحدةٌ على الأقلِّ'); if (confirm('حذفُ الشّعبةِ وكلِّ أسمائِها؟')) { S.classes = S.classes.filter(k => k.id !== x.dataset.del); if (S.cur === x.dataset.del) S.cur = S.classes[0].id; save(); render(); } });
    $('#bd-add', b).onclick = () => { const n = $('#bd-new', b).value.trim(); if (!n) return; const k = { id: uid(), name: n, students: [] }; S.classes.push(k); S.cur = k.id; save(); render(); };
    $('#bd-imp', b).onclick = importFile;
    $('#bd-exp', b).onclick = () => download(`نسخة-السبورة-${dkey()}.json`, JSON.stringify(S), 'application/json');
    $('#bd-spin-pin', b).onclick = () => { const p = $('#bd-pin', b).value.trim(); if (!p) return; S.pin = p; unlocked = true; save(); render(); };
    const np = $('#bd-nopin', b); if (np) np.onclick = () => { S.pin = ''; save(); render(); };
  }
  function setNames(c, lines) {
    const old = new Map(c.students.map(s => [s.name, s]));
    c.students = lines.map(l => l.replace(/^\s*\d+[\s.\-)]*/, '').replace(/\s+/g, ' ').trim()).filter(Boolean)
      .map((n, i) => old.get(n) || { id: uid(), name: n, av: AV[(c.students.length + i) % AV.length] });
  }
  function importFile() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,.txt,.csv';
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return; const r = new FileReader();
      r.onload = () => {
        const txt = String(r.result);
        try {
          const j = JSON.parse(txt);
          if (j.classes && j.days) { if (confirm('استعادةُ النّسخةِ الاحتياطيّةِ؟ ستُستبدَلُ البياناتُ الحاليّةُ.')) { S = j; S.opts = S.opts || { skipAbsent: true, sound: true }; save(); render(); } return; }
          if (j.classes) {
            let added = 0;
            j.classes.forEach(k => {
              let c = S.classes.find(x => x.name === k.name);
              if (!c) { const blank = S.classes.find(x => !x.students.length); if (blank) { c = blank; c.name = k.name; } else { c = { id: uid(), name: k.name, students: [] }; S.classes.push(c); } }
              setNames(c, k.students.map(s => typeof s === 'string' ? s : s.name)); added += c.students.length;
            });
            S.cur = S.classes.find(x => x.name === j.classes[0].name).id; save(); confetti(); alert(`تمَّ استيرادُ ${added} طالبًا في ${j.classes.length} شعبٍ ✅`); render(); return;
          }
        } catch (e) { }
        setNames(cls(), txt.split(/\r?\n/).map(l => l.split(',')[0])); save(); render();
      };
      r.readAsText(f);
    };
    inp.click();
  }

  /* ---------- utils ---------- */
  function download(name, data, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  function printHTML(html) { let p = $('#bd-print'); if (!p) { p = document.createElement('div'); p.id = 'bd-print'; document.body.appendChild(p); } p.innerHTML = `<div style="direction:rtl;font-family:Tajawal;padding:20px">${html}</div>`; setTimeout(() => window.print(), 300); }
  // avatars for old data
  S.classes.forEach(c => c.students.forEach((s, i) => { if (!s.av) s.av = AV[i % AV.length]; }));
})();
