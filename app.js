// «أثر» — الإصدار ١٫٠٫٠
// خطوة واحدة واضحة كل يوم، بحجم وقتك.

const VERSION = '1.0.0';
const K = { state: 'athar.state.v1', run: 'athar.run.v1', pushed: 'athar.pushed.v1', prefs: 'athar.prefs.v1' };
const DAY = 86400000;
const $app = document.getElementById('app');

/* ---------------- أدوات ---------------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = (v) => String(v).replace(/[0-9]/g, (d) => AR[d]);
const toNum = (s) => {
  const t = String(s ?? '').trim()
    .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٫,]/g, '.');
  if (t === '') return NaN;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
};
const uid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
const dayStart = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
const dateKey = (t) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const weekStart = (t) => { const d = new Date(dayStart(t)); const off = (d.getDay() + 1) % 7; d.setDate(d.getDate() - off); return d.getTime(); };
const monthStart = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(1); return d.getTime(); };
const fmt = (opts) => { try { return new Intl.DateTimeFormat('ar-EG-u-nu-arab', opts); } catch (e) { return new Intl.DateTimeFormat('ar', opts); } };
const F_LONG = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
const F_SHORT = fmt({ day: 'numeric', month: 'long' });
const F_MONTH = fmt({ month: 'long', year: 'numeric' });
const fLong = (t) => F_LONG.format(t).replace('،', '');
const fShort = (t) => F_SHORT.format(t);

function plural(n, w) {
  if (n === 1) return w[0];
  if (n === 2) return w[1];
  if (n >= 3 && n <= 10) return ar(n) + ' ' + w[2];
  return ar(n) + ' ' + w[3];
}
const W_H = ['ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة'];
const W_M = ['دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة'];
const W_D = ['يوم واحد', 'يومان', 'أيام', 'يوماً'];
const W_S = ['جلسة واحدة', 'جلستان', 'جلسات', 'جلسة'];
function dur(sec) {
  const m = Math.round((sec || 0) / 60);
  const h = Math.floor(m / 60), r = m % 60;
  if (h === 0) return ar(r) + ' د';
  return ar(h) + ' س' + (r ? ' ' + ar(r) + ' د' : '');
}
function hoursWord(sec) {
  const h = Math.floor((sec || 0) / 3600);
  if (h < 1) return plural(Math.round((sec || 0) / 60), W_M);
  return plural(h, W_H);
}
function clock(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const two = (n) => String(n).padStart(2, '0');
  return ar(h ? h + ':' + two(m) + ':' + two(s) : two(m) + ':' + two(s));
}
function safeUrl(u) {
  u = String(u || '').trim();
  if (!u) return '';
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try { const x = new URL(u); return x.protocol === 'http:' || x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; }
}
function hostName(u) { try { return new URL(safeUrl(u)).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }

/* ---------------- أيقونات ---------------- */
const P = {
  book: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>',
  hourglass: '<path d="M7 3h10M7 21h10M8 3c0 4.5 8 5 8 9s-8 4.5-8 9M16 3c0 4.5-8 5-8 9s8 4.5 8 9"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  books: '<rect x="3.5" y="4" width="4.5" height="16" rx="1"/><rect x="8" y="4" width="4.5" height="16" rx="1"/><path d="M14 5.2 L18 4.2 L21 19 L17 20 Z"/>',
  chart: '<path d="M4 4v16h16"/><path d="M7.5 15l4-4.5 3 2.5 5-6"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chev: '<path d="M14 6l-6 6 6 6"/>',
  chevR: '<path d="M10 6l6 6-6 6"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  cart: '<path d="M3 4h2.5l2.2 11h10.6l2-7.5H7"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  archive: '<rect x="3.5" y="4" width="17" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
  star: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.5A3.8 3.8 0 0 1 17.5 18z"/>',
  save: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',
  back: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  pulse: '<path d="M4 12h3l2-5 4 10 2-5h5"/>',
  x: '<path d="M7 7l10 10M17 7L7 17"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'
};
const PF = {
  play: '<path d="M8.5 5.8c0-.8.9-1.3 1.6-.9l8.4 5.4c.6.4.6 1.3 0 1.7l-8.4 5.4c-.7.4-1.6-.1-1.6-.9z"/>',
  rewind: '<path d="M11 6.5v11l-7.5-5.5z"/><path d="M20 6.5v11l-7.5-5.5z"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/>',
  starf: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'
};
function ic(name, size = 22, sw = 2) {
  if (PF[name]) return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${PF[name]}</svg>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}
const gi = (color, name, size = 44, round = false) =>
  `<span class="gi ${color}${round ? ' round' : ''}" style="width:${size}px;height:${size}px${round ? '' : ';border-radius:' + Math.round(size * 0.32) + 'px'}" aria-hidden="true">${ic(name, Math.round(size * 0.48), 2)}</span>`;
const obj = (color, name, size, style, rot = -12) =>
  `<span class="obj ${color}" aria-hidden="true" style="width:${size}px;height:${size}px;border-radius:${Math.round(size * 0.3)}px;transform:rotate(${rot}deg);${style}">${ic(name, Math.round(size * 0.46), 2.2)}</span>`;
const curl = (style, w = 62, h = 46) =>
  `<svg class="curl" aria-hidden="true" width="${w}" height="${h}" viewBox="0 0 90 66" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="${style}"><path d="M6 8 C 28 2, 48 12, 44 28 C 41 40, 24 38, 30 28 C 36 18, 64 22, 72 46"/><path d="M64 42 L72 48 L79 40"/></svg>`;

/* ---------------- البيانات ---------------- */
function loadJSON(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } }
let S = loadJSON(K.state, null);
if (!S || S.v !== 1 || !S.sources || !S.sessions) S = { v: 1, sources: {}, sessions: {}, meta: {} };
if (!S.meta) S.meta = {};
let pushed = loadJSON(K.pushed, {});
let run = loadJSON(K.run, null);
let prefs = loadJSON(K.prefs, { mins: 25 });

function persist() { try { localStorage.setItem(K.state, JSON.stringify(S)); } catch (e) { toast('تعذّر الحفظ على هذا الجهاز'); } }
let pushedTimer = null;
function savePushed() { clearTimeout(pushedTimer); pushedTimer = setTimeout(() => localStorage.setItem(K.pushed, JSON.stringify(pushed)), 400); }
function saveRun() { if (run) localStorage.setItem(K.run, JSON.stringify(run)); else localStorage.removeItem(K.run); }
function savePrefs() { localStorage.setItem(K.prefs, JSON.stringify(prefs)); }

function put(col, o) {
  o.updatedAt = Math.max(Date.now(), (o.updatedAt || 0) + 1);
  S[col][o.id] = o;
  persist();
  if (sync && syncUser) sync.push([[col, o]]);
}
const live = (col) => Object.values(S[col]).filter((x) => x && !x.deleted);
const sources = () => live('sources');
const sessions = () => live('sessions');
function secFor(id) { return sessions().filter((s) => s.sourceId === id).reduce((a, s) => a + (s.seconds || 0), 0); }
function active() {
  const a = sources().filter((s) => s.status === 'active').sort((x, y) => (y.activatedAt || 0) - (x.activatedAt || 0));
  return a[0] || null;
}
function normalizeActive() {
  const a = sources().filter((s) => s.status === 'active').sort((x, y) => (y.activatedAt || 0) - (x.activatedAt || 0));
  a.slice(1).forEach((s) => { s.status = 'waiting'; put('sources', s); });
}
function lastSessionAt() { let m = 0; sessions().forEach((s) => { if (s.start > m) m = s.start; }); return m; }
function sumSec(from, to) { return sessions().filter((s) => s.start >= from && s.start < to).reduce((a, s) => a + (s.seconds || 0), 0); }
function daysWith(from, to, id) { return new Set(sessions().filter((s) => s.start >= from && s.start < to && (!id || s.sourceId === id)).map((s) => dateKey(s.start))).size; }
const totalSec = () => sessions().reduce((a, s) => a + (s.seconds || 0), 0);
const tracks = () => [...new Set(sources().map((s) => (s.track || '').trim()).filter(Boolean))];

const KIND = {
  course: { label: 'كورس منصة', color: 'purple', icon: 'book', dot: '#723F91' },
  playlist: { label: 'قائمة تشغيل يوتيوب', color: 'pink', icon: 'play', dot: '#E2598B' },
  video: { label: 'فيديو مفرد', color: 'pink', icon: 'play', dot: '#E2598B' }
};
const GOAL = { clients: 'عملاء', brand: 'براند' };

/* ---------------- الواجهة ---------------- */
const ui = { view: 'today', tab: 'waiting', month: monthStart(Date.now()), sheet: null, doneId: null, loginErr: '', busy: false };
let needsRender = false;

function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg; el.style.display = 'block';
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.style.display = 'none'; }, 2800);
}

function go(view, extra) {
  ui.view = view; ui.sheet = null; Object.assign(ui, extra || {});
  render(); window.scrollTo(0, 0);
}

function nav(cur) {
  const items = [['today', 'اليوم', 'sun'], ['sources', 'مصادري', 'books'], ['progress', 'تقدّمي', 'chart']];
  return `<nav class="tabbar" aria-label="التنقل الرئيسي">${items.map(([v, label, icon]) => v === cur
    ? `<button data-act="go" data-view="${v}" aria-current="page"><span class="dot">${ic(icon, 20)}</span>${label}</button>`
    : `<button data-act="go" data-view="${v}" aria-label="${label}">${ic(icon, 24, 1.9)}</button>`).join('')}</nav>`;
}
const brandTop = (h1 = true) => `<header class="top"><div class="brand">${h1 ? '<h1 class="logo">أثر</h1>' : '<span class="logo">أثر</span>'}<span class="date">${esc(fLong(Date.now()))}</span></div>
  <button class="icon-btn" data-act="go" data-view="settings" aria-label="الإعدادات">${ic('grid', 22, 1.9)}</button></header>`;
const pageTop = (title, sub, plusAct, plusLabel) => `<header class="top"><div class="page-title"><h1>${title}</h1><p>${sub}</p></div>${plusAct ? `<button class="plus-btn" data-act="${plusAct}" aria-label="${plusLabel}">${ic('plus', 24, 2.4)}</button>` : ''}</header>`;

function pbar(pct, dark) {
  const p = Math.max(0, Math.min(100, pct));
  return `<div class="pbar${dark ? ' dark' : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p)}"><div class="track"></div><div class="fill" style="width:${p}%"></div><div class="knob" style="right:${p}%"></div></div>`;
}
function progressOf(s) {
  const done = secFor(s.id);
  const total = (s.totalMin || 0) * 60;
  return { done, total, pct: total ? (done / total) * 100 : 0, left: Math.max(0, total - done) };
}
const goalChip = (s) => s.goal ? `<span class="chip ${s.goal === 'brand' ? 'brand' : 'client'}">${GOAL[s.goal]}</span>` : '';
function metaLine(s) {
  const parts = [];
  if (s.track) parts.push(esc(s.track));
  else if (s.kind === 'course') parts.push(esc(hostName(s.url) || 'منصة'));
  else parts.push('يوتيوب');
  if (s.totalMin) parts.push(dur(s.totalMin * 60));
  return parts.join(' · ');
}

/* ---------- اليوم ---------- */
function viewToday() {
  const a = active();
  const now = Date.now();
  const last = lastSessionAt();
  const gap = last ? Math.round((dayStart(now) - dayStart(last)) / DAY) : 0;
  if (a && last && gap >= 14 && !((S.meta.lbAt || 0) > last)) return viewLongBreak(a);
  if (a && last && gap >= 2) return viewReturn(a);

  let hero;
  if (a) {
    hero = `<section class="hero">
      ${obj('pink', 'play', 74, 'top:-26px;left:16px')}${curl('top:58px;left:92px')}
      <span class="label">الكورس النشط</span>
      <p class="title">${esc(a.name)}</p>
      <div class="chips">${a.track ? `<span class="chip glass">مسار: ${esc(a.track)}</span>` : ''}${a.goal ? `<span class="chip glass">الهدف: ${GOAL[a.goal]}</span>` : ''}</div>
      <div class="start-row">
        <div class="field-col"><label for="mins">كم دقيقة اليوم؟</label>
          <div class="glass-input"><input id="mins" inputmode="numeric" autocomplete="off" value="${ar(prefs.mins || 25)}" aria-describedby="mins-unit"><span id="mins-unit">دقيقة</span></div></div>
        <button class="btn pink grow" data-act="start">ابدئي الجلسة</button>
      </div>
    </section>`;
  } else {
    const waiting = sources().filter((s) => s.status === 'waiting').length;
    hero = `<section class="hero">
      ${obj('pink', 'book', 74, 'top:-26px;left:16px')}${curl('top:58px;left:92px')}
      <span class="label">${waiting ? 'لا يوجد كورس نشط' : 'أهلاً بك في «أثر»'}</span>
      <p class="title">${waiting ? 'اختاري كورسك التالي' : 'ابدئي بإضافة أول مصدر'}</p>
      <p class="text">${waiting ? 'كورس واحد نشط في كل مرة، والباقي ينتظر دوره.' : 'كورس، أو قائمة تشغيل، أو فيديو تحفظينه لأيام الوقت القليل.'}</p>
      <div class="row">${waiting ? '<button class="btn pink grow" data-act="go" data-view="sources">افتحي قائمة الانتظار</button>' : '<button class="btn pink grow" data-act="add">أضيفي مصدراً</button>'}</div>
    </section>`;
  }

  const ws = weekStart(now);
  const tiles = `<section class="tiles">
    <div class="card tile">${gi('pink', 'hourglass', 44)}<div><div class="num">${dur(sumSec(ws, addDays(ws, 7)))}</div><div class="cap">هذا الأسبوع</div></div></div>
    <div class="card tile">${gi('purple', 'clock', 44)}<div><div class="num">${hoursWord(totalSec())}</div><div class="cap">إجمالي التعلّم</div></div></div>
  </section>`;

  let weekly = '';
  const dow = (new Date(now).getDay() + 1) % 7;
  const prev = addDays(ws, -7);
  const prevSec = sumSec(prev, ws);
  if (dow <= 1 && S.meta.weekSeen !== ws && prevSec > 0) {
    weekly = `<section class="col">
      <div class="sec-head"><h2>ملخص أسبوعك الماضي</h2><button class="link" data-act="dismiss-week">إخفاء</button></div>
      <div class="card lrow">${gi('purple', 'book', 40)}<div class="main"><span class="t">وقت التعلّم</span><span class="m">${esc(fShort(prev))} – ${esc(fShort(addDays(ws, -1)))}</span></div><span class="v">${dur(prevSec)}</span></div>
      <div class="card lrow">${gi('lilac', 'calendar', 40)}<div class="main"><span class="t">أيام التعلّم</span><span class="m">من ٧ أيام</span></div><span class="v">${plural(daysWith(prev, ws), W_D)}</span></div>
    </section>`;
  }
  return `<main class="page">${brandTop()}${hero}${tiles}${weekly}</main>${nav('today')}`;
}

function courseCard(a, label) {
  const p = progressOf(a);
  return `<section class="card done-card">
    <div class="row" style="align-items:center;gap:12px">${gi(KIND[a.kind]?.color || 'purple', KIND[a.kind]?.icon || 'book', 48)}
      <div class="col" style="gap:2px"><span style="font-size:12px;color:var(--muted)">${label}</span><span style="font-size:17px;font-weight:800;line-height:1.4">${esc(a.name)}</span></div></div>
    ${p.total ? pbar(p.pct) + `<div class="pmeta"><b>${dur(p.done)} من ${dur(p.total)}</b><span style="color:var(--muted)">باقي ${dur(p.left)}</span></div>` : ''}
  </section>`;
}

function viewReturn(a) {
  return `<main class="page no-nav">${brandTop()}
    <div class="col" style="gap:4px;margin-top:6px"><h2 style="font-size:28px;font-weight:800">أهلاً بعودتك</h2><p style="font-size:14px;color:var(--muted);line-height:1.7">كل شيء محفوظ كما تركتِه. نكمل من هنا.</p></div>
    ${courseCard(a, 'أين توقفتِ')}
    <section class="card lrow">${gi('orange', 'rewind', 40)}<p style="font-size:13px;line-height:1.7;color:#4A3F52">قبل أن تبدئي، ارجعي في الدرس دقيقتين أو ثلاثاً لتتذكري أين كنتِ.</p></section>
    <section class="panel"><span class="bump" aria-hidden="true"></span>${obj('pink', 'back', 72, 'top:-30px;left:50%;margin-left:-36px', -10)}
      <div class="col center" style="gap:4px"><label for="mins" style="font-size:20px;font-weight:800">جلسة عودة قصيرة</label><span class="sub">المدة مقترحة، ويمكنك تغييرها.</span></div>
      <div class="glass-input" style="justify-content:center;height:56px"><input id="mins" inputmode="numeric" autocomplete="off" value="${ar(10)}" style="width:60px;font-size:24px"><span>دقيقة</span></div>
      <div class="row"><button class="btn glass grow" data-act="go" data-view="sources">كورس آخر</button><button class="btn pink grow2" data-act="start">ابدئي جلسة العودة</button></div>
    </section></main>`;
}

function viewLongBreak(a) {
  return `<main class="page no-nav">${brandTop(false)}
    <div class="col" style="gap:4px;margin-top:6px"><h1 style="font-size:28px;font-weight:800">أهلاً بعودتك</h1><p style="font-size:14px;color:var(--muted);line-height:1.7">كل ما أنجزتِه محفوظ. قبل أن نبدأ، نقرر معاً ما يناسبك الآن.</p></div>
    ${courseCard(a, 'الكورس النشط')}
    <section class="panel"><span class="bump" aria-hidden="true"></span>${obj('pink', 'pulse', 72, 'top:-30px;left:50%;margin-left:-36px', -10)}
      <div class="col center" style="gap:6px"><h2>نكمل هذا الكورس، أم تتركينه بوعي؟</h2><p class="sub">لا توجد إجابة خاطئة. إن تركتِه يُحفظ ما أنجزتِه في الأرشيف، ويمكنك إعادته متى أردتِ.</p></div>
      <button class="btn pink" data-act="lb-continue">نكمل من حيث توقفتُ</button>
      <button class="btn glass" data-act="lb-leave" data-id="${esc(a.id)}">أتركه بوعي وأختار غيره</button>
    </section></main>`;
}

/* ---------- الجلسة ---------- */
const RING_C = 2 * Math.PI * 110;
function elapsed(r, now = Date.now()) {
  if (!r) return 0;
  const end = r.state === 'ended' ? r.endedAt : now;
  const paused = r.pausedMs + (r.pausedAt ? end - r.pausedAt : 0);
  return Math.max(0, (end - r.startedAt - paused) / 1000);
}
function viewSession() {
  const s = S.sources[run.sourceId] || { name: 'جلسة تعلّم' };
  const url = safeUrl(s.url);
  const host = hostName(s.url);
  const where = s.kind === 'course' ? (host ? ' في ' + host : '') : ' في يوتيوب';
  return `<div class="session">
    <div class="col center" style="gap:6px"><div class="focus">${ic('moon', 18)}فعّلي وضع التركيز ليُسكت هاتفك</div></div>
    <h1>${esc(s.name)}</h1>
    <div class="ring-wrap">
      <svg class="ring" viewBox="0 0 260 260" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FCC0D4"/><stop offset="1" stop-color="#E2598B"/></linearGradient></defs>
        <circle cx="130" cy="130" r="110" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)" stroke-width="14"/>
        <circle id="arc" cx="130" cy="130" r="110" fill="none" stroke="url(#rg)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${RING_C.toFixed(1)}" stroke-dashoffset="0" transform="rotate(-90 130 130)"/></svg>
      <div class="col center" style="gap:4px"><span class="time" id="t-left" aria-live="off">--:--</span><span class="of">متبقية من ${plural(Math.round(run.planned / 60), W_M)}</span><span class="paused-tag" id="t-paused"></span></div>
      ${obj('pink', 'hourglass', 60, 'top:0;left:-4px')}
    </div>
    ${url ? `<a class="btn white" href="${esc(url)}" target="_blank" rel="noopener" style="padding:0 22px;font-size:15px">افتحي ${s.kind === 'video' ? 'الفيديو' : 'الكورس'}${esc(where)} ${ic('ext', 18)}</a>` : ''}
    <div class="controls">
      <button class="round-btn" id="pause-btn" data-act="pause" aria-label="${run.pausedAt ? 'استئناف' : 'إيقاف مؤقت'}">${ic(run.pausedAt ? 'play' : 'pause', 22)}</button>
      <button class="btn glass" data-act="end-early" style="height:56px;padding:0 28px">إنهاء الجلسة</button>
    </div>
  </div>`;
}
function tick() {
  if (ui.view !== 'session' || !run || run.state !== 'running') return;
  const el = elapsed(run);
  const left = run.planned - el;
  if (left <= 0) { finishRun('time'); return; }
  const t = document.getElementById('t-left');
  if (t) t.textContent = clock(left);
  const arc = document.getElementById('arc');
  if (arc) arc.setAttribute('stroke-dashoffset', (RING_C * Math.min(1, el / run.planned)).toFixed(1));
  const p = document.getElementById('t-paused');
  if (p) p.textContent = run.pausedAt ? 'متوقفة مؤقتاً' : '';
}
setInterval(tick, 500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

function startRun(sourceId, minutes) {
  run = { id: uid(), sourceId, planned: Math.round(minutes * 60), startedAt: Date.now(), pausedAt: null, pausedMs: 0, state: 'running' };
  saveRun();
  go('session');
}
function finishRun(reason) {
  if (!run) return;
  const now = Date.now();
  if (run.pausedAt) { run.pausedMs += now - run.pausedAt; run.pausedAt = null; }
  run.endedAt = now; run.state = 'ended'; run.reason = reason;
  const sec = Math.round(elapsed(run, now));
  const src = S.sources[run.sourceId];
  if (sec < 60) {
    const old = S.sessions[run.id];
    if (old && !old.deleted) { old.deleted = true; put('sessions', old); }
    run = null; saveRun();
    toast('الجلسة أقصر من دقيقة، فلم تُحسب');
    go('today');
    return;
  }
  put('sessions', { id: run.id, sourceId: run.sourceId, kind: src ? src.kind : 'course', seconds: sec, start: run.startedAt, day: dateKey(run.startedAt) });
  saveRun();
  go('end');
}
function viewEnd() {
  const src = S.sources[run.sourceId] || { name: 'جلسة تعلّم', kind: 'course' };
  const sec = Math.round(elapsed(run));
  const today = dayStart(Date.now());
  const p = src.id ? progressOf(src) : { done: 0, total: 0 };
  const askDone = src.id && src.kind !== 'video' && src.status === 'active' && p.total && p.done >= p.total;
  return `<main class="page no-nav" style="align-items:center;text-align:center;gap:12px;padding-top:calc(40px + env(safe-area-inset-top))">
    <span class="medal" aria-hidden="true" style="color:#fff">${ic('check', 44, 2.6)}</span>
    <h1 style="font-size:30px;font-weight:800;margin-top:6px">${run.reason === 'time' ? 'انتهى وقتك' : 'أنهيتِ الجلسة'}</h1>
    <p style="font-size:15px;line-height:1.7;color:var(--muted)">أُضيفت ${plural(Math.round(sec / 60), W_M)} إلى «${esc(src.name)}».</p>
    <div class="chips" style="justify-content:center;gap:8px"><span class="pill">اليوم <b>${dur(sumSec(today, addDays(today, 1)))}</b></span>${src.kind !== 'video' && src.id ? `<span class="pill">في الكورس <b>${dur(p.done)}</b></span>` : ''}</div>
    ${askDone ? `<section class="card done-card" style="align-self:stretch;text-align:right"><b style="font-size:16px">وصلتِ إلى نهاية مدة الكورس. هل أنهيتِه؟</b><div class="row"><button class="btn soft grow" data-act="not-done">ما زال فيه المزيد</button><button class="btn pink grow" data-act="mark-done" style="height:44px;font-size:14px">نعم، أنهيتُه</button></div></section>` : ''}
    <div class="col" style="align-self:stretch;margin-top:4px">
      <button class="btn outline" data-act="extend">أكملي ١٠ دقائق أخرى</button>
      <button class="btn purple" data-act="close-run">أنهي الجلسة</button>
    </div>
    <span style="font-size:12px;color:var(--muted)">الوقت الإضافي يُحسب في تقدّمك.</span>
  </main>`;
}

function viewDone() {
  const s = S.sources[ui.doneId];
  if (!s) { ui.view = 'today'; return viewToday(); }
  const sec = secFor(s.id);
  const days = daysWith(0, Infinity, s.id);
  const count = sessions().filter((x) => x.sourceId === s.id).length;
  return `<main class="page no-nav" style="align-items:center;text-align:center;gap:16px;padding-top:calc(40px + env(safe-area-inset-top))">
    <span class="medal gold" aria-hidden="true" style="color:#fff">${ic('starf', 52)}</span>
    <div class="col center" style="gap:6px"><span style="font-size:13px;color:var(--muted)">أنهيتِ كورساً كاملاً</span><h1 style="font-size:30px;font-weight:800;line-height:1.35">${esc(s.name)}</h1><p style="font-size:14px;color:var(--muted)">شارة جديدة أُضيفت إلى صفحة تقدّمك.</p></div>
    <div class="tiles" style="grid-template-columns:repeat(3,minmax(0,1fr));align-self:stretch;gap:8px">
      <div class="card" style="padding:12px 6px"><div style="font-size:17px;font-weight:800;color:var(--purple-d)">${dur(sec)}</div><div style="font-size:12px;color:var(--muted)">مدة التعلّم</div></div>
      <div class="card" style="padding:12px 6px"><div style="font-size:17px;font-weight:800;color:var(--purple-d)">${plural(days, W_D)}</div><div style="font-size:12px;color:var(--muted)">أيام التعلّم</div></div>
      <div class="card" style="padding:12px 6px"><div style="font-size:17px;font-weight:800;color:var(--orange-d)">${plural(count, W_S)}</div><div style="font-size:12px;color:var(--muted)">عدد الجلسات</div></div>
    </div>
    <div class="col" style="align-self:stretch;margin-top:auto">
      <button class="btn pink" data-act="go" data-view="sources">اختاري الكورس التالي</button>
      <button class="btn outline" data-act="go" data-view="today">العودة لليوم</button>
    </div>
  </main>`;
}

/* ---------- مصادري ---------- */
function srcIcon(s) {
  if (s.kind === 'course' && s.bought === false) return gi('lilac', 'cart', 44);
  return gi(KIND[s.kind]?.color || 'purple', KIND[s.kind]?.icon || 'book', 44);
}
function srcRow(s, extra = '') {
  return `<button class="card lrow" data-act="details" data-id="${esc(s.id)}">${srcIcon(s)}
    <span class="main"><span class="t">${esc(s.name)}</span><span class="m"><span>${metaLine(s)}</span>${goalChip(s)}${s.kind === 'course' && s.bought === false ? '<span class="chip unbought">لم يُشترَ بعد</span>' : ''}${extra}</span></span>
    <span class="chev">${ic('chev', 18, 2.2)}</span></button>`;
}
function viewSources() {
  const a = active();
  let activeCard = '';
  if (a) {
    const p = progressOf(a);
    activeCard = `<button class="hero" data-act="details" data-id="${esc(a.id)}" style="margin-top:0;border:none;text-align:right;padding:18px;gap:10px">
      ${curl('top:12px;left:16px', 56, 42)}
      <span class="chips" style="max-width:72%"><span class="label" style="font-size:12px">الكورس النشط</span>${a.track ? `<span class="chip glass">${esc(a.track)}</span>` : ''}</span>
      <span style="font-size:18px;font-weight:800;line-height:1.4">${esc(a.name)}</span>
      ${p.total ? pbar(p.pct, true) + `<span class="pmeta" style="width:100%"><span style="font-weight:700">${dur(p.done)} من ${dur(p.total)}</span><span style="color:#EADCF3">باقي ${dur(p.left)}</span></span>` : ''}
    </button>`;
  }
  const tabs = [['waiting', 'الانتظار'], ['tracks', 'المسارات'], ['videos', 'فيديوهات'], ['done', 'المكتملة']];
  const tabBar = `<div class="tabs" role="tablist" aria-label="أقسام المصادر">${tabs.map(([k, l]) => `<button role="tab" data-act="tab" data-tab="${k}" aria-selected="${ui.tab === k}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (ui.tab === 'waiting') {
    const list = sources().filter((s) => s.status === 'waiting').sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0));
    body = `<div class="note">${ic('lock', 16)}<span>${a ? 'الكورس التالي يُفعَّل عند إنهاء الكورس النشط أو تركه بوعي.' : 'لا يوجد كورس نشط الآن. اختاري واحداً من القائمة.'}</span></div>`
      + (list.length ? list.map((s) => srcRow(s)).join('') : `<div class="card empty"><p>قائمة الانتظار فارغة. أضيفي كورساً أو قائمة تشغيل لتنتظر دورها.</p><button class="btn soft" data-act="add">أضيفي مصدراً</button></div>`);
  } else if (ui.tab === 'tracks') {
    const ts = tracks();
    body = ts.length ? ts.map((t) => {
      const list = sources().filter((s) => (s.track || '').trim() === t && s.kind !== 'video').sort((x, y) => (x.createdAt || 0) - (y.createdAt || 0));
      const tot = list.reduce((m, s) => m + (s.totalMin || 0) * 60, 0);
      const done = list.reduce((m, s) => m + secFor(s.id), 0);
      const st = { active: 'نشط', waiting: 'في الانتظار', done: 'مكتمل', archived: 'متروك' };
      return `<section class="card done-card">
        <div class="row" style="align-items:center;gap:12px">${gi('purple', 'layers', 48)}<div class="col" style="gap:2px"><h2 style="font-size:18px;font-weight:800">${esc(t)}</h2><span style="font-size:12px;color:var(--muted)">${plural(list.length, ['كورس واحد', 'كورسان', 'كورسات', 'كورساً'])}${tot ? ' · ' + dur(tot) : ''}</span></div></div>
        ${tot ? pbar((done / tot) * 100) + `<span style="font-size:12px;color:var(--muted)">${dur(done)} من المسار كله</span>` : ''}
        <ol class="tlist">${list.map((s, i) => `<li class="${s.status === 'active' ? 'on' : s.status === 'done' ? 'done' : ''}"><span class="n">${ar(i + 1)}</span><button class="nm" data-act="details" data-id="${esc(s.id)}" style="border:none;background:none;text-align:right;padding:0;color:inherit">${esc(s.name)}</button><span class="st">${st[s.status] || ''}${s.totalMin ? ' · ' + dur(s.totalMin * 60) : ''}</span></li>`).join('')}</ol>
      </section>`;
    }).join('') : `<div class="card empty"><p>لا توجد مسارات بعد. عند إضافة كورس من باقة، اكتبي اسم الباقة في خانة «المسار».</p><button class="btn soft" data-act="add">أضيفي كورساً</button></div>`;
  } else if (ui.tab === 'videos') {
    const vids = sources().filter((s) => s.kind === 'video' && s.status !== 'archived').sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0));
    const thumbs = ['linear-gradient(140deg,#FCC0D4 0%,#E2598B 100%)', 'linear-gradient(140deg,#C59AE0 0%,#723F91 100%)', 'linear-gradient(140deg,#FFD9A8 0%,#E2598B 100%)', 'linear-gradient(140deg,#E3D3EF 0%,#9A5FC0 100%)'];
    body = `<div class="banner">${ic('hourglass', 20)}<span>مكتبتك لأيام الوقت القليل: فيديوهات مفردة تحفظينها من يوتيوب.</span></div>`
      + (vids.length ? `<div class="vgrid">${vids.map((v, i) => `<button class="card vcard" data-act="details" data-id="${esc(v.id)}"><span class="vthumb" style="background:${thumbs[i % 4]}"><span class="play">${ic('play', 20)}</span>${v.totalMin ? `<span class="len">${ar(v.totalMin)} د</span>` : ''}</span><span class="t">${esc(v.name)}</span><span class="m">${goalChip(v)}${sessions().some((x) => x.sourceId === v.id) ? '<span>شاهدتِه</span>' : ''}</span></button>`).join('')}</div>`
        : `<div class="card empty"><p>لا توجد فيديوهات محفوظة بعد.</p><button class="btn soft" data-act="add" data-kind="video">أضيفي فيديو</button></div>`);
  } else {
    const done = sources().filter((s) => s.status === 'done').sort((x, y) => (y.doneAt || 0) - (x.doneAt || 0));
    const arch = sources().filter((s) => s.status === 'archived').sort((x, y) => (y.archivedAt || 0) - (x.archivedAt || 0));
    body = `<h2 style="font-size:18px;font-weight:800;margin-top:4px">المكتملة</h2>`
      + (done.length ? done.map((s) => `<button class="card lrow" data-act="details" data-id="${esc(s.id)}">${gi('orange', 'star', 46, true)}<span class="main"><span class="t">${esc(s.name)}</span><span class="m">اكتمل في ${esc(fShort(s.doneAt))} · ${dur(secFor(s.id))}</span></span><span class="chev">${ic('chev', 18, 2.2)}</span></button>`).join('')
        : `<p class="note" style="padding:0">ستظهر هنا الكورسات التي تُنهينها.</p>`)
      + `<div class="col" style="gap:2px;margin-top:6px"><h2 style="font-size:18px;font-weight:800">تركته بوعي</h2><p style="font-size:13px;line-height:1.7;color:var(--muted)">كورسات قررتِ تركها لأنها لم تعد تخدم هدفك. يمكنك إعادتها متى أردتِ.</p></div>`
      + (arch.length ? arch.map((s) => `<div class="card done-card"><div class="row" style="align-items:center;gap:12px">${gi('lilac', 'archive', 44)}<div class="col" style="gap:3px;flex:1"><span style="font-size:15px;font-weight:800;line-height:1.4">${esc(s.name)}</span><span style="font-size:12px;color:var(--muted)">تركتِه في ${esc(fShort(s.archivedAt || s.updatedAt))}${secFor(s.id) ? ' · أنجزتِ منه ' + dur(secFor(s.id)) : ''}</span></div></div><button class="btn soft" data-act="restore" data-id="${esc(s.id)}">أعيديه للانتظار</button></div>`).join('')
        : `<p class="note" style="padding:0">لا شيء هنا الآن.</p>`);
  }
  return `<main class="page">${pageTop('مصادري', 'كل ما تتعلمين منه في مكان واحد', 'add', 'إضافة مصدر')}${activeCard}${tabBar}${body}</main>${nav('sources')}`;
}

/* ---------- الأوراق المنبثقة ---------- */
function viewSheet() {
  const sh = ui.sheet;
  let inner = '';
  if (sh.type === 'form') inner = formSheet(sh);
  else if (sh.type === 'details') inner = detailsSheet(S.sources[sh.id]);
  return `<div class="overlay" data-act="overlay"><div class="sheet" role="dialog" aria-modal="true" aria-label="${sh.type === 'form' ? 'مصدر' : 'تفاصيل'}">
    <button class="close" data-act="close-sheet" aria-label="إغلاق">${ic('x', 18, 2.4)}</button>${inner}</div></div>`;
}
const seg = (name, opts, val) => `<div class="seg" role="radiogroup">${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"${v === val ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
function formSheet(sh) {
  const s = sh.id ? S.sources[sh.id] : null;
  const kind = s ? s.kind : (sh.kind || 'course');
  const h = s && s.kind !== 'video' && s.totalMin ? Math.floor(s.totalMin / 60) : '';
  const m = s && s.totalMin ? (s.kind === 'video' ? s.totalMin : s.totalMin % 60) : '';
  return `<form id="src-form" data-kind="${kind}" class="col" style="gap:14px" novalidate>
    <h2>${s ? 'تعديل المصدر' : 'إضافة مصدر'}</h2>
    <label class="fld"><span>الرابط (اختياري)</span><input name="url" inputmode="url" dir="ltr" autocomplete="off" placeholder="https://" value="${esc(s ? s.url : '')}"></label>
    <label class="fld"><span>الاسم</span><input name="name" autocomplete="off" placeholder="مثل: تصميم الإنفوجرافيك" value="${esc(s ? s.name : '')}"></label>
    <div class="fld"><span>النوع</span>${seg('kind', [['course', 'كورس منصة'], ['playlist', 'قائمة تشغيل'], ['video', 'فيديو مفرد']], kind)}</div>
    <div class="fld"><span>المدة الكلية</span><div class="dur"><input class="only-long" name="hours" inputmode="numeric" autocomplete="off" value="${ar(h)}" aria-label="الساعات"><em class="only-long">ساعة</em><input name="minutes" inputmode="numeric" autocomplete="off" value="${ar(m)}" aria-label="الدقائق"><em>دقيقة</em></div></div>
    <div class="two"><div class="fld"><span>الهدف</span>${seg('goal', [['clients', 'عملاء'], ['brand', 'براند']], s ? s.goal : 'clients')}</div>
      <div class="fld only-course"><span>الشراء</span>${seg('bought', [['yes', 'اشتريته'], ['no', 'لم أشترِه']], s && s.bought === false ? 'no' : 'yes')}</div></div>
    <label class="fld only-long"><span>المسار أو الباقة (اختياري)</span><input name="track" list="tracks-list" autocomplete="off" placeholder="مثل: باقة تطوير المصمم" value="${esc(s ? s.track || '' : '')}"><datalist id="tracks-list">${tracks().map((t) => `<option value="${esc(t)}"></option>`).join('')}</datalist></label>
    <p class="err" id="form-err" role="alert"></p>
    <div class="row"><button type="button" class="btn glass grow" data-act="close-sheet">إلغاء</button><button type="submit" class="btn pink grow2">${s ? 'احفظي التعديل' : (kind === 'video' ? 'أضيفي إلى المكتبة' : 'أضيفي إلى الانتظار')}</button></div>
  </form>`;
}
function detailsSheet(s) {
  if (!s) return '<p class="sub">لم يعد هذا المصدر موجوداً.</p>';
  const p = progressOf(s);
  const url = safeUrl(s.url);
  const a = active();
  const linkBtn = url ? `<a class="btn glass" href="${esc(url)}" target="_blank" rel="noopener">فتح الرابط ${ic('ext', 18)}</a>` : '';
  let actions = '';
  if (s.status === 'active') {
    actions = `<button class="btn pink" data-act="go" data-view="today">ابدئي جلسة من صفحة اليوم</button>
      <div class="row"><button class="btn glass grow" data-act="complete" data-id="${esc(s.id)}">أنهيتُ هذا الكورس</button><button class="btn glass grow" data-act="archive" data-id="${esc(s.id)}">تركته بوعي</button></div>`;
  } else if (s.status === 'waiting') {
    actions = a ? `<p class="warn">${ic('lock', 16)} يُفعَّل عند إنهاء «${esc(a.name)}» أو تركه بوعي.</p>`
      : `<button class="btn pink" data-act="activate" data-id="${esc(s.id)}">${s.kind === 'course' && s.bought === false ? 'اشتريته، اجعليه النشط' : 'اجعليه الكورس النشط'}</button>`;
    actions += `<button class="btn glass" data-act="archive" data-id="${esc(s.id)}">تركته بوعي</button>`;
  } else if (s.status === 'library') {
    actions = `<button class="btn pink" data-act="video-start" data-id="${esc(s.id)}">ابدئي جلسة بهذا الفيديو</button>`;
  } else if (s.status === 'archived') {
    actions = `<button class="btn pink" data-act="restore" data-id="${esc(s.id)}">أعيديه للانتظار</button>`;
  } else if (s.status === 'done') {
    actions = `<p class="sub">اكتمل في ${esc(fShort(s.doneAt))}.</p>`;
  }
  return `<div class="col center" style="gap:6px;padding:0 30px"><span class="sub">${KIND[s.kind]?.label || ''}</span><h2>${esc(s.name)}</h2></div>
    <div class="info">
      <div class="chips">${s.track ? `<span class="chip glass">مسار: ${esc(s.track)}</span>` : ''}${s.goal ? `<span class="chip glass">الهدف: ${GOAL[s.goal]}</span>` : ''}${s.kind === 'course' && s.bought === false ? '<span class="chip glass">لم يُشترَ بعد</span>' : ''}</div>
      ${p.total && s.kind !== 'video' ? pbar(p.pct, true) + `<div class="pmeta"><span style="font-weight:700">${dur(p.done)} من ${dur(p.total)}</span><span style="color:#EADCF3">باقي ${dur(p.left)}</span></div>` : (s.totalMin ? `<span>المدة: ${dur(s.totalMin * 60)}</span>` : '')}
    </div>
    ${actions}${linkBtn}
    <div class="row"><button class="btn glass grow" data-act="edit" data-id="${esc(s.id)}">${ic('edit', 18)} تعديل</button><button class="btn glass grow" data-act="delete" data-id="${esc(s.id)}">حذف</button></div>`;
}

/* ---------- تقدّمي ---------- */
function viewProgress() {
  const m0 = ui.month;
  const first = new Date(m0);
  const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 1) % 7;
  const byDay = {};
  sessions().forEach((s) => { const k = dateKey(s.start); (byDay[k] = byDay[k] || new Set()).add(s.kind === 'course' ? 'p' : 'y'); });
  const todayK = dateKey(Date.now());
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<div class="cal-day empty"></div>';
  for (let d = 1; d <= daysIn; d++) {
    const t = new Date(first.getFullYear(), first.getMonth(), d).getTime();
    const k = dateKey(t);
    const set = byDay[k];
    cells += `<div class="cal-day${set ? ' on' : ''}${k === todayK ? ' today' : ''}"><span>${ar(d)}</span><span class="dots">${set && set.has('p') ? '<i style="background:#723F91"></i>' : ''}${set && set.has('y') ? '<i style="background:#E2598B"></i>' : ''}</span></div>`;
  }
  const nextDisabled = monthStart(Date.now()) <= m0;
  const cal = `<section class="card cal">
    <div class="cal-head"><button data-act="month-prev" aria-label="الشهر السابق">${ic('chevR', 18, 2.2)}</button><h2>${esc(F_MONTH.format(m0))}</h2><button data-act="month-next" aria-label="الشهر التالي"${nextDisabled ? ' disabled style="opacity:.35"' : ''}>${ic('chev', 18, 2.2)}</button></div>
    <div class="cal-grid">${['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'].map((x) => `<span class="cal-wd">${x}</span>`).join('')}</div>
    <div class="cal-grid">${cells}</div>
    <div class="legend"><span><i style="background:#723F91"></i>كورس منصة</span><span><i style="background:#E2598B"></i>يوتيوب</span><span><i style="background:#F6F2F9;border:1px solid #E2D5EA;border-radius:3px"></i>راحة</span></div>
  </section>`;

  const done = sources().filter((s) => s.status === 'done').sort((x, y) => (y.doneAt || 0) - (x.doneAt || 0));
  const a = active();
  const badges = `<section class="col"><h2 style="font-size:18px;font-weight:800">الشارات</h2><div class="badges">
    ${done.map((s) => `<button class="card badge" data-act="show-done" data-id="${esc(s.id)}" style="border:none;text-align:right">${gi('orange', 'star', 40, true)}<span class="col" style="gap:2px"><span style="font-size:13px;font-weight:800;line-height:1.4">${esc(s.name)}</span><span style="font-size:12px;color:var(--muted)">${esc(fShort(s.doneAt))}</span></span></button>`).join('')}
    ${a ? `<div class="badge ghost"><span class="gi" style="width:40px;height:40px;border-radius:50%;background:var(--purple-l);color:#A98BC2">${ic('star', 20)}</span><span class="col" style="gap:2px"><span style="font-size:13px;font-weight:700;color:#5F5566;line-height:1.4">${esc(a.name)}</span><span style="font-size:12px">${a.totalMin ? 'باقي ' + dur(progressOf(a).left) : 'الكورس النشط'}</span></span></div>` : ''}
    ${!done.length && !a ? '<p class="note" style="padding:0">أنهي كورسك الأول لتظهر شارتك الأولى هنا.</p>' : ''}
  </div></section>`;

  const rows = [];
  let ws = weekStart(Date.now());
  for (let i = 0; i < 12 && rows.length < 4; i++) {
    const we = addDays(ws, 7);
    const sec = sumSec(ws, we);
    if (sec > 0) rows.push(`<div class="card lrow"><span class="main"><span class="t">${i === 0 ? 'هذا الأسبوع' : esc(fShort(ws) + ' – ' + fShort(addDays(we, -1)))}</span><span class="m">${dur(sec)} · ${plural(daysWith(ws, we), W_D)}</span></span></div>`);
    ws = addDays(ws, -7);
  }
  const weeks = `<section class="col"><h2 style="font-size:18px;font-weight:800">الملخصات الأسبوعية</h2>${rows.length ? rows.join('') : '<p class="note" style="padding:0">تظهر هنا ملخصات أسابيعك بعد أول جلسة.</p>'}</section>`;
  return `<main class="page">${pageTop('تقدّمي', hoursWord(totalSec()) + ' تعلّم منذ البداية')}${cal}${badges}${weeks}</main>${nav('progress')}`;
}

/* ---------- الإعدادات ---------- */
let sync = null, syncUser = null, syncState = 'off', syncErr = '';
function viewSettings() {
  const cfg = window.ATHAR_FIREBASE;
  let syncRows;
  if (!cfg || !cfg.apiKey) {
    syncRows = `<div class="set-row"><span class="tx"><b>المزامنة بين أجهزتك</b><span>تُفعَّل بعد إعداد Firebase مرة واحدة. إلى ذلك الحين تبقى بياناتك محفوظة على هذا الجهاز.</span></span><span class="tag warn">غير مفعّلة</span></div>`;
  } else if (!syncUser) {
    syncRows = `<div class="set-row"><span class="tx"><b>المزامنة بين أجهزتك</b><span>سجّلي الدخول لتظهر بياناتك على الآيباد واللابتوب والآيفون.</span></span><span class="tag warn">${syncState === 'error' ? 'تعذّر الاتصال' : 'لم تسجّلي الدخول'}</span></div>
      <button class="btn purple" data-act="go" data-view="login" style="height:48px;font-size:15px">تسجيل الدخول</button>`;
  } else {
    syncRows = `<div class="set-row"><span class="tx"><b>المزامنة بين أجهزتك</b><span>${esc(syncUser.email || '')}</span></span><span class="tag">متصلة</span></div>
      ${syncErr ? `<p class="note" style="color:#B3362C">${esc(syncErr)}</p>` : ''}
      <button class="btn soft" data-act="logout">تسجيل الخروج من هذا الجهاز</button>`;
  }
  return `<main class="page no-nav">
    <header class="top" style="justify-content:flex-start"><button class="icon-btn" data-act="go" data-view="today" aria-label="رجوع">${ic('chevR', 20, 2.2)}</button><h1 style="font-size:28px;font-weight:800">الإعدادات</h1></header>
    <section class="card set-card"><div class="row" style="align-items:center;gap:12px">${gi('purple', 'cloud', 42)}<h2>المزامنة</h2></div>${syncRows}</section>
    <section class="card set-card"><div class="row" style="align-items:center;gap:12px">${gi('pink', 'moon', 42)}<h2>وضع التركيز</h2></div>
      <div class="set-row"><span class="tx"><b>عند بدء الجلسة</b><span>فعّليه من مركز التحكم في الآيباد أو الآيفون. إن كان خيار «المشاركة بين الأجهزة» مفعّلاً في إعدادات التركيز، يُسكت هاتفك معه.</span></span></div>
      <div class="set-row"><span class="tx"><b>العملاء المسموح لهم</b><span>تحددينهم مرة واحدة من إعدادات وضع التركيز في جهازك.</span></span></div>
      <div class="set-row"><span class="tx"><b>التفعيل التلقائي على الآيباد</b><span>يأتي مع الإصدار الرابع.</span></span><span class="tag warn">لاحقاً</span></div>
    </section>
    <section class="card set-card"><div class="row" style="align-items:center;gap:12px">${gi('orange', 'bell', 42)}<h2>الرسائل</h2></div>
      <div class="set-row"><span class="tx"><b>الملخص الأسبوعي</b><span>يظهر في صفحة اليوم يومي السبت والأحد، بلا إشعارات.</span></span><span class="tag">مفعّل</span></div>
      <div class="set-row"><span class="tx"><b>رسالة العودة بعد يومين</b><span>تحتاج خادماً يرسل الإشعار، فتأتي في إصدار لاحق. شاشة العودة نفسها تعمل الآن.</span></span><span class="tag warn">لاحقاً</span></div>
    </section>
    <section class="card set-card"><div class="row" style="align-items:center;gap:12px">${gi('lilac', 'save', 42)}<h2>نسخة احتياطية</h2></div>
      <div class="set-row"><span class="tx"><b>احفظي نسخة من بياناتك</b><span>ملف تحتفظين به، وتسترجعينه على أي جهاز. الاسترجاع يدمج النسخة مع بياناتك ولا يحذف شيئاً.</span></span></div>
      <div class="row"><button class="btn soft grow" data-act="export">حفظ نسخة</button><label class="btn soft grow" style="cursor:pointer">استرجاع نسخة<input type="file" accept="application/json,.json" data-act="import" class="sr-only"></label></div>
    </section>
    <p style="text-align:center;font-size:12px;color:var(--muted)">أثر · الإصدار ${ar(VERSION).replace(/\./g, '٫')}</p>
  </main>`;
}

function viewLogin() {
  return `<main class="page no-nav">
    <header class="top" style="justify-content:flex-start"><button class="icon-btn" data-act="go" data-view="settings" aria-label="رجوع">${ic('chevR', 20, 2.2)}</button><h1 style="font-size:28px;font-weight:800">تسجيل الدخول</h1></header>
    <div class="login"><form id="login-form" class="sheet" style="border-radius:32px;max-height:none" novalidate>
      <h2>المزامنة بين أجهزتك</h2>
      <p class="sub">استخدمي البريد وكلمة المرور نفسيهما على الآيباد واللابتوب والآيفون. أول مرة اضغطي «إنشاء حساب».</p>
      <label class="fld"><span>البريد</span><input type="email" name="email" dir="ltr" autocomplete="email" inputmode="email"></label>
      <label class="fld"><span>كلمة المرور (٦ أحرف على الأقل)</span><input type="password" name="pass" dir="ltr" autocomplete="current-password"></label>
      <p class="err" role="alert">${esc(ui.loginErr)}</p>
      <div class="row"><button type="submit" class="btn glass grow" data-mode="up"${ui.busy ? ' disabled' : ''}>إنشاء حساب</button><button type="submit" class="btn pink grow2" data-mode="in"${ui.busy ? ' disabled' : ''}>تسجيل الدخول</button></div>
      <button type="button" class="link" data-act="reset" style="color:#FCE3EC;align-self:center">نسيتُ كلمة المرور</button>
    </form></div>
  </main>`;
}

/* ---------------- الرسم ---------------- */
function render() {
  needsRender = false;
  if (ui.view === 'session' && (!run || run.state !== 'running')) ui.view = run ? 'end' : 'today';
  if (ui.view === 'end' && (!run || run.state !== 'ended')) ui.view = 'today';
  document.body.dataset.view = ui.view;
  const views = { today: viewToday, sources: viewSources, progress: viewProgress, settings: viewSettings, login: viewLogin, session: viewSession, end: viewEnd, done: viewDone };
  let html = (views[ui.view] || viewToday)();
  if (ui.sheet) html += viewSheet();
  $app.innerHTML = html;
  if (ui.view === 'session') tick();
}
function safeRender() {
  const typing = ui.view === 'login' || (ui.sheet && ui.sheet.type === 'form');
  if (ui.view === 'session' || typing) { needsRender = true; return; }
  render();
}

/* ---------------- الأفعال ---------------- */
function readMinutes() {
  const el = document.getElementById('mins');
  const n = Math.round(toNum(el ? el.value : ''));
  if (!n || n < 1 || n > 600) { toast('اكتبي عدد الدقائق، من ١ إلى ٦٠٠'); if (el) el.focus(); return null; }
  return n;
}

const actions = {
  go: (el) => go(el.dataset.view, el.dataset.view === 'sources' && ui.view === 'done' ? { tab: 'waiting' } : null),
  tab: (el) => { ui.tab = el.dataset.tab; render(); },
  add: (el) => { ui.sheet = { type: 'form', id: null, kind: el.dataset.kind || (ui.view === 'sources' && ui.tab === 'videos' ? 'video' : 'course') }; render(); },
  details: (el) => { ui.sheet = { type: 'details', id: el.dataset.id }; render(); },
  edit: (el) => { ui.sheet = { type: 'form', id: el.dataset.id }; render(); },
  'close-sheet': () => { ui.sheet = null; render(); },
  overlay: (el, e) => { if (e.target === el) { ui.sheet = null; render(); } },
  start: () => {
    const a = active(); if (!a) return;
    const m = readMinutes(); if (!m) return;
    if (ui.view === 'today' && !document.querySelector('.panel')) { prefs.mins = m; savePrefs(); }
    startRun(a.id, m);
  },
  'video-start': (el) => { const v = S.sources[el.dataset.id]; if (!v) return; ui.sheet = null; startRun(v.id, Math.max(1, v.totalMin || 10)); },
  pause: () => {
    if (!run) return;
    const now = Date.now();
    if (run.pausedAt) { run.pausedMs += now - run.pausedAt; run.pausedAt = null; } else run.pausedAt = now;
    saveRun();
    const b = document.getElementById('pause-btn');
    if (b) { b.innerHTML = ic(run.pausedAt ? 'play' : 'pause', 22); b.setAttribute('aria-label', run.pausedAt ? 'استئناف' : 'إيقاف مؤقت'); }
    tick();
  },
  'end-early': () => finishRun('early'),
  extend: () => {
    if (!run) return;
    const now = Date.now();
    const el = elapsed(run, run.endedAt);
    run.pausedMs += now - run.endedAt; run.endedAt = null; run.state = 'running';
    run.planned = Math.ceil(el) + 600;
    saveRun(); go('session');
  },
  'close-run': () => { run = null; saveRun(); go('today'); if (needsRender) render(); },
  'mark-done': () => { const id = run && run.sourceId; run = null; saveRun(); markDone(id); },
  'not-done': () => { run = null; saveRun(); go('today'); },
  'dismiss-week': () => { S.meta.weekSeen = weekStart(Date.now()); persist(); render(); },
  'lb-continue': () => { S.meta.lbAt = Date.now(); persist(); render(); },
  'lb-leave': (el) => { S.meta.lbAt = Date.now(); persist(); archive(el.dataset.id, true); go('sources', { tab: 'waiting' }); },
  activate: (el) => {
    const s = S.sources[el.dataset.id]; if (!s) return;
    if (active()) { toast('أنهي الكورس النشط أو اتركيه بوعي أولاً'); return; }
    if (s.kind === 'course' && s.bought === false) s.bought = true;
    s.status = 'active'; s.activatedAt = Date.now(); put('sources', s);
    ui.sheet = null; toast('صار «' + s.name + '» كورسك النشط'); go('today');
  },
  complete: (el) => { if (confirm('هل أنهيتِ هذا الكورس؟')) markDone(el.dataset.id); },
  archive: (el) => { if (confirm('تتركينه بوعي؟ يُحفظ ما أنجزتِه في الأرشيف، ويمكنك إعادته متى أردتِ.')) { archive(el.dataset.id); ui.sheet = null; render(); } },
  restore: (el) => {
    const s = S.sources[el.dataset.id]; if (!s) return;
    s.status = s.kind === 'video' ? 'library' : 'waiting'; s.archivedAt = null; put('sources', s);
    ui.sheet = null; toast('عاد إلى ' + (s.kind === 'video' ? 'المكتبة' : 'قائمة الانتظار')); render();
  },
  delete: (el) => {
    const s = S.sources[el.dataset.id]; if (!s) return;
    if (!confirm('حذف «' + s.name + '» نهائياً؟ يبقى وقت جلساته محسوباً في تقدّمك.')) return;
    s.deleted = true; s.status = 'deleted'; put('sources', s); ui.sheet = null; render();
  },
  'show-done': (el) => go('done', { doneId: el.dataset.id }),
  'month-prev': () => { const d = new Date(ui.month); d.setMonth(d.getMonth() - 1); ui.month = d.getTime(); render(); },
  'month-next': () => { const d = new Date(ui.month); d.setMonth(d.getMonth() + 1); if (d.getTime() <= monthStart(Date.now())) { ui.month = d.getTime(); render(); } },
  export: () => {
    const data = JSON.stringify({ app: 'athar', version: VERSION, exportedAt: new Date().toISOString(), data: { sources: S.sources, sessions: S.sessions } }, null, 1);
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'athar-backup-' + dateKey(Date.now()) + '.json';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('حُفظت النسخة');
  },
  logout: async () => { if (sync && confirm('تسجيل الخروج من هذا الجهاز؟ تبقى بياناتك محفوظة فيه.')) { await sync.signOut(); } },
  reset: async () => {
    const em = document.querySelector('#login-form [name=email]');
    const email = em ? em.value.trim() : '';
    if (!email) { ui.loginErr = 'اكتبي بريدك أولاً'; render(); return; }
    try { await sync.reset(email); toast('أُرسل رابط تغيير كلمة المرور إلى بريدك'); } catch (e) { ui.loginErr = authMsg(e); render(); }
  }
};

function archive(id, silent) {
  const s = S.sources[id]; if (!s) return;
  s.status = 'archived'; s.archivedAt = Date.now(); put('sources', s);
  if (!silent) toast('حُفظ في الأرشيف');
}
function markDone(id) {
  const s = S.sources[id];
  if (!s) { go('today'); return; }
  s.status = 'done'; s.doneAt = Date.now(); put('sources', s);
  go('done', { doneId: id });
}

document.addEventListener('click', (e) => {
  const sb = e.target.closest('button[type=submit]');
  if (sb && sb.form) { sb.form.dataset.mode = sb.dataset.mode || ''; return; }
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'INPUT') return;
  const fn = actions[el.dataset.act];
  if (fn) { if (el.dataset.act !== 'overlay') e.preventDefault(); fn(el, e); }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.name === 'kind' && t.form && t.form.id === 'src-form') {
    t.form.dataset.kind = t.value;
    const btn = t.form.querySelector('button[type=submit]');
    if (btn && !ui.sheet.id) btn.textContent = t.value === 'video' ? 'أضيفي إلى المكتبة' : 'أضيفي إلى الانتظار';
  }
  if (t.dataset && t.dataset.act === 'import' && t.files && t.files[0]) importFile(t.files[0]);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target && e.target.id === 'mins') { e.preventDefault(); actions.start(); }
  if (e.key === 'Escape' && ui.sheet) { ui.sheet = null; render(); }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'src-form') saveSourceForm(f);
  if (f.id === 'login-form') doLogin(f, (e.submitter && e.submitter.dataset.mode) || f.dataset.mode || 'in');
});

function saveSourceForm(f) {
  const fd = new FormData(f);
  const err = f.querySelector('#form-err');
  const name = String(fd.get('name') || '').trim();
  const kind = String(fd.get('kind') || 'course');
  const hours = toNum(fd.get('hours'));
  const minutes = toNum(fd.get('minutes'));
  const total = kind === 'video' ? Math.round(minutes || 0) : Math.round((hours || 0) * 60 + (minutes || 0));
  if (!name) { err.textContent = 'اكتبي اسم المصدر'; return; }
  if ((Number.isNaN(hours) && Number.isNaN(minutes)) || total <= 0) { err.textContent = kind === 'video' ? 'اكتبي مدة الفيديو بالدقائق' : 'اكتبي المدة الكلية بالساعات والدقائق'; return; }
  if ((!Number.isNaN(hours) && hours < 0) || (!Number.isNaN(minutes) && minutes < 0)) { err.textContent = 'المدة لا تكون بالسالب'; return; }
  const id = ui.sheet.id;
  const s = id ? { ...S.sources[id] } : { id: uid(), createdAt: Date.now(), status: kind === 'video' ? 'library' : 'waiting' };
  s.name = name;
  s.url = String(fd.get('url') || '').trim();
  s.kind = kind;
  s.totalMin = total;
  s.goal = String(fd.get('goal') || 'clients');
  s.bought = kind === 'course' ? fd.get('bought') !== 'no' : true;
  s.track = kind === 'video' ? '' : String(fd.get('track') || '').trim();
  if (kind === 'video' && s.status === 'waiting') s.status = 'library';
  if (kind !== 'video' && s.status === 'library') s.status = 'waiting';
  if (kind === 'video' && s.status === 'active') s.status = 'library';
  put('sources', s);
  ui.sheet = null;
  if (ui.view === 'today') { render(); } else { ui.tab = kind === 'video' ? 'videos' : (s.status === 'waiting' ? 'waiting' : ui.tab); render(); }
  toast(id ? 'حُفظ التعديل' : (kind === 'video' ? 'أُضيف إلى المكتبة' : 'أُضيف إلى قائمة الانتظار'));
}

async function importFile(file) {
  try {
    const txt = await file.text();
    const j = JSON.parse(txt);
    const d = j && j.app === 'athar' ? j.data : null;
    if (!d || typeof d.sources !== 'object' || typeof d.sessions !== 'object') throw new Error('bad');
    if (!confirm('دمج هذه النسخة مع بياناتك الحالية؟ لن يُحذف شيء.')) return;
    let n = 0;
    ['sources', 'sessions'].forEach((col) => Object.values(d[col] || {}).forEach((o) => {
      if (!o || typeof o.id !== 'string') return;
      const cur = S[col][o.id];
      if (!cur || (o.updatedAt || 0) > (cur.updatedAt || 0)) { S[col][o.id] = o; n++; if (sync && syncUser) sync.push([[col, o]]); }
    }));
    normalizeActive(); persist(); render();
    toast(n ? 'استُرجعت النسخة' : 'بياناتك تحتوي هذه النسخة بالفعل');
  } catch (e) { toast('هذا الملف ليس نسخة من «أثر»'); }
}

/* ---------------- المزامنة ---------------- */
function authMsg(e) {
  const c = (e && e.code) || '';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'البريد أو كلمة المرور غير صحيحين';
  if (c.includes('email-already-in-use')) return 'هذا البريد له حساب بالفعل. اضغطي «تسجيل الدخول».';
  if (c.includes('weak-password')) return 'كلمة المرور قصيرة: ٦ أحرف على الأقل';
  if (c.includes('invalid-email')) return 'اكتبي البريد بشكل صحيح';
  if (c.includes('network')) return 'لا يوجد اتصال بالإنترنت';
  if (c.includes('operation-not-allowed')) return 'تسجيل الدخول بالبريد غير مفعّل في Firebase بعد';
  if (c.includes('too-many-requests')) return 'محاولات كثيرة. انتظري قليلاً ثم حاولي';
  if (c.includes('permission-denied')) return 'قواعد الأمان في Firebase تمنع الحفظ. راجعي خطوة القواعد.';
  return 'حدث خطأ، حاولي مرة أخرى';
}
async function doLogin(f, mode) {
  if (!sync) { ui.loginErr = 'المزامنة غير جاهزة بعد'; render(); return; }
  const email = String(new FormData(f).get('email') || '').trim();
  const pass = String(new FormData(f).get('pass') || '');
  if (!email || pass.length < 6) { ui.loginErr = 'اكتبي البريد وكلمة مرور من ٦ أحرف على الأقل'; render(); return; }
  ui.busy = true; ui.loginErr = ''; render();
  const keep = document.querySelector('#login-form');
  if (keep) { keep.querySelector('[name=email]').value = email; }
  try {
    if (mode === 'up') await sync.signUp(email, pass); else await sync.signIn(email, pass);
    ui.busy = false; toast('تم تسجيل الدخول، وبدأت المزامنة'); go('settings');
  } catch (e) {
    ui.busy = false; ui.loginErr = authMsg(e); render();
    const em = document.querySelector('#login-form [name=email]'); if (em) em.value = email;
  }
}
async function initSync() {
  const cfg = window.ATHAR_FIREBASE;
  if (!cfg || !cfg.apiKey) { syncState = 'nocfg'; return; }
  try {
    const mod = await import('./sync.js');
    sync = mod.createSync(cfg, {
      onUser(u) { syncUser = u; syncState = u ? 'on' : 'ready'; syncErr = ''; safeRender(); },
      onRemote(col, items) {
        let changed = false;
        items.forEach((it) => {
          if (!it || typeof it.id !== 'string') return;
          const cur = S[col][it.id];
          if (!cur || (it.updatedAt || 0) > (cur.updatedAt || 0)) { S[col][it.id] = it; changed = true; }
          const key = col + '/' + it.id;
          pushed[key] = Math.max(pushed[key] || 0, it.updatedAt || 0);
        });
        savePushed();
        if (changed) { normalizeActive(); persist(); safeRender(); }
      },
      onError(e) { syncErr = authMsg(e); syncState = 'error'; },
      onStatus() {},
      unpushed() {
        const out = [];
        ['sources', 'sessions'].forEach((col) => Object.values(S[col]).forEach((o) => { if ((o.updatedAt || 0) > (pushed[col + '/' + o.id] || 0)) out.push([col, o]); }));
        return out;
      },
      markPushed(key, ts) { pushed[key] = Math.max(pushed[key] || 0, ts || 0); savePushed(); }
    });
    syncState = 'ready';
  } catch (e) { syncState = 'error'; syncErr = 'تعذّر تحميل المزامنة'; }
}

/* ---------------- البدء ---------------- */
if (run) {
  if (run.state === 'running') ui.view = 'session';
  else if (run.state === 'ended') ui.view = S.sessions[run.id] ? 'end' : 'today';
}
render();
if (ui.view === 'session') tick();
initSync().then(() => { if (needsRender && ui.view !== 'session' && !ui.sheet) render(); });
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
