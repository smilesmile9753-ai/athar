// «أثر» — الإصدار 2.2.0
// خطوة واحدة واضحة كل يوم، بحجم وقتك.

const VERSION = '2.5.0';
const READER = String(window.ATHAR_READER || '').trim().replace(/\/+$/, '');
const K = { state: 'athar.state.v1', run: 'athar.run.v1', pushed: 'athar.pushed.v1', prefs: 'athar.prefs.v1', pushedImg: 'athar.pushedimg.v1' };
const DAY = 86400000;
const $app = document.getElementById('app');

/* ---------------- أدوات ---------------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const AR = '٠١٢٣٤٥٦٧٨٩';
// الأرقام تُعرض بالإنجليزية (0-9) بطلبها؛ AR يبقى لقراءة الأرقام العربية التي تُكتب أو تُلصق
const ar = (v) => String(v);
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
const fmt = (opts) => { try { return new Intl.DateTimeFormat('ar-EG-u-nu-latn', opts); } catch (e) { return new Intl.DateTimeFormat('ar', opts); } };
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
const W_L = ['درس واحد', 'درسان', 'دروس', 'درساً'];
const W_A = ['تطبيق واحد', 'تطبيقان', 'تطبيقات', 'تطبيقاً'];
const W_V = ['فيديو واحد', 'فيديوهان', 'فيديوهات', 'فيديو'];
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
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.5-1.1-.3-.3-.5-.7-.5-1.1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4.3-4-7.6-9-7.6z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.2" r="1"/><circle cx="15" cy="7.8" r="1"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 15.5l-5-5-9 9"/>',
  upload: '<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19h14"/>',
  swap: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
  send: '<path d="M20 4L9.5 14.5"/><path d="M20 4l-6.5 16-4-6.5L3 9.5z"/>'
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
if (!S.works) S.works = {};
if (!S.profile) S.profile = {};
let pushed = loadJSON(K.pushed, {});
let run = loadJSON(K.run, null);
let prefs = loadJSON(K.prefs, { mins: 25 });
let pushedImg = loadJSON(K.pushedImg, {});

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
/* ---------- الاستوديو ---------- */
// الاستوديو بلا مؤقّت: تضيفين أعمالك متى شئتِ (أُلغي «تطبيق كل ساعتين» بطلبها)
const works = () => live('works');
function lastWorkAt() { let m = 0; works().forEach((w) => { if ((w.createdAt || 0) > m) m = w.createdAt; }); return m; }
function studioCourse() {
  const a = active();
  if (a) return a;
  const t = lastWorkAt(), by = {};
  sessions().forEach((x) => { if (x.start >= t) by[x.sourceId] = (by[x.sourceId] || 0) + (x.seconds || 0); });
  let best = null, mx = 0;
  Object.entries(by).forEach(([id, sec]) => { if (sec > mx && S.sources[id] && !S.sources[id].deleted) { mx = sec; best = S.sources[id]; } });
  return best;
}
const worksIn = (from, to, sid) => works().filter((w) => w.createdAt >= from && w.createdAt < to && (!sid || w.sourceId === sid)).length;
const tracks = () => [...new Set(sources().map((s) => (s.track || '').trim()).filter(Boolean))];

/* ---------- صور الاستوديو ---------- */
// الصور تُحفظ على الجهاز في IndexedDB (localStorage صغير عليها)، وفي Firebase كل صورة في وثيقة مستقلة
const IDB = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('athar-images', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('img');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const run = (mode, fn) => open().then((db) => new Promise((res, rej) => {
    const t = db.transaction('img', mode);
    const req = fn(t.objectStore('img'));
    t.oncomplete = () => res(req ? req.result : undefined);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  }));
  return {
    get: (k) => run('readonly', (st) => st.get(k)),
    set: (k, v) => run('readwrite', (st) => st.put(v, k)),
    del: (k) => run('readwrite', (st) => st.delete(k))
  };
})();
const imgCache = new Map();
const imgLoading = new Map();
let pushedImgTimer = null;
function savePushedImg() { clearTimeout(pushedImgTimer); pushedImgTimer = setTimeout(() => localStorage.setItem(K.pushedImg, JSON.stringify(pushedImg)), 400); }
async function getImage(id) {
  if (!id) return null;
  if (imgCache.has(id)) return imgCache.get(id);
  if (imgLoading.has(id)) return imgLoading.get(id);
  const p = (async () => {
    let d = null;
    try { d = await IDB.get(id); } catch (e) { d = null; }
    if (!d && sync && syncUser) {
      try {
        d = await sync.fetchImage(id);
        if (d) { pushedImg[id] = 1; savePushedImg(); IDB.set(id, d).catch(() => {}); }
      } catch (e) { d = null; }
    }
    if (d) imgCache.set(id, d);
    imgLoading.delete(id);
    return d;
  })();
  imgLoading.set(id, p);
  return p;
}
function pushImage(id, data) {
  if (!sync || !syncUser || pushedImg[id]) return;
  sync.putImage(id, data).then(() => { pushedImg[id] = 1; savePushedImg(); }).catch(() => {});
}
// بعد تسجيل الدخول: ترفع الصور التي أُضيفت والجهاز غير متصل
async function pushPendingImages() {
  for (const w of works()) {
    for (const id of Object.values(w.imgs || {})) {
      if (pushedImg[id]) continue;
      const d = await getImage(id);
      if (d) pushImage(id, d);
    }
  }
}
function hydrateImages() {
  document.querySelectorAll('img[data-img]:not([data-loaded])').forEach((el) => {
    const id = el.dataset.img;
    el.dataset.loaded = 'wait';
    getImage(id).then((d) => {
      if (!document.body.contains(el)) return;
      if (d) { el.src = d; el.dataset.loaded = '1'; }
      else { el.removeAttribute('data-loaded'); el.closest('.ph') && el.closest('.ph').classList.add('missing'); }
    });
  });
}
// تصغير الصورة: أطول ضلع 1600 بكسل، JPEG، وأقل من 900 ألف حرف لتسعها وثيقة Firebase
async function compressImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img')); i.src = url; });
    let max = 1600, q = 0.82, out = '';
    for (let k = 0; k < 8; k++) {
      const sc = Math.min(1, max / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const w = Math.max(1, Math.round((img.naturalWidth || 1) * sc)), h = Math.max(1, Math.round((img.naturalHeight || 1) * sc));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      out = c.toDataURL('image/jpeg', q);
      if (out.length <= 900000) return out;
      if (q > 0.62) q -= 0.1; else max = Math.round(max * 0.8);
    }
    return out.length <= 1000000 ? out : null;
  } finally { URL.revokeObjectURL(url); }
}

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
  const items = [['today', 'اليوم', 'sun'], ['sources', 'مصادري', 'books'], ['studio', 'الاستوديو', 'palette'], ['progress', 'تقدّمي', 'chart']];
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
/* ---------- الدروس ---------- */
const lessonsOf = (s) => (s && Array.isArray(s.lessons) && s.lessons.length ? s.lessons : null);
function nextLesson(s) {
  const L = lessonsOf(s);
  if (!L) return null;
  const i = L.findIndex((l) => !l.d);
  return i < 0 ? null : { i, l: L[i] };
}
const lessonName = (l, i) => (l && l.t ? l.t : 'الدرس ' + ar(i + 1));
function lessonClock(sec) {
  sec = Math.max(0, Math.round(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), x = sec % 60;
  const two = (n) => String(n).padStart(2, '0');
  return ar(h ? h + ':' + two(m) + ':' + two(x) : m + ':' + two(x));
}
function lessonsCount(done, n) {
  const of = n === 1 ? 'درس واحد' : n === 2 ? 'درسين' : plural(n, W_L);
  return ar(done) + ' من ' + of;
}
const sumLessons = (L) => (L || []).reduce((a, l) => a + (l.s || 0), 0);

function progressOf(s) {
  const L = lessonsOf(s);
  if (L) {
    let total = 0, done = 0, cnt = 0;
    L.forEach((l) => { total += l.s || 0; if (l.d) { done += l.s || 0; cnt++; } });
    return { done, total, pct: total ? (done / total) * 100 : (cnt / L.length) * 100, left: Math.max(0, total - done), lessons: L.length, doneCount: cnt, byLessons: true };
  }
  const done = secFor(s.id);
  const total = (s.totalMin || 0) * 60;
  return { done, total, pct: total ? (done / total) * 100 : 0, left: Math.max(0, total - done) };
}
// سطر التقدّم تحت الشريط: بالدروس إن وُجدت، وإلا بالوقت
function progMeta(p, dark) {
  const strong = dark ? '<span style="font-weight:700">' : '<b>';
  const close = dark ? '</span>' : '</b>';
  const muted = dark ? '#EADCF3' : 'var(--muted)';
  const main = p.byLessons ? lessonsCount(p.doneCount, p.lessons) : dur(p.done) + ' من ' + dur(p.total);
  return `<div class="pmeta">${strong}${main}${close}<span style="color:${muted}">باقي ${dur(p.left)}</span></div>`;
}
const goalChip = (s) => s.goal ? `<span class="chip ${s.goal === 'brand' ? 'brand' : 'client'}">${GOAL[s.goal]}</span>` : '';
function metaLine(s) {
  const parts = [];
  if (s.track) parts.push(esc(s.track));
  else if (s.kind === 'course') parts.push(esc(hostName(s.url) || 'منصة'));
  else parts.push('يوتيوب');
  const L = lessonsOf(s);
  if (L) { parts.push(plural(L.length, W_L)); parts.push(dur(sumLessons(L))); }
  else if (s.totalMin) parts.push(dur(s.totalMin * 60));
  return parts.join(' · ');
}

/* ---------- اليوم ---------- */
function viewToday() {
  const a = active();
  const now = Date.now();
  const last = lastSessionAt();
  const gap = last ? Math.round((dayStart(now) - dayStart(last)) / DAY) : 0;
  if (a && last && gap >= 14 && !((S.meta.lbAt || 0) > last)) return viewLongBreak(a);
  if (a && last && gap >= 2 && !((S.meta.retAt || 0) > last)) return viewReturn(a);

  let hero;
  if (a) {
    hero = `<section class="hero">
      ${obj('pink', 'play', 74, 'top:-26px;left:16px')}${curl('top:58px;left:92px')}
      <span class="label">الكورس النشط</span>
      <p class="title">${esc(a.name)}</p>
      <div class="chips">${a.track ? `<span class="chip glass">مسار: ${esc(a.track)}</span>` : ''}${a.goal ? `<span class="chip glass">الهدف: ${GOAL[a.goal]}</span>` : ''}</div>
      ${nextLessonBlock(a)}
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
      <div class="card lrow">${gi('orange', 'palette', 40)}<div class="main"><span class="t">تطبيقات الاستوديو</span><span class="m">ما صنعتِه</span></div><span class="v" style="color:var(--orange-d)">${worksIn(prev, ws) ? plural(worksIn(prev, ws), W_A) : 'لا شيء'}</span></div>
      <div class="card lrow">${gi('lilac', 'calendar', 40)}<div class="main"><span class="t">أيام التعلّم</span><span class="m">من 7 أيام</span></div><span class="v">${plural(daysWith(prev, ws), W_D)}</span></div>
    </section>`;
  }
  return `<main class="page">${brandTop()}${hero}${tiles}${weekly}</main>${nav('today')}`;
}

// الدرس التالي داخل بطاقة الكورس النشط في صفحة اليوم
function nextLessonBlock(a) {
  const L = lessonsOf(a);
  if (!L) return '';
  const p = progressOf(a);
  const nx = nextLesson(a);
  if (!nx) {
    return `<div class="next-lesson"><span class="nl-main"><span class="nl-k">${lessonsCount(p.doneCount, p.lessons)}</span><span class="nl-t">أنهيتِ كل الدروس</span></span>
      <button class="btn white nl-btn" data-act="complete" data-id="${esc(a.id)}">أنهيتُ الكورس</button></div>`;
  }
  return `<button class="next-lesson" data-act="details" data-id="${esc(a.id)}" aria-label="الدرس التالي: ${esc(lessonName(nx.l, nx.i))}، افتحي قائمة الدروس">
    <span class="nl-main"><span class="nl-k">الدرس التالي · ${lessonsCount(p.doneCount, p.lessons)}</span><span class="nl-t">${ar(nx.i + 1)}. ${esc(lessonName(nx.l, nx.i))}</span></span>
    <span class="nl-d">${lessonClock(nx.l.s)}</span></button>`;
}

function courseCard(a, label) {
  const p = progressOf(a);
  const nx = nextLesson(a);
  return `<section class="card done-card">
    <div class="row" style="align-items:center;gap:12px">${gi(KIND[a.kind]?.color || 'purple', KIND[a.kind]?.icon || 'book', 48)}
      <div class="col" style="gap:2px"><span style="font-size:12px;color:var(--muted)">${label}</span><span style="font-size:17px;font-weight:800;line-height:1.4">${esc(a.name)}</span></div></div>
    ${p.total ? pbar(p.pct) + progMeta(p) : ''}
    ${nx ? `<div class="next-row"><span>الدرس التالي</span><b>${ar(nx.i + 1)}. ${esc(lessonName(nx.l, nx.i))}</b><em>${lessonClock(nx.l.s)}</em></div>` : ''}
  </section>`;
}

function viewReturn(a) {
  return `<main class="page no-nav">${brandTop()}
    <div class="col" style="gap:4px;margin-top:6px"><h2 style="font-size:28px;font-weight:800">أهلاً بعودتك</h2><p style="font-size:14px;color:var(--muted);line-height:1.7">كل شيء محفوظ كما تركتِه. نكمل من هنا.</p></div>
    ${courseCard(a, 'أين توقفتِ')}
    <section class="card lrow">${gi('orange', 'rewind', 40)}<p style="font-size:13px;line-height:1.7;color:#4A3F52">قبل أن تبدئي، ارجعي في الدرس دقيقتين أو ثلاثاً لتتذكري أين كنتِ.</p></section>
    <section class="panel"><span class="bump" aria-hidden="true"></span>${obj('pink', 'back', 72, 'top:-30px;left:50%;margin-left:-36px', -10)}
      <button type="button" class="close" data-act="ret-dismiss" aria-label="إغلاق جلسة العودة">${ic('x', 18, 2.4)}</button>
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
/* ---------- مشغّل يوتيوب داخل «أثر» ---------- */
// كيف يعمل هذا المصدر داخل التطبيق: دروس لها فيديوهات، أو فيديو مفرد، أو قائمة تحتاج روابط فيديوهاتها أولاً
function ytPlan(s) {
  if (!s || !s.id) return null;
  const ref = youtubeRef(s.url || '', s.kind === 'video' ? 'video' : undefined);
  const L = lessonsOf(s);
  if (L && L.length) {
    if (L.some((l) => l.v)) return { mode: 'lessons', list: ref && ref.kind === 'playlist' ? ref.id : '' };
    if (ref && ref.kind === 'playlist') return { mode: 'needIds', list: ref.id };
    return null;
  }
  if (ref && ref.kind === 'video') return { mode: 'single', vid: ref.id };
  return null;
}
// أين نبدأ: من الثانية المحفوظة إن كانت لدرس لم يكتمل، وإلا من أول درس لم يكتمل
function ytPick(s, plan) {
  if (plan.mode === 'single') return { i: -1, v: plan.vid, at: s.pos && s.pos.v === plan.vid ? s.pos.at || 0 : 0 };
  const L = lessonsOf(s);
  if (s.pos && s.pos.v) { const i = L.findIndex((l) => l.v === s.pos.v && !l.d); if (i >= 0) return { i, v: L[i].v, at: s.pos.at || 0 }; }
  const nx = nextLesson(s);
  return nx ? { i: nx.i, v: nx.l.v || '', at: 0 } : { i: -1, v: '', at: 0, all: true };
}
function ytAskComplete(s) { return !!(s && s.kind === 'playlist' && ['waiting', 'active'].includes(s.status) && !run.keepWaiting && allDone(s)); }
function ytWatchUrl(v, list) { return 'https://www.youtube.com/watch?v=' + encodeURIComponent(v) + (list ? '&list=' + encodeURIComponent(list) : ''); }

function viewPlayerSession(s, plan, prep) {
  if (plan.mode !== 'needIds' && !run.yt) { run.yt = ytPick(s, plan); run.player = true; saveRun(); }
  return `<div class="session has-player">
    <div class="ses-part" id="ses-a">${sesTop(s)}</div>
    <div class="yt-slot" id="yt-slot"><div id="yt-frame"></div><div id="yt-ov" role="status">${ytOverlay(s, plan)}</div></div>
    <div class="ses-part" id="ses-b">${sesBottom(s, plan)}</div>
  </div>`;
}
function sesTop(s) {
  const L = lessonsOf(s);
  const y = run.yt;
  const msg = run.doneMsg && Date.now() < run.doneMsg.until ? `<div class="yt-done">${ic('check', 16, 2.6)} أنهيتِ الدرس ${ar(run.doneMsg.n)}</div>` : '';
  let chip = '';
  if (L && y && y.i >= 0 && L[y.i]) chip = `<div class="lesson-chip"><span>الدرس ${ar(y.i + 1)}</span><b>${esc(lessonName(L[y.i], y.i))}</b><span>${lessonClock(L[y.i].s)}</span></div>`;
  else if (L && y && y.all) chip = `<div class="lesson-chip"><b>أنهيتِ كل دروس هذا الكورس</b></div>`;
  const head = run.side ? '<span class="side-tag">جلسة جانبية</span>' : `<div class="col center" style="gap:6px"><div class="focus">${ic('moon', 18)}فعّلي وضع التركيز ليُسكت هاتفك</div></div>`;
  return `${head}
    <h1>${esc(s.name)}</h1>${msg}${chip}`;
}
function ytOverlay(s, plan) {
  const y = run.yt;
  if (plan.mode === 'needIds' || !y) return `<span class="spin" aria-hidden="true"></span><span>أجهّز الفيديو…</span>`;
  if (run.timeUp) return `<b>انتهى وقتك</b><span>${y.v ? 'الفيديو متوقف عند ' + lessonClock(y.at) : 'أكملي أو أنهي الجلسة'}</span>`;
  if (y.all) return ytAskComplete(s) ? `${ic('check', 30, 2.6)}<b>أنهيتِ كل الدروس</b><span>ننقلها إلى المكتملة؟</span>` : `${ic('check', 30, 2.6)}<b>أنهيتِ كل الدروس</b><span>أحسنتِ. يمكنك إنهاء الجلسة.</span>`;
  const url = safeUrl(s.url);
  if (!y.v) return `<b>هذا الدرس بلا فيديو هنا</b>${url ? `<a class="btn white" href="${esc(url)}" target="_blank" rel="noopener">افتحيه في يوتيوب ${ic('ext', 16)}</a>` : ''}`;
  if (ui.ytErr) {
    const why = ui.ytErr === 'blocked' ? 'صاحب هذا الفيديو لا يسمح بتشغيله خارج يوتيوب.'
      : ui.ytErr === 'gone' ? 'هذا الفيديو حُذف أو أصبح خاصاً.'
      : ui.ytErr === 'load' ? 'تعذّر تحميل المشغّل. تأكدي من الإنترنت.'
      : 'تعذّر تشغيل الفيديو هنا.';
    return `<b>${why}</b><a class="btn white" href="${esc(ytWatchUrl(y.v, plan.list))}" target="_blank" rel="noopener">افتحيه في يوتيوب ${ic('ext', 16)}</a>`;
  }
  return '';
}
function sesBottom(s, plan) {
  if (run.timeUp) return `<div class="yt-row"><button class="btn white" data-act="yt-extend"><span dir="ltr">+10</span> دقائق</button><button class="btn pink" data-act="yt-finish">أنهي الجلسة</button></div>`;
  const y = run.yt;
  if (y && y.all && ytAskComplete(s)) return `<div class="yt-row"><button class="btn glass" data-act="yt-keep">ليس الآن</button><button class="btn pink" data-act="yt-complete">نعم، إلى المكتملة</button></div>
    <button class="btn glass ses-end" data-act="end-early">إنهاء الجلسة</button>`;
  const lessonBtns = plan.mode === 'lessons' && y && y.i >= 0
    ? `<div class="yt-row"><button class="btn pink" data-act="yt-done">${ic('check', 18, 2.6)} أنهيت الدرس</button><button class="btn glass" data-act="yt-next">التالي</button></div>` : '';
  return `${lessonBtns}
    <button class="btn glass ses-end" data-act="end-early">إنهاء الجلسة</button>`;
}

// إعادة رسم الأجزاء حول الفيديو فقط، حتى لا يُعاد تحميله
function ytPatchRender() {
  if (ui.view !== 'session' || ui.sheet || !run || run.state !== 'running') return false;
  if (!yt || !document.querySelector('.session.has-player #yt-frame iframe') || document.querySelector('.sheet')) return false;
  const tpl = document.createElement('template');
  tpl.innerHTML = viewSession();
  if (!tpl.content.querySelector('.session.has-player')) return false;
  ['ses-a', 'ses-b', 'yt-ov'].forEach((id) => { const n = tpl.content.getElementById(id), o = document.getElementById(id); if (n && o && o.innerHTML !== n.innerHTML) o.innerHTML = n.innerHTML; });
  tick();
  ytAfterRender();
  return true;
}
function ytRedraw() { if (ui.view === 'session') render(); }

let yt = null;
let ytApi = null;
function ytLoadApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApi) return ytApi;
  ytApi = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (typeof prev === 'function') { try { prev(); } catch (e) { /* */ } } resolve(window.YT); };
    const sc = document.createElement('script');
    sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
    sc.onerror = () => { ytApi = null; reject(new Error('api')); };
    document.head.appendChild(sc);
    setTimeout(() => { if (!(window.YT && window.YT.Player)) { ytApi = null; reject(new Error('timeout')); } }, 15000);
  });
  return ytApi;
}
function ytAfterRender() {
  if (ui.view !== 'session' || !run || run.state !== 'running') { ytDestroy(); return; }
  const s = S.sources[run.sourceId];
  const plan = ytPlan(s);
  const box = document.getElementById('yt-frame');
  if (!plan || !box) { ytDestroy(); return; }
  if (plan.mode === 'needIds') { if (!ui.ytPrep || ui.ytPrep.sid !== s.id) ytFetchIds(s.id, plan.list); return; }
  const y = run.yt;
  if (!y || !y.v || y.all) { ytDestroy(); return; }
  if (yt && yt.box === box && box.querySelector('iframe')) { if (yt.v !== y.v) ytCue(y.v, y.at); return; }
  ytDestroy();
  ytCreate(box, y.v, y.at);
}
function ytCreate(box, v, at) {
  const me = { box, v, ready: false, player: null, state: -1, dead: false, resume: false };
  yt = me;
  box.innerHTML = '<div></div>';
  ytLoadApi().then((YT) => {
    if (yt !== me || me.dead) return;
    me.player = new YT.Player(box.firstChild, {
      host: 'https://www.youtube-nocookie.com', videoId: v, width: '100%', height: '100%',
      playerVars: { playsinline: 1, rel: 0, cc_load_policy: 1, cc_lang_pref: 'ar', hl: 'ar', iv_load_policy: 3, start: Math.max(0, Math.floor(at || 0) - 2), origin: location.origin },
      events: {
        onReady: () => { me.ready = true; },
        onStateChange: (e) => ytState(me, e.data),
        onError: (e) => { if (yt !== me) return; ui.ytErr = ({ 100: 'gone', 101: 'blocked', 150: 'blocked', 153: 'blocked' })[e.data] || 'other'; ytRedraw(); }
      }
    });
  }).catch(() => { if (yt === me) { ui.ytErr = 'load'; ytRedraw(); } });
}
function ytCue(v, at) {
  if (!yt || !yt.player || !yt.ready) { const box = yt && yt.box; ytDestroy(); if (box) ytCreate(box, v, at); return; }
  ui.ytErr = '';
  yt.v = v;
  try { yt.player.cueVideoById({ videoId: v, startSeconds: Math.max(0, Math.floor(at || 0)) }); } catch (e) { /* */ }
}
function ytDestroy() {
  if (!yt) return;
  const me = yt; yt = null; me.dead = true;
  try { if (me.player && me.player.destroy) me.player.destroy(); } catch (e) { /* */ }
}
function ytNow() {
  try { return yt && yt.ready && yt.player && yt.player.getCurrentTime ? yt.player.getCurrentTime() : null; } catch (e) { return null; }
}
// يحفظ الثانية الحالية في الجلسة، وفي المصدر (يتزامن بين الأجهزة) عند الطلب
function ytSavePos(toSource) {
  if (!run || !run.yt) return;
  const t = ytNow();
  if (t != null && yt && yt.v === run.yt.v && !run.yt.all) run.yt.at = Math.floor(t);
  saveRun();
  if (!toSource) return;
  const s = S.sources[run.sourceId];
  if (!s || run.yt.all) return;
  const pos = { v: run.yt.v || '', at: run.yt.at || 0 };
  if (!s.pos || s.pos.v !== pos.v || Math.abs((s.pos.at || 0) - pos.at) >= 3) put('sources', { ...s, pos });
}
// الجلسة الجانبية: الوقت يعدّ صعوداً، ويتوقف وحده إذا لم يعمل الفيديو 15 دقيقة
const IDLE_MS = 15 * 60 * 1000;
function openTick() {
  const now = Date.now();
  const playing = !!(yt && yt.state === 1);
  if (playing && !run.pausedAt) {
    if (!run.lastActive || now - run.lastActive > 5000) { run.lastActive = now; saveRun(); }
  } else if (!run.pausedAt && run.lastActive && now - run.lastActive > IDLE_MS) {
    run.pausedAt = run.lastActive; run.autoPaused = true;
    try { if (yt && yt.player && yt.ready && yt.state === 1) yt.player.pauseVideo(); } catch (e) { /* */ }
    saveRun();
    ytRedraw();
    return;
  }
  ytTick();
  const t = document.getElementById('t-left');
  if (t) t.textContent = clock(elapsed(run));
  const p = document.getElementById('t-paused');
  if (p) p.textContent = run.pausedAt ? (run.autoPaused ? 'الوقت متوقف · اضغطي ▶ للمتابعة' : 'متوقفة مؤقتاً') : '';
  const b = document.getElementById('pause-btn');
  if (b && b.dataset.p !== String(!!run.pausedAt)) { b.dataset.p = String(!!run.pausedAt); b.innerHTML = ic(run.pausedAt ? 'play' : 'pause', 20); b.setAttribute('aria-label', run.pausedAt ? 'استئناف' : 'إيقاف مؤقت'); }
}
function ytTick() {
  if (!run || !run.player || !yt || yt.state !== 1) return;
  const now = Date.now();
  if (!ytTick.local || now - ytTick.local > 10000) { ytTick.local = now; ytSavePos(false); }
  if (!ytTick.sync || now - ytTick.sync > 60000) { ytTick.sync = now; ytSavePos(true); }
}
function ytState(me, st) {
  if (yt !== me) return;
  me.state = st;
  if (st === 1) {
    me.resume = false;
    // تشغيل الفيديو يُكمل الوقت إن كان متوقفاً
    if (run && run.pausedAt && !run.timeUp) { run.pausedMs += Date.now() - run.pausedAt; run.pausedAt = null; run.autoPaused = false; run.lastActive = Date.now(); saveRun(); ytRedraw(); }
  } else if (st === 2) ytSavePos(true);
  else if (st === 0) ytEnded();
}
function ytFollowPause() {
  if (!yt || !yt.player || !yt.ready) return;
  try {
    if (run.pausedAt) { if (yt.state === 1) { yt.resume = true; yt.player.pauseVideo(); } }
    else if (yt.resume) { yt.resume = false; yt.player.playVideo(); }
  } catch (e) { /* */ }
}
function ytEnded() {
  if (!run || !run.yt) return;
  const s = S.sources[run.sourceId];
  const L = lessonsOf(s);
  if (!L || run.yt.i < 0) { run.yt.at = 0; ytSavePos(true); toast('انتهى الفيديو'); return; }
  ytMarkDone();
}
function ytMarkDone() {
  if (!run || !run.yt || run.yt.i < 0) return;
  const s = S.sources[run.sourceId];
  const i = run.yt.i;
  const L = lessonsOf(s);
  if (!L || !L[i]) return;
  if (!L[i].d) updateLessons(s.id, (ls) => { ls[i].d = true; });
  run.doneMsg = { n: i + 1, until: Date.now() + 8000 };
  clearTimeout(ytMarkDone.t);
  ytMarkDone.t = setTimeout(() => { if (run && run.doneMsg && Date.now() >= run.doneMsg.until) { run.doneMsg = null; saveRun(); ytRedraw(); } }, 8200);
  ytGoTo(i, false);
}
function ytSkip() {
  if (!run || !run.yt || run.yt.i < 0) return;
  ytGoTo(run.yt.i, true);
}
// ينقل المشغّل للدرس التالي غير المكتمل، جاهزاً دون تشغيل
function ytGoTo(i, skip) {
  const L = lessonsOf(S.sources[run.sourceId]) || [];
  let j = L.findIndex((l, k) => k > i && !l.d);
  if (j < 0) j = L.findIndex((l, k) => !l.d && (!skip || k !== i));
  if (j < 0 && skip) { toast('لا يوجد درس بعده'); return; }
  ytSavePos(false);
  run.yt = j < 0 ? { i: -1, v: '', at: 0, all: true } : { i: j, v: L[j].v || '', at: 0 };
  ui.ytErr = '';
  saveRun();
  const s = S.sources[run.sourceId];
  if (s && !run.yt.all) put('sources', { ...s, pos: { v: run.yt.v, at: 0 } });
  ytRedraw();
}
function ytTimeUp() {
  if (!run || run.timeUp) return;
  ytSavePos(true);
  run.timeUp = true;
  if (!run.pausedAt) run.pausedAt = Date.now();
  try { if (yt && yt.player && yt.ready) yt.player.pauseVideo(); } catch (e) { /* */ }
  saveRun();
  ytRedraw();
}
function ytExtend() {
  if (!run) return;
  const now = Date.now();
  if (run.pausedAt) { run.pausedMs += now - run.pausedAt; run.pausedAt = null; }
  run.timeUp = false;
  run.planned = Math.ceil(elapsed(run)) + 600;
  saveRun();
  try { if (yt && yt.player && yt.ready) yt.player.playVideo(); } catch (e) { /* */ }
  ytRedraw();
}
// القوائم المحفوظة قبل هذا الإصدار: نجلب رقم كل فيديو مرة واحدة
function ytAttachIds(L, items) {
  const norm = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 140);
  const pool = new Map();
  items.forEach((x) => { if (!x || !x.v) return; const k = norm(x.t); if (!pool.has(k)) pool.set(k, []); pool.get(k).push(x); });
  const byIndex = L.length === items.length;
  return L.map((l, i) => {
    if (l.v) return { ...l };
    const arr = pool.get(norm(l.t));
    const hit = (arr && arr.shift()) || (byIndex ? items[i] : null);
    return hit && hit.v ? { ...l, v: hit.v } : { ...l };
  });
}
async function ytFetchIds(sid, list) {
  ui.ytPrep = { sid, state: 'loading' };
  let why = '';
  try {
    if (!READER) throw new Error('noreader');
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 30000);
    let res, j = {};
    try {
      res = await fetch(READER + '/?yt=playlist&id=' + encodeURIComponent(list), { signal: ctl.signal, cache: 'no-store' });
      j = await res.json().catch(() => ({}));
    } finally { clearTimeout(timer); }
    if (!res.ok || !Array.isArray(j.items)) throw new Error(j.error || 'http');
    if (!j.items.some((x) => x && x.v)) throw new Error('oldworker');
    const fresh = S.sources[sid];
    const L = lessonsOf(fresh);
    if (!L) throw new Error('nolessons');
    const lessons = ytAttachIds(L, j.items);
    if (!lessons.some((l) => l.v)) throw new Error('nomatch');
    put('sources', { ...fresh, lessons });
    ui.ytPrep = { sid, state: 'ok' };
  } catch (e) {
    why = String((e && e.message) || e);
    ui.ytPrep = { sid, state: 'fail', why };
  }
  ytRedraw();
}

function viewSession() {
  const s = S.sources[run.sourceId] || { name: 'جلسة تعلّم' };
  const plan = ytPlan(s);
  const prep = ui.ytPrep && ui.ytPrep.sid === s.id ? ui.ytPrep : null;
  if (plan && !(prep && prep.state === 'fail')) return viewPlayerSession(s, plan, prep);
  const url = safeUrl(s.url);
  const host = hostName(s.url);
  const where = s.kind === 'course' ? (host ? ' في ' + host : '') : ' في يوتيوب';
  const nx = nextLesson(s);
  return `<div class="session">
    <div class="col center" style="gap:6px"><div class="focus">${ic('moon', 18)}فعّلي وضع التركيز ليُسكت هاتفك</div></div>
    <h1>${esc(s.name)}</h1>
    ${nx ? `<div class="lesson-chip"><span>الدرس ${ar(nx.i + 1)}</span><b>${esc(lessonName(nx.l, nx.i))}</b><span>${lessonClock(nx.l.s)}</span></div>` : ''}
    <div class="ring-wrap">
      <svg class="ring" viewBox="0 0 260 260" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FCC0D4"/><stop offset="1" stop-color="#E2598B"/></linearGradient></defs>
        <circle cx="130" cy="130" r="110" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)" stroke-width="14"/>
        <circle id="arc" cx="130" cy="130" r="110" fill="none" stroke="url(#rg)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${RING_C.toFixed(1)}" stroke-dashoffset="0" transform="rotate(-90 130 130)"/></svg>
      <div class="col center" style="gap:4px"><span class="time" id="t-left" aria-live="off">--:--</span><span class="of">${run.open ? 'مضى من الجلسة الجانبية' : 'متبقية من ' + plural(Math.round(run.planned / 60), W_M)}</span><span class="paused-tag" id="t-paused"></span></div>
      ${obj('pink', 'hourglass', 60, 'top:0;left:-4px')}
    </div>
    ${url ? `<a class="btn white" href="${esc(url)}" target="_blank" rel="noopener" style="padding:0 22px;font-size:15px">افتحي ${s.kind === 'video' ? 'الفيديو' : 'الكورس'}${esc(where)} ${ic('ext', 18)}</a>` : ''}
    ${prep && prep.state === 'fail' ? `<p class="yt-note">${prep.why === 'oldworker' ? 'ليعمل الفيديو داخل «أثر»: حدّثي كود الوسيط في Cloudflare.' : 'تعذّر تجهيز الفيديو داخل «أثر» الآن، فافتحيه من الزر.'}</p>` : ''}
    <div class="controls">
      <button class="round-btn" id="pause-btn" data-act="pause" aria-label="${run.pausedAt ? 'استئناف' : 'إيقاف مؤقت'}">${ic(run.pausedAt ? 'play' : 'pause', 22)}</button>
      <button class="btn glass" data-act="end-early" style="height:56px;padding:0 28px">إنهاء الجلسة</button>
    </div>
  </div>`;
}
function tick() {
  if (ui.view !== 'session' || !run || run.state !== 'running') return;
  if (run.open) { openTick(); return; }
  const el = elapsed(run);
  const left = run.planned - el;
  if (left <= 0) { if (run.player && document.querySelector('.session.has-player')) ytTimeUp(); else finishRun('time'); return; }
  ytTick();
  const t = document.getElementById('t-left');
  if (t) t.textContent = clock(left);
  const arc = document.getElementById('arc');
  if (arc) arc.setAttribute('stroke-dashoffset', (RING_C * Math.min(1, el / run.planned)).toFixed(1));
  const p = document.getElementById('t-paused');
  if (p) p.textContent = run.pausedAt ? 'متوقفة مؤقتاً' : '';
}
setInterval(tick, 500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); else if (run && run.player && run.state === 'running') ytSavePos(true); });

function startRun(sourceId, minutes, side) {
  ui.endTicked = 0; ui.endLessonOff = false; ui.ytPrep = null; ui.ytErr = '';
  const now = Date.now();
  run = { id: uid(), sourceId, planned: side ? 0 : Math.round(minutes * 60), startedAt: now, pausedAt: null, pausedMs: 0, state: 'running' };
  if (side) { run.side = true; run.open = true; run.lastActive = now; }
  saveRun();
  go('session');
}
function finishRun(reason) {
  if (!run) return;
  if (run.player) { ytSavePos(true); run.timeUp = false; }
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
  put('sessions', { id: run.id, sourceId: run.sourceId, kind: src ? src.kind : 'course', seconds: sec, start: run.startedAt, day: dateKey(run.startedAt), ...(run.side ? { side: true } : {}) });
  saveRun();
  go('end');
}
function viewEnd() {
  const src = S.sources[run.sourceId] || { name: 'جلسة تعلّم', kind: 'course' };
  const sec = Math.round(elapsed(run));
  const today = dayStart(Date.now());
  const p = src.id ? progressOf(src) : { done: 0, total: 0 };
  const L = lessonsOf(src);
  const nx = nextLesson(src);
  const askDone = src.id && src.kind !== 'video' && src.status === 'active' && (L ? !nx : p.total && p.done >= p.total);
  const askLesson = L && nx && !ui.endLessonOff && !run.player ? `<section class="card done-card lesson-ask" style="align-self:stretch;text-align:right">
      <span style="font-size:13px;color:var(--muted)">${ui.endTicked ? 'أحسنتِ. والدرس الذي بعده؟' : 'هل أنهيتِ هذا الدرس؟'}</span>
      <b style="font-size:17px;line-height:1.5">${ar(nx.i + 1)}. ${esc(lessonName(nx.l, nx.i))}<span class="tclk">${lessonClock(nx.l.s)}</span></b>
      <div class="row"><button class="btn soft grow" data-act="end-lesson-no">${ui.endTicked ? 'لا، توقفتُ هنا' : 'ليس بعد'}</button><button class="btn purple grow" data-act="end-lesson" style="height:44px;font-size:14px">${ic('check', 18, 2.6)} نعم، أنهيتُه</button></div>
    </section>` : '';
  return `<main class="page no-nav" style="align-items:center;text-align:center;gap:12px;padding-top:calc(40px + env(safe-area-inset-top))">
    <span class="medal" aria-hidden="true" style="color:#fff">${ic('check', 44, 2.6)}</span>
    <h1 style="font-size:30px;font-weight:800;margin-top:6px">${run.reason === 'time' ? 'انتهى وقتك' : 'أنهيتِ الجلسة'}</h1>
    <p style="font-size:15px;line-height:1.7;color:var(--muted)">أُضيفت ${plural(Math.round(sec / 60), W_M)} إلى «${esc(src.name)}».</p>
    <div class="chips" style="justify-content:center;gap:8px"><span class="pill">اليوم <b>${dur(sumSec(today, addDays(today, 1)))}</b></span>${src.kind !== 'video' && src.id ? `<span class="pill">في الكورس <b>${L ? lessonsCount(p.doneCount, p.lessons) : dur(p.done)}</b></span>` : ''}</div>
    ${askLesson}
    ${askDone ? `<section class="card done-card" style="align-self:stretch;text-align:right"><b style="font-size:16px">${L ? 'أنهيتِ كل الدروس. هل أنهيتِ الكورس؟' : 'وصلتِ إلى نهاية مدة الكورس. هل أنهيتِه؟'}</b><div class="row"><button class="btn soft grow" data-act="not-done">ما زال فيه المزيد</button><button class="btn pink grow" data-act="mark-done" style="height:44px;font-size:14px">نعم، أنهيتُه</button></div></section>` : ''}
    <div class="col" style="align-self:stretch;margin-top:4px">
      <button class="btn outline" data-act="extend">${run.open ? 'أكملي المشاهدة' : 'أكملي 10 دقائق أخرى'}</button>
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
  const mine = works().filter((w) => w.sourceId === s.id).sort((a, b) => b.createdAt - a.createdAt);
  return `<main class="page no-nav" style="align-items:center;text-align:center;gap:16px;padding-top:calc(40px + env(safe-area-inset-top))">
    <span class="medal gold" aria-hidden="true" style="color:#fff">${ic('starf', 52)}</span>
    <div class="col center" style="gap:6px"><span style="font-size:13px;color:var(--muted)">أنهيتِ كورساً كاملاً</span><h1 style="font-size:30px;font-weight:800;line-height:1.35">${esc(s.name)}</h1><p style="font-size:14px;color:var(--muted)">شارة جديدة أُضيفت إلى صفحة تقدّمك.</p></div>
    <div class="tiles" style="grid-template-columns:repeat(3,minmax(0,1fr));align-self:stretch;gap:8px">
      <div class="card" style="padding:12px 6px"><div style="font-size:17px;font-weight:800;color:var(--purple-d)">${dur(sec)}</div><div style="font-size:12px;color:var(--muted)">مدة التعلّم</div></div>
      <div class="card" style="padding:12px 6px"><div style="font-size:17px;font-weight:800;color:var(--purple-d)">${plural(days, W_D)}</div><div style="font-size:12px;color:var(--muted)">أيام التعلّم</div></div>
      <div class="card" style="padding:12px 6px"><div style="font-size:17px;font-weight:800;color:var(--orange-d)">${mine.length ? plural(mine.length, W_A) : plural(count, W_S)}</div><div style="font-size:12px;color:var(--muted)">${mine.length ? 'في الاستوديو' : 'عدد الجلسات'}</div></div>
    </div>
    ${mine.length ? `<section class="col" style="align-self:stretch;text-align:right"><h2 style="font-size:17px;font-weight:800">ما صنعتِه في هذا الكورس</h2><div class="wgrid mini">${mine.slice(0, 6).map((w) => workCard(w, true)).join('')}</div></section>` : ''}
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
      ${p.total ? pbar(p.pct, true) + progMeta(p, true).replace('<div class="pmeta">', '<span class="pmeta" style="width:100%">').replace(/<\/div>$/, '</span>') : ''}
    </button>`;
  }
  const tabs = [['waiting', 'الانتظار'], ['tracks', 'المسارات'], ['videos', 'فيديوهات'], ['done', 'المكتملة']];
  const tabBar = `<div class="tabs" role="tablist" aria-label="أقسام المصادر">${tabs.map(([k, l]) => `<button role="tab" data-act="tab" data-tab="${k}" aria-selected="${ui.tab === k}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (ui.tab === 'waiting') {
    const list = sources().filter((s) => s.status === 'waiting').sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0));
    body = `<div class="note">${ic('lock', 16)}<span>${a ? 'لتبديل الكورس النشط، افتحي أي كورس هنا واضغطي «اجعليه النشط بدلاً من…».' : 'لا يوجد كورس نشط الآن. اختاري واحداً من القائمة.'}</span></div>`
      + (list.length ? list.map((s) => srcRow(s)).join('') : `<div class="card empty"><p>قائمة الانتظار فارغة. أضيفي كورساً أو قائمة تشغيل لتنتظر دورها.</p><button class="btn soft" data-act="add">أضيفي مصدراً</button></div>`);
  } else if (ui.tab === 'tracks') {
    const ts = tracks();
    body = ts.length ? ts.map((t) => {
      const list = sources().filter((s) => (s.track || '').trim() === t && s.kind !== 'video').sort((x, y) => (x.createdAt || 0) - (y.createdAt || 0));
      const tot = list.reduce((m, s) => m + (progressOf(s).total || (s.totalMin || 0) * 60), 0);
      const done = list.reduce((m, s) => m + Math.min(progressOf(s).done, progressOf(s).total || Infinity), 0);
      const st = { active: 'نشط', waiting: 'في الانتظار', done: 'مكتمل', archived: 'متروك' };
      return `<section class="card done-card">
        <div class="row" style="align-items:center;gap:12px">${gi('purple', 'layers', 48)}<div class="col" style="gap:2px"><h2 style="font-size:18px;font-weight:800">${esc(t)}</h2><span style="font-size:12px;color:var(--muted)">${plural(list.length, ['كورس واحد', 'كورسان', 'كورسات', 'كورساً'])}${tot ? ' · ' + dur(tot) : ''}</span></div></div>
        ${tot ? pbar((done / tot) * 100) + `<span style="font-size:12px;color:var(--muted)">${dur(done)} من المسار كله</span>` : ''}
        <ol class="tlist">${list.map((s, i) => `<li class="${s.status === 'active' ? 'on' : s.status === 'done' ? 'done' : ''}"><span class="n">${ar(i + 1)}</span><button class="nm" data-act="details" data-id="${esc(s.id)}" style="border:none;background:none;text-align:right;padding:0;color:inherit">${esc(s.name)}</button><span class="st">${st[s.status] || ''}${progressOf(s).total ? ' · ' + dur(progressOf(s).total) : ''}</span></li>`).join('')}</ol>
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
  else if (sh.type === 'lessons') inner = lessonsSheet(S.sources[sh.id]);
  else if (sh.type === 'grab') inner = grabSheet(sh);
  else if (sh.type === 'work') inner = workSheet(sh);
  else if (sh.type === 'workview') inner = workViewSheet(S.works[sh.id]);
  else if (sh.type === 'idea') inner = ideaSheet(sh);
  else if (sh.type === 'switch') inner = switchSheet(S.sources[sh.id]);
  else if (sh.type === 'doneask') inner = doneAskSheet(S.sources[sh.id], sh.auto);
  const label = { form: 'مصدر', details: 'تفاصيل', lessons: 'دروس الكورس', grab: 'دروس من صفحة الكورس', work: 'إضافة عمل', workview: 'عمل في الاستوديو', idea: 'فكرة مع أثر', switch: 'تبديل الكورس النشط', doneask: 'نقل إلى المكتملة' }[sh.type] || 'نافذة';
  return `<div class="overlay" data-act="overlay"><div class="sheet" role="dialog" aria-modal="true" aria-label="${label}">
    <button class="close" data-act="close-sheet" aria-label="إغلاق">${ic('x', 18, 2.4)}</button>${inner}</div></div>`;
}
const seg = (name, opts, val) => `<div class="seg" role="radiogroup">${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"${v === val ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
const shortName = (t, n) => { t = String(t || ''); return t.length > n ? t.slice(0, n - 1).trim() + '…' : t; };
function progLine(x) {
  const p = progressOf(x);
  return p.lessons ? lessonsCount(p.doneCount, p.lessons) : (p.done ? dur(p.done) : '');
}
function switchSheet(s) {
  const a = active();
  if (!s || !a) return '<p class="sub">لا يمكن التبديل الآن.</p>';
  const pl = progLine(a);
  return `<div class="col center confirm" style="gap:10px;padding:0 24px">
    <h2>تبدّلين الكورس النشط؟</h2>
    <p class="sub">«${esc(a.name)}» ترجع إلى الانتظار، وتقدّمها محفوظ${pl ? ': ' + esc(pl) : ''}.</p>
    <p class="sub">«${esc(s.name)}» يصبح كورسك النشط.</p></div>
    <div class="row"><button class="btn glass grow" data-act="details" data-id="${esc(s.id)}">إلغاء</button><button class="btn pink grow" data-act="switch-do" data-id="${esc(s.id)}">نعم، بدّليه</button></div>`;
}
function doneAskSheet(s, auto) {
  if (!s) return '<p class="sub">لم يعد هذا المصدر موجوداً.</p>';
  const pl = progLine(s);
  return `<div class="col center confirm" style="gap:10px;padding:0 24px">
    ${auto ? `<span class="done-ic">${ic('check', 30, 2.6)}</span><h2>أنهيتِ كل الدروس</h2><p class="sub">ننقل «${esc(s.name)}» إلى المكتملة؟</p>`
      : `<h2>تنقلينها إلى المكتملة؟</h2><p class="sub">«${esc(s.name)}»${pl ? ' · ' + esc(pl) : ''}</p>`}</div>
    <div class="row"><button class="btn glass grow" data-act="details" data-id="${esc(s.id)}">${auto ? 'ليس الآن' : 'إلغاء'}</button><button class="btn pink grow" data-act="done-do" data-id="${esc(s.id)}">نعم، إلى المكتملة</button></div>`;
}
// بعد ✓: إن اكتملت دروس قائمة تشغيل، نسأل عن نقلها إلى المكتملة
function askIfAllDone(s, wasAll) {
  if (!s || wasAll || s.kind !== 'playlist' || !['waiting', 'active'].includes(s.status)) return false;
  const L = lessonsOf(s);
  if (!L || !L.length || L.some((l) => !l.d)) return false;
  ui.sheet = { type: 'doneask', id: s.id, auto: true };
  return true;
}
const allDone = (x) => { const L = lessonsOf(x); return !!(L && L.length && L.every((l) => l.d)); };
function formSheet(sh) {
  const s = sh.id ? S.sources[sh.id] : null;
  const kind = s ? s.kind : (sh.kind || 'course');
  const h = s && s.kind !== 'video' && s.totalMin ? Math.floor(s.totalMin / 60) : '';
  const m = s && s.totalMin ? (s.kind === 'video' ? s.totalMin : s.totalMin % 60) : '';
  const L = s ? lessonsOf(s) : null;
  return `<form id="src-form" data-kind="${kind}" data-lessons="${L ? '1' : ''}" class="col" style="gap:14px" novalidate>
    <h2>${s ? 'تعديل المصدر' : 'إضافة مصدر'}</h2>
    <label class="fld"><span>الرابط (اختياري)</span><input name="url" inputmode="url" dir="ltr" autocomplete="off" placeholder="https://" value="${esc(s ? s.url : '')}"></label>
    ${s ? '' : lessonPicker('f', false)}
    ${s ? '' : `<div class="lp only-video"><button type="button" class="btn glass" data-act="read-video">${ic('play', 18)} اقرئي الاسم والمدة من الرابط</button><div class="result" id="v-result" role="status" hidden></div></div>`}
    <label class="fld"><span>الاسم</span><input name="name" autocomplete="off" placeholder="مثل: تصميم الإنفوجرافيك" value="${esc(s ? s.name : '')}"></label>
    <div class="fld"><span>النوع</span>${seg('kind', [['course', 'كورس منصة'], ['playlist', 'قائمة تشغيل'], ['video', 'فيديو مفرد']], kind)}</div>
    <div class="fld"><span>المدة الكلية</span><div class="dur"><input class="only-long" name="hours" inputmode="numeric" autocomplete="off" value="${ar(h)}" aria-label="الساعات"><em class="only-long">ساعة</em><input name="minutes" inputmode="numeric" autocomplete="off" value="${ar(m)}" aria-label="الدقائق"><em>دقيقة</em></div>
      <div class="dur-lessons" id="f-lsum">${L ? 'تُحسب من الدروس: ' + dur(sumLessons(L)) : ''}</div></div>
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
    const side = ytPlan(s) ? `<button class="btn pink" data-act="side-start" data-id="${esc(s.id)}">${ic('play', 20)} جلسة جانبية</button><p class="side-note">لا تغيّر الكورس النشط. الفيديو يعمل داخل «أثر».</p>` : '';
    const sw = a
      ? `<button class="btn white switch-btn" data-act="switch-ask" data-id="${esc(s.id)}">اجعليه النشط بدلاً من «${esc(shortName(a.name, 30))}»</button>`
      : `<button class="btn pink" data-act="activate" data-id="${esc(s.id)}">${s.kind === 'course' && s.bought === false ? 'اشتريته، اجعليه النشط' : 'اجعليه الكورس النشط'}</button>`;
    const leave = `<button class="btn glass${s.kind === 'playlist' ? ' grow' : ''}" data-act="archive" data-id="${esc(s.id)}">تركته بوعي</button>`;
    actions = side + sw + (s.kind === 'playlist'
      ? `<div class="row"><button class="btn glass grow" data-act="done-ask" data-id="${esc(s.id)}">أنهيتُها ${ic('check', 18, 2.6)}</button>${leave}</div>`
      : leave);
  } else if (s.status === 'library') {
    actions = `<button class="btn pink" data-act="video-start" data-id="${esc(s.id)}">ابدئي جلسة بهذا الفيديو</button>`;
  } else if (s.status === 'archived') {
    actions = `<button class="btn pink" data-act="restore" data-id="${esc(s.id)}">أعيديه للانتظار</button>`;
  } else if (s.status === 'done') {
    actions = `<p class="sub">اكتمل في ${esc(fShort(s.doneAt))}.</p>`;
  }
  const L = lessonsOf(s);
  const lessonsBtn = !L && s.kind !== 'video' && s.status !== 'deleted'
    ? `<button class="btn white" data-act="lessons-sheet" data-id="${esc(s.id)}">${ic('list', 20)} أضيفي دروس الكورس</button>` : '';
  return `<div class="col center" style="gap:6px;padding:0 30px"><span class="sub">${KIND[s.kind]?.label || ''}</span><h2>${esc(s.name)}</h2></div>
    <div class="info">
      <div class="chips">${s.track ? `<span class="chip glass">مسار: ${esc(s.track)}</span>` : ''}${s.goal ? `<span class="chip glass">الهدف: ${GOAL[s.goal]}</span>` : ''}${s.kind === 'course' && s.bought === false ? '<span class="chip glass">لم يُشترَ بعد</span>' : ''}</div>
      ${p.total && s.kind !== 'video' ? pbar(p.pct, true) + progMeta(p, true) : (s.totalMin ? `<span>المدة: ${dur(s.totalMin * 60)}</span>` : '')}
      ${L && s.kind !== 'video' && secFor(s.id) ? `<span style="font-size:12px;color:#EADCF3">وقت جلساتك فيه: ${dur(secFor(s.id))}</span>` : ''}
    </div>
    ${actions}${lessonsBtn}
    ${L && s.kind !== 'video' ? lessonsList(s) : ''}
    ${linkBtn}
    <div class="row"><button class="btn glass grow" data-act="edit" data-id="${esc(s.id)}">${ic('edit', 18)} تعديل</button><button class="btn glass grow" data-act="delete" data-id="${esc(s.id)}">حذف</button></div>`;
}

// قائمة الدروس مع علامات ✓ التي تضعها بنفسها
function lessonsList(s) {
  const L = lessonsOf(s);
  const p = progressOf(s);
  const nx = nextLesson(s);
  const ask = ui.sheet && ui.sheet.askUpTo;
  const rows = L.map((l, i) => {
    const isNext = nx && nx.i === i;
    const row = `<button class="lesson${l.d ? ' done' : ''}${isNext ? ' next' : ''}" data-act="lesson" data-id="${esc(s.id)}" data-i="${i}" aria-pressed="${l.d ? 'true' : 'false'}">
      <span class="bx" aria-hidden="true">${l.d ? ic('check', 15, 3) : ''}</span>
      <span class="lt"><span class="ln">${ar(i + 1)}</span>${esc(lessonName(l, i))}${isNext ? '<em> · التالي</em>' : ''}</span>
      <span class="ld">${lessonClock(l.s)}</span></button>`;
    const askRow = ask === i ? `<div class="ask-prev" role="status"><span>هل شاهدتِ الدروس التي قبله أيضاً؟</span>
      <div class="row"><button class="btn soft grow" data-act="ask-prev-no">لا</button><button class="btn purple grow" data-act="lessons-upto" data-id="${esc(s.id)}" data-i="${i}" style="height:44px;font-size:14px">نعم، علّميها كلها</button></div></div>` : '';
    return row + askRow;
  }).join('');
  return `<section class="lessons" aria-label="دروس الكورس">
    <div class="lessons-head"><span class="col" style="gap:0"><b>الدروس</b><span>${lessonsCount(p.doneCount, p.lessons)} · اضغطي الدرس لتضعي ✓</span></span>
      <span class="lessons-links">${nx ? '<button class="link" data-act="jump-next">الدرس التالي</button>' : ''}<button class="link" data-act="lessons-sheet" data-id="${esc(s.id)}">تحديث القائمة</button></span></div>
    <div class="lessons-box" tabindex="0" aria-label="قائمة الدروس، اسحبي داخلها للأسفل">${rows}</div></section>`;
}

// نافذة إضافة الدروس: قراءة من الرابط، أو لصق القائمة
function lessonsSheet(s) {
  if (!s) return '<p class="sub">لم يعد هذا المصدر موجوداً.</p>';
  const had = lessonsOf(s);
  return `<div class="col center" style="gap:6px;padding:0 30px"><h2>${had ? 'تحديث دروس الكورس' : 'أضيفي دروس الكورس'}</h2><span class="sub">${esc(s.name)}</span></div>
    <label class="fld"><span>رابط صفحة الكورس</span><input id="ls-url" inputmode="url" dir="ltr" autocomplete="off" placeholder="https://" value="${esc(s.url || '')}"></label>
    ${lessonPicker('ls', true)}
    ${had ? '<p class="sub">علامات ✓ التي وضعتِها تبقى على الدروس نفسها.</p>' : ''}
    <div class="row"><button type="button" class="btn glass grow" data-act="close-sheet">إلغاء</button><button type="button" class="btn pink grow2" data-act="save-lessons" disabled>احفظي الدروس</button></div>
    ${had ? `<button type="button" class="link" data-act="clear-lessons" data-id="${esc(s.id)}" style="color:#FCE3EC;align-self:center">احذفي قائمة الدروس وارجعي للمدة فقط</button>` : ''}`;
}
function lessonPicker(scope, main) {
  return `<div class="lp${scope === 'f' ? ' only-long' : ''}">
    <button type="button" class="btn ${main ? 'pink' : 'glass'}" data-act="read-link" data-scope="${scope}">${ic('link', 18)} اقرئي الدروس من الرابط</button>
    <div class="result" id="${scope}-result" role="status" hidden></div>
    <details class="paste" id="${scope}-paste-box"><summary>أو الصقي قائمة الدروس بنفسك</summary>
      <div class="col" style="margin-top:10px">
        <span class="sub" style="text-align:right">انسخي قائمة الدروس من صفحة الكورس والصقيها هنا، أو اكتبي كل درس في سطر ومعه مدته.</span>
        <textarea id="${scope}-paste" dir="auto" aria-label="قائمة الدروس" placeholder="01: مقدمة عن الدورة 7:16&#10;02: البرامج والتقنيات 3:49"></textarea>
        <button type="button" class="btn glass" data-act="parse-paste" data-scope="${scope}">استخرجي الدروس</button>
      </div></details>
  </div>`;
}

/* ---------- تقدّمي ---------- */
function viewProgress() {
  const m0 = ui.month;
  const first = new Date(m0);
  const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 1) % 7;
  const byDay = {};
  sessions().forEach((s) => { const k = dateKey(s.start); (byDay[k] = byDay[k] || new Set()).add(s.kind === 'course' ? 'p' : 'y'); });
  works().forEach((w) => { const k = dateKey(w.createdAt); (byDay[k] = byDay[k] || new Set()).add('a'); });
  const todayK = dateKey(Date.now());
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<div class="cal-day empty"></div>';
  for (let d = 1; d <= daysIn; d++) {
    const t = new Date(first.getFullYear(), first.getMonth(), d).getTime();
    const k = dateKey(t);
    const set = byDay[k];
    cells += `<div class="cal-day${set ? ' on' : ''}${k === todayK ? ' today' : ''}"><span>${ar(d)}</span><span class="dots">${set && set.has('p') ? '<i style="background:#723F91"></i>' : ''}${set && set.has('y') ? '<i style="background:#E2598B"></i>' : ''}${set && set.has('a') ? '<i style="background:#F2A65A"></i>' : ''}</span></div>`;
  }
  const nextDisabled = monthStart(Date.now()) <= m0;
  const cal = `<section class="card cal">
    <div class="cal-head"><button data-act="month-prev" aria-label="الشهر السابق">${ic('chevR', 18, 2.2)}</button><h2>${esc(F_MONTH.format(m0))}</h2><button data-act="month-next" aria-label="الشهر التالي"${nextDisabled ? ' disabled style="opacity:.35"' : ''}>${ic('chev', 18, 2.2)}</button></div>
    <div class="cal-grid">${['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'].map((x) => `<span class="cal-wd">${x}</span>`).join('')}</div>
    <div class="cal-grid">${cells}</div>
    <div class="legend"><span><i style="background:#723F91"></i>كورس منصة</span><span><i style="background:#E2598B"></i>يوتيوب</span><span><i style="background:#F2A65A"></i>تطبيق عملي</span><span><i style="background:#F6F2F9;border:1px solid #E2D5EA;border-radius:3px"></i>راحة</span></div>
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
    const na = worksIn(ws, we);
    if (sec > 0 || na > 0) rows.push(`<div class="card lrow"><span class="main"><span class="t">${i === 0 ? 'هذا الأسبوع' : esc(fShort(ws) + ' – ' + fShort(addDays(we, -1)))}</span><span class="m">${dur(sec)} · ${plural(daysWith(ws, we), W_D)}${na ? ' · ' + plural(na, W_A) : ''}</span></span></div>`);
    ws = addDays(ws, -7);
  }
  const weeks = `<section class="col"><h2 style="font-size:18px;font-weight:800">الملخصات الأسبوعية</h2>${rows.length ? rows.join('') : '<p class="note" style="padding:0">تظهر هنا ملخصات أسابيعك بعد أول جلسة.</p>'}</section>`;
  return `<main class="page">${pageTop('تقدّمي', hoursWord(totalSec()) + ' تعلّم منذ البداية')}${cal}${badges}${weeks}</main>${nav('progress')}`;
}

/* ---------- الاستوديو ---------- */
function workCard(w, small) {
  const src = S.sources[w.sourceId];
  const im = (id, alt) => `<img data-img="${esc(id || '')}" alt="${alt}" loading="lazy">`;
  const art = w.kind === 'pair'
    ? `<span class="wimg pair"><span class="ph">${im(w.imgs && w.imgs.b, 'قبل')}<span class="wtag">قبل</span></span><span class="ph after">${im(w.imgs && w.imgs.a, 'بعد')}<span class="wtag after">بعد</span></span><span class="swap" aria-hidden="true">${ic('swap', 14, 2.4)}</span></span>`
    : `<span class="wimg"><span class="ph">${im(w.imgs && w.imgs.s, 'صورة التصميم')}<span class="wtag">صورة</span></span></span>`;
  return `<button class="card wcard${small ? ' small' : ''}" data-act="work-view" data-id="${esc(w.id)}" aria-label="${w.kind === 'pair' ? 'قبل وبعد' : 'تصميم'}${src ? ' من ' + esc(src.name) : ''}، ${esc(fShort(w.createdAt))}">${art}
    ${small ? '' : w.idea && w.idea.t
      ? `<span class="wmeta"><span class="t">${esc(w.idea.t)}</span><span class="m">${src ? esc(src.name) + ' · ' : ''}${esc(fShort(w.createdAt))}</span></span>`
      : `<span class="wmeta"><span class="t">${src ? esc(src.name) : 'بدون كورس'}</span><span class="m">${esc(fShort(w.createdAt))}</span></span>`}</button>`;
}
function viewStudio() {
  const all = works().sort((a, b) => b.createdAt - a.createdAt);
  const counts = {};
  all.forEach((w) => { counts[w.sourceId || ''] = (counts[w.sourceId || ''] || 0) + 1; });
  const f = ui.studioFilter && counts[ui.studioFilter] ? ui.studioFilter : 'all';
  const chips = all.length ? `<div class="fchips" role="tablist" aria-label="تصنيف الأعمال">
    <button role="tab" aria-selected="${f === 'all'}" class="fchip${f === 'all' ? ' on' : ''}" data-act="studio-filter" data-id="all">الكل · ${all.length}</button>
    ${Object.keys(counts).map((id) => `<button role="tab" aria-selected="${f === id}" class="fchip${f === id ? ' on' : ''}" data-act="studio-filter" data-id="${esc(id)}">${id && S.sources[id] ? esc(S.sources[id].name) : 'بدون كورس'} · ${counts[id]}</button>`).join('')}
  </div>` : '';
  const list = f === 'all' ? all : all.filter((w) => (w.sourceId || '') === f);
  const grid = all.length ? `<section class="wgrid">${list.map((w) => workCard(w)).join('')}</section>`
    : `<div class="card empty">${gi('orange', 'image', 48)}<p>هنا يُحفظ كل ما تصنعينه مما تتعلّمينه: تصميم واحد، أو «قبل وبعد».</p><button class="btn soft" data-act="work-add">أضيفي أول عمل</button></div>`;
  return `<main class="page">${pageTop('الاستوديو', 'ما صنعتِه مما تعلمتِه', 'work-add', 'إضافة عمل')}${chips}${grid}</main>${nav('studio')}`;
}
function newWorkSheet() {
  const c = studioCourse();
  return { type: 'work', kind: 'single', sourceId: c ? c.id : '', imgs: {}, err: '', busy: '' };
}
function workSheet(sh) {
  const opts = sources().filter((x) => x.status !== 'deleted')
    .sort((a, b) => (a.status === 'active' ? -1 : 0) - (b.status === 'active' ? -1 : 0) || (b.activatedAt || b.createdAt || 0) - (a.activatedAt || a.createdAt || 0));
  const slot = (k, t, sub) => {
    const d = sh.imgs[k];
    return `<label class="wslot${d ? ' has' : ''}${k === 'a' ? ' after' : ''}">${d ? `<img src="${d}" alt="">` : ''}
      <span class="wslot-c">${sh.busy === k ? '<span class="spin" aria-hidden="true"></span>' : ic(d ? 'image' : 'upload', 24)}<b>${t}</b><em>${sh.busy === k ? 'أجهّز الصورة…' : d ? 'اضغطي لتغييرها' : sub}</em></span>
      <input type="file" accept="image/*" data-slot="${k}" aria-label="${t}"></label>`;
  };
  return `<div class="col center" style="gap:6px;padding:0 30px"><h2>أضيفي عملك</h2>
      <label class="wsrc"><span>من</span><select id="work-src" aria-label="من أي كورس؟">
        ${opts.map((x) => `<option value="${esc(x.id)}"${x.id === sh.sourceId ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}
        <option value=""${!sh.sourceId ? ' selected' : ''}>بدون كورس</option></select></label></div>
    ${sh.idea ? `<div class="idea-card"><span class="ik">${ic('bulb', 16)} الفكرة</span><b>${esc(sh.idea.t)}</b>${sh.idea.x ? `<p>${esc(sh.idea.x).replace(/\n/g, '<br>')}</p>` : ''}
      <div class="row"><button type="button" class="link" data-act="idea-open">ناقشيها</button><button type="button" class="link" data-act="idea-clear">احذفي الفكرة</button></div></div>`
      : `<button type="button" class="btn glass idea-btn" data-act="idea-open">${ic('bulb', 20)} اقترحي عليّ فكرة</button>`}
    ${seg('work-kind', [['single', 'صورة تصميم'], ['pair', 'قبل وبعد']], sh.kind)}
    <div class="wslots${sh.kind === 'pair' ? ' pair' : ''}">${sh.kind === 'pair' ? slot('b', 'قبل', 'التصميم القديم') + slot('a', 'بعد', 'بما تعلمتِه') : slot('s', 'صورة التصميم', 'اختاري صورة من جهازك')}</div>
    <p class="err" role="alert">${esc(sh.err || '')}</p>
    <div class="row"><button type="button" class="btn glass grow" data-act="close-sheet">إلغاء</button><button type="button" class="btn pink grow2" data-act="work-save"${sh.busy ? ' disabled' : ''}>احفظي في الاستوديو</button></div>`;
}
function workViewSheet(w) {
  if (!w || w.deleted) return '<p class="sub">لم يعد هذا العمل موجوداً.</p>';
  const src = S.sources[w.sourceId];
  const fig = (id, cap, cls) => `<figure class="ph${cls ? ' ' + cls : ''}"><img data-img="${esc(id || '')}" alt="${cap || 'صورة التصميم'}">${cap ? `<figcaption class="wtag${cls ? ' ' + cls : ''}">${cap}</figcaption>` : ''}</figure>`;
  return `<div class="col center" style="gap:6px;padding:0 30px"><span class="sub">${src ? esc(src.name) : 'بدون كورس'} · ${esc(fShort(w.createdAt))}</span><h2>${w.kind === 'pair' ? 'قبل وبعد' : 'عملك'}</h2></div>
    <div class="wview${w.kind === 'pair' ? ' pair' : ''}">${w.kind === 'pair' ? fig(w.imgs && w.imgs.b, 'قبل') + fig(w.imgs && w.imgs.a, 'بعد', 'after') : fig(w.imgs && w.imgs.s)}</div>
    ${w.idea && w.idea.t ? `<div class="idea-card"><span class="ik">${ic('bulb', 16)} الفكرة</span><b>${esc(w.idea.t)}</b>${w.idea.x ? `<p>${esc(w.idea.x).replace(/\n/g, '<br>')}</p>` : ''}</div>` : ''}
    <div class="row"><button type="button" class="btn glass grow" data-act="work-delete" data-id="${esc(w.id)}">حذف</button><button type="button" class="btn white grow" data-act="close-sheet">إغلاق</button></div>`;
}
async function onWorkFile(input) {
  const sh = ui.sheet;
  const file = input.files && input.files[0];
  if (!sh || sh.type !== 'work' || !file) return;
  const k = input.dataset.slot;
  sh.busy = k; sh.err = ''; render();
  let d = null;
  try { d = await compressImage(file); } catch (e) { d = null; }
  if (ui.sheet !== sh) return;
  sh.busy = '';
  if (d) sh.imgs[k] = d; else sh.err = 'تعذّرت قراءة هذه الصورة. جرّبي صورة أخرى (JPG أو PNG).';
  render();
}
async function saveWork() {
  const sh = ui.sheet;
  if (!sh || sh.type !== 'work' || sh.busy) return;
  const need = sh.kind === 'pair' ? ['b', 'a'] : ['s'];
  if (need.some((k) => !sh.imgs[k])) { sh.err = sh.kind === 'pair' ? 'أضيفي صورة «قبل» وصورة «بعد»' : 'أضيفي صورة التصميم'; render(); return; }
  const id = uid();
  const imgs = {};
  let localOk = true;
  for (const k of need) {
    const iid = id + '_' + k;
    imgs[k] = iid;
    imgCache.set(iid, sh.imgs[k]);
    try { await IDB.set(iid, sh.imgs[k]); } catch (e) { localOk = false; }
    pushImage(iid, sh.imgs[k]);
  }
  const now = Date.now();
  put('works', { id, sourceId: sh.sourceId || '', kind: sh.kind, imgs, createdAt: now, day: dateKey(now), idea: sh.idea ? { t: String(sh.idea.t || '').slice(0, 80), x: String(sh.idea.x || '').slice(0, 1200) } : null });
  ui.sheet = null;
  ui.studioFilter = 'all';
  go('studio');
  toast(localOk || syncUser ? 'حُفظ في الاستوديو' : 'حُفظ، لكن الصورة لن تبقى بعد إغلاق التطبيق. سجّلي الدخول لحفظها');
}
function deleteWork(id) {
  const w = S.works[id];
  if (!w) return;
  if (!confirm('حذف هذا العمل من الاستوديو؟')) return;
  Object.values(w.imgs || {}).forEach((iid) => {
    imgCache.delete(iid);
    IDB.del(iid).catch(() => {});
    if (sync && syncUser) sync.deleteImage(iid).catch(() => {});
    delete pushedImg[iid];
  });
  savePushedImg();
  put('works', { ...w, deleted: true, imgs: {} });
  ui.sheet = null;
  render();
  toast('حُذف العمل');
}

/* ---------- نقاش الأفكار ---------- */
const aboutMe = () => (S.profile && S.profile.me && S.profile.me.about) || '';
const IDEA_FIRST = 'اقترح عليّ فكرة تطبيق صغيرة من هذا الكورس.';
const IDEA_CHIPS = [
  ['أبسط', 'اجعلها أبسط وأقصر.'],
  ['أصعب', 'اجعلها أصعب قليلاً لتتحداني.'],
  ['منتج آخر', 'الفكرة نفسها، لكن لمنتج أو عميل مختلف.'],
  ['كيف أبدأ؟', 'كيف أبدأ؟ اكتب الخطوات باختصار.'],
  ['فكرة مختلفة', 'أعطني فكرة مختلفة تماماً.']
];
// عنوان الفكرة: السطر الأول إن كان قصيراً
function ideaParts(text) {
  const lines = String(text || '').replace(/\*\*/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
  const raw = lines[0] || '';
  // سطر يبدأ برقم خطوة أو نقطة ليس عنواناً (مثل ردّ «كيف أبدأ؟»)
  const listy = /^(\d+\s*[.)\-]|[-•*])\s*/.test(raw);
  const first = raw.replace(/^[#\s«»"]+|[«»":]+$/g, '').trim();
  const isTitle = !listy && first && first.length <= 60 && lines.length > 1;
  return { t: isTitle ? first : '', x: (isTitle ? lines.slice(1) : lines).join('\n') };
}
function ideaHtml(text) {
  const { t, x } = ideaParts(text);
  const body = esc(x).replace(/\*/g, '')
    .split('\n').map((l) => l.replace(/^\s*[-•]\s+/, '• ')).join('<br>');
  return (t ? `<b class="ititle">${esc(t)}</b>` : '') + body;
}
function ideaContext(sid) {
  const s = S.sources[sid];
  const L = lessonsOf(s);
  const nx = nextLesson(s);
  const recent = works().filter((w) => w.idea && w.idea.t).sort((a, b) => a.createdAt - b.createdAt).slice(-6).map((w) => w.idea.t);
  return {
    course: s ? s.name : '',
    done: L ? L.filter((l) => l.d).slice(-5).map((l) => l.t) : [],
    next: nx ? nx.l.t : '',
    goal: s && s.goal === 'brand' ? 'brand' : 'clients',
    about: aboutMe(),
    recent
  };
}
function openIdea() {
  const back = ui.sheet;
  if (!back || back.type !== 'work') return;
  if (!back.ideaChat || back.ideaChat.sourceId !== back.sourceId) back.ideaChat = { type: 'idea', back, sourceId: back.sourceId, msgs: [], busy: false, err: '' };
  ui.sheet = back.ideaChat;
  render();
  if (!ui.sheet.msgs.length) askIdea(IDEA_FIRST, '', true);
}
async function askIdea(text, label, hidden) {
  const sh = ui.sheet;
  if (!sh || sh.type !== 'idea' || sh.busy) return;
  if (text) sh.msgs.push({ role: 'user', content: text, label: label || '', hidden: !!hidden });
  const lastUser = [...sh.msgs].reverse().find((m) => m.role === 'user');
  if (!lastUser) return;
  sh.busy = true; sh.err = ''; sh.code = '';
  render();
  let msg = '', code = '';
  try {
    if (!READER) throw { msg: 'الوسيط غير مفعّل.' };
    if (navigator.onLine === false) throw { msg: 'لا يوجد اتصال بالإنترنت' };
    const ctx = ideaContext(sh.sourceId);
    sh.msgs.filter((m) => m.role === 'assistant').forEach((m) => { const t = ideaParts(m.content).t; if (t) ctx.recent.push(t); });
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 60000);
    let res, j = {};
    try {
      res = await fetch(READER + '/?ai=idea', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ctx, messages: sh.msgs.map((m) => ({ role: m.role, content: m.content })) }), signal: ctl.signal });
      j = await res.json().catch(() => ({}));
    } catch (e) { throw { msg: 'تعذّر الوصول إلى الوسيط. تأكدي من الإنترنت وحاولي مرة أخرى.' }; }
    finally { clearTimeout(timer); }
    if (!res.ok || !j.text) {
      const e = j.error || '';
      throw { code: [res.status, e, j.detail].filter(Boolean).join(' · ').slice(0, 300), msg: e === 'noai' ? 'أضيفي «Workers AI» إلى الوسيط في Cloudflare أولاً (خطوة الإعداد).'
        : e === 'quota' ? 'انتهت أفكار اليوم المجانية. جرّبي غداً.'
        : res.status === 400 && !e ? 'الوسيط يحتاج تحديث كوده في Cloudflare حتى يناقش الأفكار.'
        : 'لم يردّ الذكاء الاصطناعي الآن. حاولي مرة أخرى بعد قليل.' };
    }
    sh.msgs.push({ role: 'assistant', content: j.text });
  } catch (e) {
    msg = (e && e.msg) || 'حدث خطأ. حاولي مرة أخرى.';
    code = (e && e.code) || '';
  }
  sh.busy = false;
  sh.err = msg;
  sh.code = code;
  if (ui.sheet === sh) render();
}
function lastIdea(sh) {
  const as = sh.msgs.filter((m) => m.role === 'assistant');
  for (let i = as.length - 1; i >= 0; i--) { const p = ideaParts(as[i].content); if (p.t) return p; }
  if (!as.length) return null;
  const p = ideaParts(as[as.length - 1].content);
  return { t: p.x.split(/\s+/).slice(0, 6).join(' '), x: p.x };
}
function ideaSheet(sh) {
  const src = S.sources[sh.sourceId];
  const bubbles = sh.msgs.filter((m) => !m.hidden).map((m) => m.role === 'assistant'
    ? `<div class="bub ai">${ideaHtml(m.content)}</div>`
    : `<div class="bub me">${esc(m.label || m.content)}</div>`).join('');
  const has = sh.msgs.some((m) => m.role === 'assistant');
  return `<div class="col center" style="gap:4px;padding:0 30px"><h2>فكرة مع «أثر»</h2><span class="sub">${src ? 'من «' + esc(src.name) + '»' : 'بلا كورس محدد'}</span></div>
    <div class="chat" aria-live="polite">${bubbles}${sh.busy ? '<div class="bub ai typing"><span class="spin dark" aria-hidden="true"></span> أفكّر…</div>' : ''}</div>
    ${sh.err ? `<div class="result"><span class="bad">${esc(sh.err)}</span>${sh.code ? `<span class="err-code" dir="ltr">${esc(sh.code)}</span>` : ''}<button type="button" class="btn glass" data-act="idea-retry">حاولي مرة أخرى</button></div>` : ''}
    ${has ? `<div class="qchips">${IDEA_CHIPS.map(([l], i) => `<button type="button" class="c" data-act="idea-chip" data-i="${i}"${sh.busy ? ' disabled' : ''}>${l}</button>`).join('')}</div>` : ''}
    <form class="chat-in" id="idea-form" autocomplete="off"><input id="idea-input" placeholder="اكتبي ردّك…" aria-label="ردّك على الفكرة" maxlength="500"${sh.busy ? ' disabled' : ''}><button type="submit" class="send" aria-label="إرسال"${sh.busy ? ' disabled' : ''}>${ic('send', 20, 2.2)}</button></form>
    <div class="row"><button type="button" class="btn glass grow" data-act="close-sheet">رجوع</button><button type="button" class="btn pink grow2" data-act="idea-accept"${has && !sh.busy ? '' : ' disabled'}>اعتمدي هذه الفكرة</button></div>`;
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
    <section class="card set-card"><div class="row" style="align-items:center;gap:12px">${gi('orange', 'list', 42)}<h2>الدروس</h2></div>
      <div class="set-row"><span class="tx"><b>قراءة الدروس من رابط الكورس</b><span>${READER ? 'تعمل مع صفحات الكورسات المفتوحة للجميع. إن كانت الدروس خلف تسجيل الدخول، انسخيها والصقيها.' : 'تحتاج وسيط Cloudflare في config.js. إلى ذلك الحين يمكنك لصق قائمة الدروس.'}</span></span><span class="tag${READER ? '' : ' warn'}">${READER ? 'مفعّلة' : 'غير مفعّلة'}</span></div>
      <div class="set-row"><span class="tx"><b>زر «أثر» في المفضلة</b><span>تضعينه مرة واحدة في مفضلة Safari أو كروم. على صفحة أي كورس اضغطيه، حتى لو كانت الدروس خلف تسجيل الدخول، فتصل دروسه إلى «أثر».</span></span></div>
      <button class="btn soft" data-act="copy-bookmarklet">${ic('link', 18)} انسخي كود الزر</button>
      <textarea id="bm-code" class="bm-code" readonly hidden aria-label="كود الزر"></textarea>
      <details class="how"><summary>طريقة إضافته</summary><ol>
        <li>اضغطي «انسخي كود الزر».</li>
        <li>في Safari: من زر المشاركة اختاري «إضافة إشارة مرجعية»، وسمّيها «أثر · الدروس»، واحفظيها في «المفضلة».</li>
        <li>افتحي الإشارات المرجعية، واضغطي مطوّلاً على «أثر · الدروس» ثم «تعديل»، وامسحي العنوان والصقي الكود مكانه.</li>
        <li>على صفحة أي كورس: اضغطي شريط العنوان، ثم «أثر · الدروس» من المفضلة.</li>
      </ol></details>
      <div class="set-row"><span class="tx"><b>قوائم تشغيل يوتيوب</b><span>تُقرأ فيديوهاتها ومددها عبر الوسيط بمفتاح Google المجاني.</span></span><span class="tag${READER ? '' : ' warn'}">${READER ? 'مفعّلة' : 'غير مفعّلة'}</span></div>
    </section>
    <section class="card set-card"><div class="row" style="align-items:center;gap:12px">${gi('purple', 'bulb', 42)}<h2>اقتراح الأفكار</h2></div>
      <label class="set-fld"><b>عن عملي</b><span>سطر يُرسل مع كل نقاش، لتأتي الأفكار قريبة من عملك الحقيقي.</span>
        <textarea id="about-me" rows="3" maxlength="400" placeholder="مثال: أصمم منشورات لمتاجر المنتجات في الخليج">${esc(aboutMe())}</textarea></label>
      <button class="btn soft" data-act="save-about">احفظي</button>
      <div class="set-row"><span class="tx"><b>الذكاء الاصطناعي</b><span>نموذج Gemma من Google يعمل داخل وسيطك في Cloudflare، مجاناً بحدّ يومي. يُرسل له اسم الكورس وعناوين الدروس وهذا السطر فقط.</span></span><span class="tag${READER ? '' : ' warn'}">${READER ? 'مفعّل' : 'غير مفعّل'}</span></div>
    </section>
    <section class="card set-card"><div class="row" style="align-items:center;gap:12px">${gi('pink', 'moon', 42)}<h2>وضع التركيز</h2></div>
      <div class="set-row"><span class="tx"><b>عند بدء الجلسة</b><span>فعّليه من مركز التحكم في الآيباد أو الآيفون. إن كان خيار «المشاركة بين الأجهزة» مفعّلاً في إعدادات التركيز، يُسكت هاتفك معه.</span></span></div>
      <div class="set-row"><span class="tx"><b>العملاء المسموح لهم</b><span>تحددينهم مرة واحدة من إعدادات وضع التركيز في جهازك.</span></span></div>
    </section>
    <section class="card set-card"><div class="row" style="align-items:center;gap:12px">${gi('orange', 'bell', 42)}<h2>الرسائل</h2></div>
      <div class="set-row"><span class="tx"><b>الملخص الأسبوعي</b><span>يظهر في صفحة اليوم يومي السبت والأحد، بلا إشعارات.</span></span><span class="tag">مفعّل</span></div>
      <div class="set-row"><span class="tx"><b>رسالة العودة بعد يومين</b><span>تحتاج خادماً يرسل الإشعار، فتأتي في إصدار لاحق. شاشة العودة نفسها تعمل الآن.</span></span><span class="tag warn">لاحقاً</span></div>
    </section>
    <section class="card set-card"><div class="row" style="align-items:center;gap:12px">${gi('lilac', 'save', 42)}<h2>نسخة احتياطية</h2></div>
      <div class="set-row"><span class="tx"><b>احفظي نسخة من بياناتك</b><span>ملف تحتفظين به، وتسترجعينه على أي جهاز. الاسترجاع يدمج النسخة مع بياناتك ولا يحذف شيئاً.</span></span></div>
      <div class="row"><button class="btn soft grow" data-act="export">حفظ نسخة</button><label class="btn soft grow" style="cursor:pointer">استرجاع نسخة<input type="file" accept="application/json,.json" data-act="import" class="sr-only"></label></div>
    </section>
    <p style="text-align:center;font-size:12px;color:var(--muted)">أثر · الإصدار ${VERSION}</p>
  </main>`;
}

function viewLogin() {
  return `<main class="page no-nav">
    <header class="top" style="justify-content:flex-start"><button class="icon-btn" data-act="go" data-view="settings" aria-label="رجوع">${ic('chevR', 20, 2.2)}</button><h1 style="font-size:28px;font-weight:800">تسجيل الدخول</h1></header>
    <div class="login"><form id="login-form" class="sheet" style="border-radius:32px;max-height:none" novalidate>
      <h2>المزامنة بين أجهزتك</h2>
      <p class="sub">استخدمي البريد وكلمة المرور نفسيهما على الآيباد واللابتوب والآيفون. أول مرة اضغطي «إنشاء حساب».</p>
      <label class="fld"><span>البريد</span><input type="email" name="email" dir="ltr" autocomplete="email" inputmode="email"></label>
      <label class="fld"><span>كلمة المرور (6 أحرف على الأقل)</span><input type="password" name="pass" dir="ltr" autocomplete="current-password"></label>
      <p class="err" role="alert">${esc(ui.loginErr)}</p>
      <div class="row"><button type="submit" class="btn glass grow" data-mode="up"${ui.busy ? ' disabled' : ''}>إنشاء حساب</button><button type="submit" class="btn pink grow2" data-mode="in"${ui.busy ? ' disabled' : ''}>تسجيل الدخول</button></div>
      <button type="button" class="link" data-act="reset" style="color:#FCE3EC;align-self:center">نسيتُ كلمة المرور</button>
    </form></div>
  </main>`;
}

/* ---------------- قراءة الدروس ---------------- */
// تحويل الأرقام العربية والفارسية إلى أرقام لاتينية ليفهمها المحلّل
const normDigits = (t) => String(t || '')
  .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)))
  .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
const DUR_RE = /(^|[^\d:/.\-])(\d{1,2}):([0-5]\d)(?::([0-5]\d))?(?![\d:])/g;
const EDGE_WORDS = /^(?:معاينة|مجاني|مجاناً|مجانا|مقفل|مغلق|مشاهدة|شاهد|preview|free|locked|watch|دقيقة|دقائق|ساعة|min|mins|minutes|sec)(?:\s+|$)|(?:\s+|^)(?:معاينة|مجاني|مجاناً|مجانا|مقفل|مغلق|مشاهدة|preview|free|locked|دقيقة|دقائق|min|mins|minutes)$/i;

function cleanTitle(seg, far) {
  let t = seg.replace(/\s+/g, ' ').trim();
  // علامة رقم الدرس مثل «01:» أو «الدرس 3 -»: نأخذ النص الذي بعدها
  const mark = /(?:^|\s)(?:الدرس|درس|المحاضرة|محاضرة|lesson|lecture|#)?\s*\d{1,3}\s*[:.)\-–—|]\s+(?=\S)/gi;
  let cut = -1, mm;
  while ((mm = mark.exec(t))) { cut = mm.index + mm[0].length; if (!far) break; }
  if (cut > 0 && cut < t.length) t = t.slice(cut);
  if (far && t.length > 90) {
    const parts = t.split(/[.!?؟|»«\n]/).map((x) => x.trim()).filter(Boolean);
    t = parts.length ? parts[parts.length - 1] : t;
    if (t.length > 90) t = t.split(' ').slice(-8).join(' ');
  }
  t = t.replace(/^(?:الدرس|درس|المحاضرة|محاضرة|lesson|lecture)\s*\d{1,3}\s*[:.)\-–—|]?\s*/i, '')
    .replace(/^0\d{0,2}\s+/, '')
    .replace(/^[\s•·▶►▸✓✔☐☑*\-–—|:،,.]+/, '')
    .replace(/[\s•·\-–—|:،,]+$/, '');
  for (let k = 0; k < 3; k++) t = t.replace(EDGE_WORDS, '').trim();
  if (t.length > 140) t = t.slice(0, 139).trim() + '…';
  return t;
}

// يستخرج الدروس ومددها من نص الصفحة أو من نص ملصوق
function parseLessons(raw) {
  // نسختان متطابقتان في الطول: الأصلية لعرض العناوين كما هي، والمحوّلة أرقامها للتحليل
  const base = String(raw || '').replace(/\r/g, '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '');
  const oLines = base.split('\n').map((l) => l.replace(/[ \t\u00a0]+/g, ' ').trim()).filter(Boolean);
  const nLines = oLines.map(normDigits);
  // بعض المنصات تكتب المدة قبل العنوان: نقلبها
  const LEAD = /^(\d{1,2}:[0-5]\d(?::[0-5]\d)?)\s+(.+)$/;
  const TRAIL = /(?:^|\s)\d{1,2}:[0-5]\d(?::[0-5]\d)?\s*$/;
  let lead = 0, trail = 0;
  nLines.forEach((l) => { if (TRAIL.test(l)) trail++; else if (LEAD.test(l)) lead++; });
  if (lead >= 3 && lead > trail) {
    nLines.forEach((n, i) => {
      const m = !TRAIL.test(n) && n.match(LEAD);
      if (!m) return;
      const k = m[1].length, o = oLines[i];
      nLines[i] = n.slice(k).trim() + ' ' + n.slice(0, k);
      oLines[i] = o.slice(k).trim() + ' ' + o.slice(0, k);
    });
  }
  const stream = nLines.join(' \n ');
  const ostream = oLines.join(' \n ');
  const text = stream;
  const MARK_ONLY = /^(?:(?:الدرس|درس|المحاضرة|محاضرة|lesson|lecture|#)\s*)?\d{1,3}\s*[:.)\-–—|]?$/i;

  const groups = [];
  let g = null, last = 0, m;
  DUR_RE.lastIndex = 0;
  while ((m = DUR_RE.exec(stream))) {
    const start = m.index + m[1].length;
    const three = m[4] !== undefined;
    const sec = three ? (+m[2]) * 3600 + (+m[3]) * 60 + (+m[4]) : (+m[2]) * 60 + (+m[3]);
    const segN = stream.slice(last, start), segO = ostream.slice(last, start);
    const segText = segN.replace(/\s+/g, ' ').trim();
    const far = segText.length > 170;
    // العنوان: آخر سطر له معنى قبل المدة (لا رقم الدرس وحده، ولا عنوان المحور الذي قبله)
    let off = 0, nT = segN, oT = segO;
    const parts = [];
    segN.split('\n').forEach((part) => { parts.push([off, part]); off += part.length + 1; });
    for (let k = parts.length - 1; k >= 0; k--) {
      const t = parts[k][1].trim();
      if (!t || MARK_ONLY.test(t)) continue;
      nT = parts[k][1];
      oT = segO.slice(parts[k][0], parts[k][0] + parts[k][1].length);
      break;
    }
    if (!g || far) { g = []; groups.push(g); }
    g.push({ sec, segText, nT: nT.replace(/\s+/g, ' ').trim(), oT: oT.replace(/\s+/g, ' ').trim() });
    last = m.index + m[0].length;
  }
  const titleOf = (c) => {
    const far = c.nT.length > 170;
    const clean = cleanTitle(c.nT, far);
    const i = clean.endsWith('…') ? -1 : c.nT.indexOf(clean);
    return i >= 0 ? c.oT.slice(i, i + clean.length) : clean;
  };

  const build = (grp) => {
    let items = grp
      .filter((c) => c.sec >= 20 && c.sec <= 4 * 3600)
      .filter((c) => !/\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(c.segText) && !/\d{1,2}[-/.]\d{1,2}[-/.]\d{4}$/.test(c.segText))
      .map((c) => ({ t: titleOf(c), s: c.sec }));
    // المدة الكلية للكورس تظهر أول القائمة أو آخرها، وتساوي مجموع الدروس
    if (items.length >= 3) {
      const sum = items.reduce((a, x) => a + x.s, 0);
      const isTotal = (x) => x && x.s > 600 && Math.abs(sum - 2 * x.s) <= Math.max(3, x.s * 0.003);
      if (isTotal(items[0])) items = items.slice(1);
      else if (isTotal(items[items.length - 1])) items = items.slice(0, -1);
    }
    const seen = new Set();
    return items.filter((x) => { if (!x.t) return true; const k = x.t + '|' + x.s; if (seen.has(k)) return false; seen.add(k); return true; });
  };
  let best = [];
  groups.forEach((grp) => { const it = build(grp); if (it.length > best.length) best = it; });

  const lessons = best.slice(0, 600).map((x, i) => ({ t: x.t || 'الدرس ' + ar(i + 1), s: x.s, d: false }));
  const total = sumLessons(lessons);
  // ما تعرضه الصفحة نفسها، لنتأكد أن القراءة كاملة
  const cm = text.match(/(?:عدد الدروس|الدروس|lessons|lectures)\s*(?:\(\s*(\d{1,4})\s*\)|:\s*(\d{1,4})(?![\d:]))/i) || text.match(/(\d{1,4})\s*(?:درساً|درسا|lessons|lectures)(?![\u0600-\u06FF\w])/i);
  const pageCount = cm ? +(cm[1] || cm[2]) : 0;
  let totalOk = false;
  if (total) {
    const re = /(?:^|[^\d:])(\d{1,3}):([0-5]\d):([0-5]\d)(?![\d:])/g;
    let t;
    while ((t = re.exec(text))) {
      const v = (+t[1]) * 3600 + (+t[2]) * 60 + (+t[3]);
      if (Math.abs(v - total) <= Math.max(60, total * 0.01)) { totalOk = true; break; }
    }
  }
  return { lessons, total, pageCount, countOk: !!pageCount && pageCount === lessons.length, totalOk };
}

const BLOCK_TAGS = new Set(['ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'BR', 'BUTTON', 'DD', 'DETAILS', 'DIV', 'DL', 'DT', 'FIELDSET', 'FIGCAPTION', 'FIGURE', 'FOOTER', 'FORM', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HEADER', 'HR', 'LI', 'MAIN', 'NAV', 'OL', 'P', 'PRE', 'SECTION', 'SUMMARY', 'TABLE', 'TBODY', 'TD', 'TH', 'THEAD', 'TR', 'UL']);
function docText(doc) {
  doc.querySelectorAll('script,style,noscript,svg,template,iframe,select,textarea,head').forEach((n) => n.remove());
  const out = [];
  const walk = (n, depth) => {
    if (depth > 400) return;
    if (n.nodeType === 3) { const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (t) out.push(t, ' '); return; }
    if (n.nodeType !== 1) return;
    const b = BLOCK_TAGS.has(n.tagName);
    if (b) out.push('\n');
    for (const c of n.childNodes) walk(c, depth + 1);
    if (b) out.push('\n');
  };
  walk(doc.body || doc.documentElement, 0);
  return out.join('');
}
function pageTitle(doc) {
  const og = doc.querySelector('meta[property="og:title"]');
  const h1 = doc.querySelector('h1');
  const tt = doc.querySelector('title');
  return tidyTitle((og && og.getAttribute('content')) || (h1 && h1.textContent) || (tt && tt.textContent) || '');
}
// يحذف اسم الموقع من آخر العنوان، مثل « | GD Workshop»
function tidyTitle(raw) {
  let t = String(raw || '').replace(/\s+/g, ' ').trim();
  const parts = t.split(/\s[|–—]\s|\s-\s/);
  if (parts.length > 1 && parts[parts.length - 1].length < 30 && parts[0].length >= 6) t = parts.slice(0, -1).join(' - ');
  return t.slice(0, 120);
}
/* ---------- يوتيوب ---------- */
// يميّز رابط قائمة التشغيل من رابط الفيديو الواحد
function youtubeRef(raw, prefer) {
  let u;
  try { u = new URL(safeUrl(raw)); } catch (e) { return null; }
  const h = u.hostname.replace(/^(www|m|music)\./, '');
  if (h !== 'youtube.com' && h !== 'youtu.be') return null;
  const list = u.searchParams.get('list');
  let vid = u.searchParams.get('v') || '';
  if (h === 'youtu.be') vid = u.pathname.slice(1).split('/')[0];
  const m = u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]+)/);
  if (m) vid = m[1];
  if (list && (prefer !== 'video' || !vid)) return { kind: 'playlist', id: list };
  if (vid) return { kind: 'video', id: vid };
  return list ? { kind: 'playlist', id: list } : null;
}
async function readYoutube(ref) {
  if (!READER) throw { msg: 'قراءة الروابط غير مفعّلة بعد.', paste: true };
  if (navigator.onLine === false) throw { msg: 'لا يوجد اتصال بالإنترنت', paste: true };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 30000);
  let res, j = {};
  try {
    res = await fetch(READER + '/?yt=' + ref.kind + '&id=' + encodeURIComponent(ref.id), { signal: ctl.signal, cache: 'no-store' });
    j = await res.json().catch(() => ({}));
  } catch (e) { throw { msg: 'تعذّر الوصول إلى الوسيط. تأكدي من الإنترنت وحاولي بعد قليل.', paste: true }; }
  finally { clearTimeout(timer); }
  if (!res.ok || !Array.isArray(j.items)) {
    const e = j.error || '';
    const msg = e === 'nokey' ? 'قراءة يوتيوب تحتاج مفتاح Google داخل الوسيط. أكملي خطوات الإعداد.'
      : e === 'notfound' ? (ref.kind === 'playlist' ? 'لم أجد هذه القائمة. تأكدي أنها «عامة» أو «غير مدرجة»، لا «خاصة».' : 'لم أجد هذا الفيديو.')
      : /quota/i.test(e) ? 'وصلت قراءات يوتيوب لحدّها اليومي. حاولي غداً.'
      : /key|forbidden|accessNotConfigured/i.test(e) ? 'مفتاح Google لا يعمل. تأكدي أن YouTube Data API مفعّلة وأن المفتاح منسوخ كاملاً.'
      : res.status === 400 && !e ? 'الوسيط يحتاج تحديث كوده في Cloudflare حتى يقرأ يوتيوب.'
      : 'تعذّرت قراءة يوتيوب الآن. حاولي بعد قليل.';
    throw { msg, paste: ref.kind === 'playlist' };
  }
  const lessons = j.items.slice(0, 600).map((x, i) => { const l = { t: String(x.t || '').replace(/\s+/g, ' ').trim().slice(0, 140) || 'فيديو ' + (i + 1), s: Math.max(1, Math.round(+x.s || 0)), d: false }; if (/^[\w-]{6,20}$/.test(x.v || '')) l.v = x.v; return l; });
  return { lessons, total: sumLessons(lessons), pageCount: lessons.length, countOk: true, totalOk: false, title: tidyTitle(j.title || ''), unit: 'video', skipped: +j.skipped || 0, yt: ref.kind };
}

async function readLessonsFromUrl(rawUrl) {
  const u = safeUrl(rawUrl);
  if (!u || !hostName(u).includes('.')) throw { msg: 'اكتبي رابط صفحة الكورس أولاً' };
  const ref = youtubeRef(u);
  if (ref) {
    if (ref.kind === 'video') throw { msg: 'هذا رابط فيديو واحد. لقراءة دروس، الصقي رابط قائمة التشغيل (فيه list=).', paste: false };
    return readYoutube(ref);
  }
  if (!READER) throw { msg: 'قراءة الروابط غير مفعّلة بعد. الصقي قائمة الدروس بدلاً منها.', paste: true };
  if (navigator.onLine === false) throw { msg: 'لا يوجد اتصال بالإنترنت', paste: true };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 25000);
  let res;
  try { res = await fetch(READER + '/?url=' + encodeURIComponent(u), { signal: ctl.signal, cache: 'no-store' }); }
  catch (e) { throw { msg: 'تعذّر الوصول إلى الوسيط. تأكدي من الإنترنت وحاولي بعد قليل، أو الصقي القائمة.', paste: true }; }
  finally { clearTimeout(timer); }
  if (!res.ok) throw { msg: res.status === 403 ? 'الوسيط لا يقبل الطلب من هنا. افتحي «أثر» من رابطه على GitHub.' : 'الموقع لم يسمح بفتح الصفحة. انسخي قائمة الدروس والصقيها هنا.', paste: true };
  const html = await res.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const title = pageTitle(doc);
  const r = parseLessons(docText(doc));
  if (!r.lessons.length) throw { msg: 'لم أجد دروساً بمدد في هذه الصفحة. ربما تظهر الدروس بعد تسجيل الدخول. انسخي القائمة والصقيها هنا.', paste: true };
  r.title = title;
  return r;
}

function resultHtml(r) {
  const n = r.lessons.length;
  let check = '';
  const W = r.unit === 'video' ? W_V : W_L;
  if (r.unit === 'video') check = `<span class="hint">${ic('check', 15, 2.6)} قرأتُها من يوتيوب مباشرة${r.skipped ? '، وتركتُ ' + plural(r.skipped, W_V) + ' محذوفاً أو خاصاً' : ''}</span>`;
  else if (r.countOk || r.totalOk) check = `<span class="hint">${ic('check', 15, 2.6)} يطابق ما تعرضه صفحة الكورس</span>`;
  else if (r.pageCount && r.pageCount !== n) check = `<span class="bad">الصفحة تذكر ${plural(r.pageCount, W_L)}، ووجدتُ ${plural(n, W_L)}. راجعي القائمة بعد الحفظ.</span>`;
  const prev = r.lessons.slice(0, 3).map((l) => `<li>${esc(l.t)}<span class="tclk">${lessonClock(l.s)}</span></li>`).join('');
  const more = n > 3 ? `<span class="hint">… حتى «${esc(r.lessons[n - 1].t)}»</span>` : '';
  return `<span class="ok">${ic('check', 18, 2.6)} وجدتُ ${plural(n, W)} · ${dur(r.total)}</span>${r.unit === 'video' && r.title ? `<span class="hint">«${esc(r.title)}»</span>` : ''}${check}<ol>${prev}</ol>${more}`;
}
function applyDraft(scope, r) {
  if (!ui.sheet) return;
  ui.sheet.draft = r;
  const box = document.getElementById(scope + '-result');
  if (box) { box.hidden = false; box.innerHTML = resultHtml(r); }
  const pb = document.getElementById(scope + '-paste-box');
  if (pb) pb.open = false;
  if (scope === 'f') {
    const f = document.getElementById('src-form');
    if (f) {
      f.dataset.lessons = '1';
      if (r.yt === 'playlist') {
        const radio = f.querySelector('input[name=kind][value=playlist]');
        if (radio && !radio.checked) { radio.checked = true; f.dataset.kind = 'playlist'; }
      }
      const nm = f.querySelector('[name=name]');
      if (nm && !nm.value.trim() && r.title) nm.value = r.title;
      const sum = document.getElementById('f-lsum');
      if (sum) sum.textContent = 'تُحسب من الدروس: ' + dur(r.total);
    }
  } else {
    const sv = document.querySelector('[data-act=save-lessons]');
    if (sv) sv.disabled = false;
  }
}
function readFailed(scope, msg, paste) {
  if (!ui.sheet) return;
  ui.sheet.draft = null;
  const box = document.getElementById(scope + '-result');
  if (box) { box.hidden = false; box.innerHTML = `<span class="bad">${esc(msg)}</span>`; }
  const pb = document.getElementById(scope + '-paste-box');
  if (pb && paste) pb.open = true;
  if (scope === 'f') {
    const f = document.getElementById('src-form');
    const had = ui.sheet.id && lessonsOf(S.sources[ui.sheet.id]);
    if (f && !had) f.dataset.lessons = '';
  } else {
    const sv = document.querySelector('[data-act=save-lessons]');
    if (sv) sv.disabled = true;
  }
}
async function doRead(scope) {
  const sh = ui.sheet;
  const urlEl = scope === 'f' ? document.querySelector('#src-form [name=url]') : document.getElementById('ls-url');
  const btn = document.querySelector(`[data-act=read-link][data-scope=${scope}]`);
  const label = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.textContent = 'أقرأ صفحة الكورس…'; }
  try {
    const r = await readLessonsFromUrl(urlEl ? urlEl.value : '');
    if (ui.sheet !== sh) return;
    r.from = 'link';
    applyDraft(scope, r);
  } catch (e) {
    if (ui.sheet !== sh) return;
    const known = e && typeof e.msg === 'string';
    readFailed(scope, known ? e.msg : 'حدث خطأ أثناء القراءة. حاولي مرة أخرى، أو الصقي القائمة.', !known || !!e.paste);
    if (urlEl && known && !e.paste) urlEl.focus();
  } finally {
    if (btn && document.body.contains(btn)) { btn.disabled = false; btn.innerHTML = label; }
  }
}
async function doReadVideo() {
  const sh = ui.sheet;
  const f = document.getElementById('src-form');
  const box = document.getElementById('v-result');
  const btn = document.querySelector('[data-act=read-video]');
  if (!f || !box) return;
  const url = f.querySelector('[name=url]').value;
  const ref = youtubeRef(url, 'video');
  const fail = (msg) => { box.hidden = false; box.innerHTML = `<span class="bad">${esc(msg)}</span>`; };
  if (!ref || ref.kind !== 'video') { fail('الصقي رابط فيديو من يوتيوب أولاً'); return; }
  const label = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.textContent = 'أقرأ الفيديو…'; }
  try {
    const r = await readYoutube(ref);
    if (ui.sheet !== sh || !r.lessons.length) return;
    const v = r.lessons[0];
    const nm = f.querySelector('[name=name]');
    if (nm && !nm.value.trim()) nm.value = v.t;
    const mins = f.querySelector('[name=minutes]');
    if (mins) mins.value = ar(Math.max(1, Math.round(v.s / 60)));
    box.hidden = false;
    box.innerHTML = `<span class="ok">${ic('check', 18, 2.6)} ${esc(v.t)}</span><span class="hint">المدة: ${dur(v.s)}</span>`;
  } catch (e) {
    if (ui.sheet === sh) fail(e && e.msg ? e.msg : 'تعذّرت قراءة الفيديو');
  } finally {
    if (btn && document.body.contains(btn)) { btn.disabled = false; btn.innerHTML = label; }
  }
}
function doPaste(scope) {
  const ta = document.getElementById(scope + '-paste');
  const txt = ta ? ta.value : '';
  if (!txt.trim()) { readFailed(scope, 'الصقي قائمة الدروس في المربع أولاً', true); if (ta) ta.focus(); return; }
  const r = parseLessons(txt);
  if (!r.lessons.length) { readFailed(scope, 'لم أجد مدداً مثل 7:16 في النص. اكتبي كل درس في سطر ومعه مدته، مثل: مقدمة الدورة 7:16', true); return; }
  r.from = 'paste';
  applyDraft(scope, r);
}
// يحافظ على علامات ✓ عند تحديث قائمة الدروس
function mergeDone(oldL, newL) {
  const withV = (o, l) => (l.v ? { ...o, v: l.v } : o);
  if (!oldL) return newL.map((l) => withV({ t: l.t, s: l.s, d: false }, l));
  const key = (l) => String(l.t || '').trim() + '|' + Math.round(l.s || 0);
  const doneKeys = new Set(oldL.filter((l) => l.d).map(key));
  const same = oldL.length === newL.length;
  return newL.map((l, i) => withV({ t: l.t, s: l.s, d: doneKeys.has(key(l)) || (same && !!oldL[i].d) }, l));
}
function updateLessons(id, fn) {
  const s = S.sources[id];
  const L = lessonsOf(s);
  if (!L) return null;
  const copy = { ...s, lessons: L.map((l) => ({ ...l })) };
  fn(copy.lessons);
  put('sources', copy);
  return copy;
}

/* ---------------- زر «أثر» في المفضلة ---------------- */
// رابط التطبيق نفسه، ليعرف الزر أين يرسل الدروس
function appUrl() {
  const path = location.pathname.replace(/[^/]*$/, '');
  return location.origin + path;
}
// كود الزر: يعمل داخل صفحة الكورس، فيأخذ الأسطر التي فيها مدد مع ما قبلها، ويفتح «أثر» بها.
// مكتوب بحروف إنجليزية فقط، وبلا علامة # أو %، ليبقى سليماً داخل رابط المفضلة.
function bookmarkletCode() {
  const APP = JSON.stringify(appUrl());
  return 'javascript:' + String.raw`(function(){var B=/^(ADDRESS|ARTICLE|ASIDE|BLOCKQUOTE|BR|BUTTON|DD|DETAILS|DIV|DL|DT|FIELDSET|FIGCAPTION|FIGURE|FOOTER|FORM|H[1-6]|HEADER|HR|LI|MAIN|NAV|OL|P|PRE|SECTION|SUMMARY|TABLE|TBODY|TD|TH|THEAD|TR|UL)$/i,X=/^(SCRIPT|STYLE|NOSCRIPT|SVG|TEMPLATE|IFRAME|SELECT|TEXTAREA|OPTION)$/i,o=[];function w(n,d){if(d>400)return;if(n.nodeType===3){var t=n.nodeValue.replace(/\s+/g,' ').trim();if(t)o.push(t,' ');return}if(n.nodeType!==1||X.test(n.tagName))return;var b=B.test(n.tagName);if(b)o.push('\n');for(var c=n.firstChild;c;c=c.nextSibling)w(c,d+1);if(b)o.push('\n')}w(document.body,0);var L=o.join('').split('\n').map(function(l){return l.trim()}).filter(Boolean),D=/[0-9\u0660-\u0669]{1,2}:[0-5\u0660-\u0665][0-9\u0660-\u0669]/,C=/\u0627\u0644\u062f\u0631\u0648\u0633|lessons|lectures/i,K={};L.forEach(function(l,i){if(D.test(l)){K[i]=1;K[i-1]=1;K[i-2]=1}else if(C.test(l)&&l.length<60)K[i]=1});var r=[],g=0;L.forEach(function(l,i){if(K[i]){if(g>170)r.push(new Array(201).join('\u00b7'));r.push(l);g=0}else g+=l.length});if(!r.length){alert('\u0644\u0645 \u0623\u062c\u062f \u062f\u0631\u0648\u0633\u0627\u064b \u0628\u0645\u062f\u062f \u0641\u064a \u0647\u0630\u0647 \u0627\u0644\u0635\u0641\u062d\u0629');return}var m=document.querySelector('meta[property="og:title"]'),h=document.querySelector('h1'),x={u:location.href,t:(m&&m.content)||(h&&h.innerText)||document.title,x:r.join('\n').slice(0,20000)};location.href=` + APP + String.raw`+'\x23grab='+encodeURIComponent(JSON.stringify(x))})();`;
}
const normUrl = (u) => {
  const yr = youtubeRef(u);
  if (yr) return 'yt:' + yr.kind + ':' + yr.id;
  try { const x = new URL(safeUrl(u)); return (x.hostname.replace(/^www\./, '') + x.pathname.replace(/\/+$/, '')).toLowerCase(); } catch (e) { return ''; }
};
// يستقبل ما أرسله الزر في آخر الرابط (#grab=...)
function readGrab() {
  const h = location.hash || '';
  if (!h.startsWith('#grab=')) return false;
  const raw = h.slice(6);
  history.replaceState(null, '', location.pathname + location.search);
  let d = null;
  try { d = JSON.parse(decodeURIComponent(raw)); } catch (e) { try { d = JSON.parse(raw); } catch (e2) { d = null; } }
  if (!d || typeof d.x !== 'string') { toast('تعذّرت قراءة ما أرسله زر المفضلة. حاولي مرة أخرى.'); return true; }
  const ref = youtubeRef(d.u);
  if (ref && ref.kind === 'playlist' && READER) {
    toast('أقرأ قائمة يوتيوب…');
    readYoutube(ref).then((r) => showGrab(r, d)).catch(() => showGrab(parseLessons(d.x), d));
    return true;
  }
  showGrab(parseLessons(d.x), d);
  return true;
}
function showGrab(r, d) {
  r.title = r.title || tidyTitle(d.t);
  r.url = safeUrl(d.u) ? String(d.u).slice(0, 600) : '';
  r.from = 'grab';
  const match = r.url ? sources().find((s) => s.kind !== 'video' && normUrl(s.url) === normUrl(r.url)) : null;
  ui.sheet = { type: 'grab', draft: r, target: match ? match.id : 'new' };
  if (ui.view === 'session' || ui.view === 'end') { ui.pendingGrab = { draft: r, target: ui.sheet.target }; ui.sheet = null; toast('وصلت الدروس، وستظهر بعد إنهاء الجلسة'); }
  render();
}
function grabTargets(r) {
  const order = { active: 0, waiting: 1, archived: 2, done: 3 };
  const m = normUrl(r.url);
  return sources()
    .filter((s) => s.kind !== 'video' && order[s.status] !== undefined)
    .sort((a, b) => ((normUrl(b.url) === m && m ? 1 : 0) - (normUrl(a.url) === m && m ? 1 : 0)) || (order[a.status] - order[b.status]) || ((b.createdAt || 0) - (a.createdAt || 0)))
    .slice(0, 12);
}
function grabSheet(sh) {
  const r = sh.draft;
  const head = `<div class="col center" style="gap:6px;padding:0 30px"><span class="sub">من زر «أثر» في المفضلة</span><h2>دروس من صفحة الكورس</h2>${r.title ? `<span class="sub">${esc(r.title)}</span>` : ''}</div>`;
  if (!r.lessons.length) {
    return head + `<div class="result"><span class="bad">لم أجد دروساً بمدد في هذه الصفحة.</span><span class="hint">افتحي الصفحة التي تعرض قائمة الدروس نفسها، وإن كانت الدروس داخل قوائم مطوية فافتحيها، ثم اضغطي الزر مرة أخرى.</span></div>
      <button type="button" class="btn glass" data-act="close-sheet">حسناً</button>`;
  }
  const st = { active: 'الكورس النشط', waiting: 'في الانتظار', archived: 'متروك', done: 'مكتمل' };
  const m = normUrl(r.url);
  const opt = (val, title, sub) => `<label class="tgt"><input type="radio" name="grab-target" value="${esc(val)}"${sh.target === val ? ' checked' : ''}><span><b>${title}</b><em>${sub}</em></span></label>`;
  const list = grabTargets(r).map((s) => opt(s.id, esc(s.name),
    [st[s.status], m && normUrl(s.url) === m ? 'الرابط نفسه' : '', lessonsOf(s) ? 'فيه دروس: تُحدَّث وتبقى علامات ✓' : ''].filter(Boolean).join(' · '))).join('');
  return head + `<div class="result">${resultHtml(r)}</div>
    <div class="fld"><span>أين أحفظ الدروس؟</span><div class="targets" role="radiogroup" aria-label="أين أحفظ الدروس">
      ${opt('new', 'كورس جديد في قائمة الانتظار', esc(r.title || 'تعدّلين اسمه بعد الحفظ'))}${list}
    </div></div>
    <div class="row"><button type="button" class="btn glass grow" data-act="close-sheet">إلغاء</button><button type="button" class="btn pink grow2" data-act="save-grab">احفظي الدروس</button></div>`;
}
function saveGrab() {
  const sh = ui.sheet;
  if (!sh || sh.type !== 'grab' || !sh.draft) return;
  const r = sh.draft;
  const sel = document.querySelector('input[name=grab-target]:checked');
  const target = sel ? sel.value : 'new';
  const totalMin = Math.max(1, Math.round(r.total / 60));
  let id;
  if (target === 'new') {
    id = uid();
    put('sources', { id, createdAt: Date.now(), status: 'waiting', name: r.title || 'كورس جديد', url: r.url || '', kind: r.yt === 'playlist' ? 'playlist' : 'course', goal: 'clients', bought: true, track: '', totalMin, lessons: mergeDone(null, r.lessons) });
    toast('أُضيف إلى قائمة الانتظار مع ' + plural(r.lessons.length, W_L));
  } else {
    const s = S.sources[target];
    if (!s) return;
    id = s.id;
    put('sources', { ...s, lessons: mergeDone(lessonsOf(s), r.lessons), totalMin, url: s.url || r.url || '' });
    toast('حُفظت الدروس في «' + s.name + '»');
  }
  ui.view = 'sources';
  ui.tab = 'waiting';
  ui.sheet = { type: 'details', id };
  render();
  window.scrollTo(0, 0);
}
async function copyBookmarklet() {
  const code = bookmarkletCode();
  const box = document.getElementById('bm-code');
  try {
    await navigator.clipboard.writeText(code);
    toast('نُسخ كود الزر');
  } catch (e) {
    if (box) { box.hidden = false; box.value = code; box.focus(); box.select(); }
    toast('انسخي الكود من المربع');
  }
}

/* ---------------- الرسم ---------------- */
// يُظهر الدرس التالي قرب أعلى المربع، ومعه درس منجز واحد فوقه
function scrollBoxToNext(box) {
  const nx = box.querySelector('.lesson.next');
  if (!nx) return;
  const prev = nx.previousElementSibling;
  box.scrollTop = Math.max(0, nx.offsetTop - (prev ? prev.offsetHeight : 0) - 6);
}
const sheetKey = (sh) => (sh ? sh.type + ':' + (sh.id || '') : '');
let lastSheetKey = '';
function render() {
  needsRender = false;
  if (ui.view === 'session' && (!run || run.state !== 'running')) ui.view = run ? 'end' : 'today';
  if (ui.view === 'end' && (!run || run.state !== 'ended')) ui.view = 'today';
  if (ui.pendingGrab && !ui.sheet && ui.view !== 'session' && ui.view !== 'end') { ui.sheet = { type: 'grab', ...ui.pendingGrab }; ui.pendingGrab = null; }
  document.body.dataset.view = ui.view;
  if (ytPatchRender()) return;
  const oldSheet = document.querySelector('.sheet');
  const same = !!(oldSheet && ui.sheet && sheetKey(ui.sheet) === lastSheetKey);
  const keepScroll = same ? oldSheet.scrollTop : 0;
  const oldBox = document.querySelector('.lessons-box');
  const keepBox = same && oldBox ? oldBox.scrollTop : null;
  const oldIn = document.getElementById('idea-input');
  const keepIn = same && oldIn ? oldIn.value : '';
  const views = { today: viewToday, sources: viewSources, studio: viewStudio, progress: viewProgress, settings: viewSettings, login: viewLogin, session: viewSession, end: viewEnd, done: viewDone };
  let html = (views[ui.view] || viewToday)();
  if (ui.sheet) html += viewSheet();
  if (yt) ytSavePos(false);
  $app.innerHTML = html;
  lastSheetKey = sheetKey(ui.sheet);
  if (keepScroll) { const sh = document.querySelector('.sheet'); if (sh) sh.scrollTop = keepScroll; }
  const chat = document.querySelector('.chat');
  if (chat) {
    chat.scrollTop = chat.scrollHeight;
    const inp = document.getElementById('idea-input');
    if (inp && keepIn) inp.value = keepIn;
  }
  const box = document.querySelector('.lessons-box');
  if (box) {
    if (keepBox !== null) box.scrollTop = keepBox;
    else scrollBoxToNext(box);
    const ask = box.querySelector('.ask-prev');
    if (ask && ask.offsetTop + ask.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = ask.offsetTop + ask.offsetHeight - box.clientHeight + 8;
  }
  if (ui.view === 'session') tick();
  ytAfterRender();
  hydrateImages();
}
function safeRender() {
  const ae = document.activeElement;
  const typing = ui.view === 'login' || (ui.sheet && ['form', 'lessons', 'work', 'idea'].includes(ui.sheet.type)) || (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName));
  if (ui.view === 'session' || typing) { needsRender = true; return; }
  render();
}

/* ---------------- الأفعال ---------------- */
function readMinutes() {
  const el = document.getElementById('mins');
  const n = Math.round(toNum(el ? el.value : ''));
  if (!n || n < 1 || n > 600) { toast('اكتبي عدد الدقائق، من 1 إلى 600'); if (el) el.focus(); return null; }
  return n;
}

const actions = {
  go: (el) => go(el.dataset.view, el.dataset.view === 'sources' && ui.view === 'done' ? { tab: 'waiting' } : null),
  tab: (el) => { ui.tab = el.dataset.tab; render(); },
  add: (el) => { ui.sheet = { type: 'form', id: null, kind: el.dataset.kind || (ui.view === 'sources' && ui.tab === 'videos' ? 'video' : 'course') }; render(); },
  details: (el) => { ui.sheet = { type: 'details', id: el.dataset.id }; render(); },
  edit: (el) => { ui.sheet = { type: 'form', id: el.dataset.id }; render(); },
  'close-sheet': () => { ui.sheet = ui.sheet && ui.sheet.type === 'idea' ? ui.sheet.back : null; render(); },
  overlay: (el, e) => { if (e.target === el) { ui.sheet = ui.sheet && ui.sheet.type === 'idea' ? ui.sheet.back : null; render(); } },
  start: () => {
    const a = active(); if (!a) return;
    const m = readMinutes(); if (!m) return;
    if (ui.view === 'today' && !document.querySelector('.panel')) { prefs.mins = m; savePrefs(); }
    startRun(a.id, m);
  },
  'switch-ask': (el) => { if (S.sources[el.dataset.id]) { ui.sheet = { type: 'switch', id: el.dataset.id }; render(); } },
  'switch-do': (el) => {
    const s = S.sources[el.dataset.id]; const a = active();
    if (!s || s.status !== 'waiting') return;
    if (a && a.id !== s.id) { a.status = 'waiting'; put('sources', a); }
    if (s.kind === 'course' && s.bought === false) s.bought = true;
    s.status = 'active'; s.activatedAt = Date.now(); put('sources', s);
    ui.sheet = null; toast('صار «' + s.name + '» كورسك النشط'); go('today');
  },
  'done-ask': (el) => { if (S.sources[el.dataset.id]) { ui.sheet = { type: 'doneask', id: el.dataset.id, auto: false }; render(); } },
  'done-do': (el) => { const id = el.dataset.id; if (!S.sources[id]) return; ui.sheet = null; markDone(id); },
  'yt-complete': () => { if (!run) return; const id = run.sourceId; finishRun('early'); run = null; saveRun(); markDone(id); },
  'yt-keep': () => { if (run) { run.keepWaiting = true; saveRun(); ytRedraw(); } },
  'side-start': (el) => { const v = S.sources[el.dataset.id]; if (!v || !ytPlan(v)) return; ui.sheet = null; startRun(v.id, 0, true); },
  'video-start': (el) => { const v = S.sources[el.dataset.id]; if (!v) return; ui.sheet = null; startRun(v.id, Math.max(1, v.totalMin || 10)); },
  pause: () => {
    if (!run) return;
    const now = Date.now();
    if (run.pausedAt) { run.pausedMs += now - run.pausedAt; run.pausedAt = null; run.lastActive = now; run.autoPaused = false; } else run.pausedAt = now;
    saveRun();
    ytFollowPause();
    const b = document.getElementById('pause-btn');
    if (b) { b.innerHTML = ic(run.pausedAt ? 'play' : 'pause', 22); b.setAttribute('aria-label', run.pausedAt ? 'استئناف' : 'إيقاف مؤقت'); }
    tick();
  },
  'end-early': () => finishRun('early'),
  'yt-done': () => ytMarkDone(),
  'yt-next': () => ytSkip(),
  'yt-extend': () => ytExtend(),
  'yt-finish': () => { if (run) { run.timeUp = false; finishRun('time'); } },
  extend: () => {
    if (!run) return;
    const now = Date.now();
    const el = elapsed(run, run.endedAt);
    run.pausedMs += now - run.endedAt; run.endedAt = null; run.state = 'running';
    if (run.open) run.lastActive = now; else run.planned = Math.ceil(el) + 600;
    ui.endLessonOff = false;
    saveRun(); go('session');
  },
  'close-run': () => { run = null; saveRun(); go('today'); if (needsRender) render(); showPendingGrab(); },
  'mark-done': () => { const id = run && run.sourceId; run = null; saveRun(); markDone(id); },
  'not-done': () => { run = null; saveRun(); go('today'); },
  'dismiss-week': () => { S.meta.weekSeen = weekStart(Date.now()); persist(); render(); },
  'lb-continue': () => { S.meta.lbAt = Date.now(); persist(); render(); },
  'ret-dismiss': () => { S.meta.retAt = Date.now(); persist(); render(); },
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
  'lessons-sheet': (el) => { ui.sheet = { type: 'lessons', id: el.dataset.id }; render(); const u = document.getElementById('ls-url'); if (u && !u.value) u.focus(); },
  lesson: (el) => {
    const i = Number(el.dataset.i);
    const was = allDone(S.sources[el.dataset.id]);
    const s = updateLessons(el.dataset.id, (L) => { if (L[i]) L[i].d = !L[i].d; });
    if (!s) return;
    if (ui.sheet) ui.sheet.askUpTo = s.lessons[i].d && s.lessons.slice(0, i).some((l) => !l.d) ? i : null;
    askIfAllDone(s, was);
    render();
  },
  'lessons-upto': (el) => {
    const i = Number(el.dataset.i);
    let n = 0;
    const was = allDone(S.sources[el.dataset.id]);
    const s2 = updateLessons(el.dataset.id, (L) => { for (let j = 0; j <= i && j < L.length; j++) if (!L[j].d) { L[j].d = true; n++; } });
    if (ui.sheet) ui.sheet.askUpTo = null;
    askIfAllDone(s2, was);
    render();
    if (n) toast('وُضعت ✓ على ' + plural(n, W_L));
  },
  'jump-next': () => { const box = document.querySelector('.lessons-box'); if (box) { scrollBoxToNext(box); const nx = box.querySelector('.lesson.next'); if (nx) nx.focus({ preventScroll: true }); } },
  'ask-prev-no': () => { if (ui.sheet) ui.sheet.askUpTo = null; render(); },
  'read-link': (el) => doRead(el.dataset.scope),
  'read-video': () => doReadVideo(),
  'save-grab': () => saveGrab(),
  'work-add': () => { ui.sheet = newWorkSheet(); render(); },
  'idea-open': () => openIdea(),
  'idea-chip': (el) => { const c = IDEA_CHIPS[Number(el.dataset.i)]; if (c) askIdea(c[1], c[0]); },
  'idea-retry': () => askIdea(null),
  'idea-accept': () => { const sh = ui.sheet; if (!sh || sh.type !== 'idea') return; const p = lastIdea(sh); if (!p) return; sh.back.idea = p; ui.sheet = sh.back; render(); toast('اعتُمدت الفكرة'); },
  'idea-clear': () => { if (ui.sheet && ui.sheet.type === 'work') { ui.sheet.idea = null; render(); } },
  'save-about': () => { const t = document.getElementById('about-me'); put('profile', { id: 'me', about: String(t ? t.value : '').replace(/\s+/g, ' ').trim().slice(0, 400) }); if (t) t.blur(); toast('حُفظ'); },
  'work-save': () => saveWork(),
  'work-view': (el) => { ui.sheet = { type: 'workview', id: el.dataset.id }; render(); },
  'work-delete': (el) => deleteWork(el.dataset.id),
  'studio-filter': (el) => { ui.studioFilter = el.dataset.id; render(); },
  'copy-bookmarklet': () => copyBookmarklet(),
  'parse-paste': (el) => doPaste(el.dataset.scope),
  'save-lessons': () => {
    const sh = ui.sheet; const s = sh && S.sources[sh.id]; const d = sh && sh.draft;
    if (!s || !d) return;
    const copy = { ...s, lessons: mergeDone(lessonsOf(s), d.lessons), totalMin: Math.max(1, Math.round(d.total / 60)) };
    const u = document.getElementById('ls-url');
    if (u && u.value.trim() && d.from === 'link') copy.url = u.value.trim();
    put('sources', copy);
    ui.sheet = { type: 'details', id: s.id };
    render();
    toast('حُفظت الدروس: ' + plural(copy.lessons.length, W_L));
  },
  'clear-lessons': (el) => {
    const s = S.sources[el.dataset.id]; if (!s) return;
    if (!confirm('حذف قائمة الدروس؟ يرجع تقدّم هذا الكورس ليُحسب بوقت الجلسات.')) return;
    const copy = { ...s, lessons: null };
    put('sources', copy);
    ui.sheet = { type: 'details', id: s.id };
    render();
  },
  'end-lesson': () => {
    const src = run && S.sources[run.sourceId];
    const nx = nextLesson(src);
    if (!nx) return;
    updateLessons(src.id, (L) => { L[nx.i].d = true; });
    ui.endTicked = (ui.endTicked || 0) + 1;
    render();
  },
  'end-lesson-no': () => { ui.endLessonOff = true; render(); },
  'month-prev': () => { const d = new Date(ui.month); d.setMonth(d.getMonth() - 1); ui.month = d.getTime(); render(); },
  'month-next': () => { const d = new Date(ui.month); d.setMonth(d.getMonth() + 1); if (d.getTime() <= monthStart(Date.now())) { ui.month = d.getTime(); render(); } },
  export: async () => {
    const images = {};
    for (const w of works()) for (const iid of Object.values(w.imgs || {})) { const d = await getImage(iid); if (d) images[iid] = d; }
    const data = JSON.stringify({ app: 'athar', version: VERSION, exportedAt: new Date().toISOString(), data: { sources: S.sources, sessions: S.sessions, works: S.works, profile: S.profile, images } }, null, 1);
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

function showPendingGrab() {
  if (!ui.pendingGrab || ui.view === 'session' || ui.view === 'end') return;
  ui.sheet = { type: 'grab', ...ui.pendingGrab };
  ui.pendingGrab = null;
  render();
}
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
  if (t.name === 'grab-target' && ui.sheet && ui.sheet.type === 'grab') ui.sheet.target = t.value;
  if (t.dataset && t.dataset.slot) onWorkFile(t);
  if (t.name === 'work-kind' && ui.sheet && ui.sheet.type === 'work') { ui.sheet.kind = t.value; ui.sheet.err = ''; render(); }
  if (t.id === 'work-src' && ui.sheet && ui.sheet.type === 'work') ui.sheet.sourceId = t.value;
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target && e.target.id === 'mins') { e.preventDefault(); actions.start(); }
  if (e.key === 'Enter' && e.target && e.target.id === 'ls-url') { e.preventDefault(); doRead('ls'); }
  if (e.key === 'Escape' && ui.sheet) { ui.sheet = null; render(); }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'src-form') saveSourceForm(f);
  if (f.id === 'login-form') doLogin(f, (e.submitter && e.submitter.dataset.mode) || f.dataset.mode || 'in');
  if (f.id === 'idea-form') { const i = f.querySelector('#idea-input'); const v = i ? i.value.trim() : ''; if (v) { i.value = ''; askIdea(v); } }
});

function saveSourceForm(f) {
  const fd = new FormData(f);
  const err = f.querySelector('#form-err');
  const name = String(fd.get('name') || '').trim();
  const kind = String(fd.get('kind') || 'course');
  const hours = toNum(fd.get('hours'));
  const minutes = toNum(fd.get('minutes'));
  const id = ui.sheet.id;
  const old = id ? S.sources[id] : null;
  // الدروس: المقروءة الآن من الرابط، أو الموجودة سابقاً في الكورس
  const draft = kind !== 'video' && ui.sheet.draft ? ui.sheet.draft.lessons : null;
  const lessons = kind === 'video' ? null : (draft ? mergeDone(lessonsOf(old), draft) : lessonsOf(old));
  const total = lessons ? Math.max(1, Math.round(sumLessons(lessons) / 60))
    : kind === 'video' ? Math.round(minutes || 0) : Math.round((hours || 0) * 60 + (minutes || 0));
  if (!name) { err.textContent = 'اكتبي اسم المصدر'; return; }
  if (!lessons) {
    if ((Number.isNaN(hours) && Number.isNaN(minutes)) || total <= 0) { err.textContent = kind === 'video' ? 'اكتبي مدة الفيديو بالدقائق' : 'اكتبي المدة الكلية بالساعات والدقائق، أو اقرئي الدروس من الرابط'; return; }
    if ((!Number.isNaN(hours) && hours < 0) || (!Number.isNaN(minutes) && minutes < 0)) { err.textContent = 'المدة لا تكون بالسالب'; return; }
  }
  const s = id ? { ...old } : { id: uid(), createdAt: Date.now(), status: kind === 'video' ? 'library' : 'waiting' };
  s.name = name;
  s.url = String(fd.get('url') || '').trim();
  s.kind = kind;
  s.totalMin = total;
  s.lessons = lessons || null;
  s.goal = String(fd.get('goal') || 'clients');
  s.bought = kind === 'course' ? fd.get('bought') !== 'no' : true;
  s.track = kind === 'video' ? '' : String(fd.get('track') || '').trim();
  if (kind === 'video' && s.status === 'waiting') s.status = 'library';
  if (kind !== 'video' && s.status === 'library') s.status = 'waiting';
  if (kind === 'video' && s.status === 'active') s.status = 'library';
  put('sources', s);
  ui.sheet = null;
  if (ui.view === 'today') { render(); } else { ui.tab = kind === 'video' ? 'videos' : (s.status === 'waiting' ? 'waiting' : ui.tab); render(); }
  toast(id ? 'حُفظ التعديل' : (kind === 'video' ? 'أُضيف إلى المكتبة' : 'أُضيف إلى قائمة الانتظار' + (lessons ? ' مع ' + plural(lessons.length, W_L) : '')));
}

async function importFile(file) {
  try {
    const txt = await file.text();
    const j = JSON.parse(txt);
    const d = j && j.app === 'athar' ? j.data : null;
    if (!d || typeof d.sources !== 'object' || typeof d.sessions !== 'object') throw new Error('bad');
    if (!confirm('دمج هذه النسخة مع بياناتك الحالية؟ لن يُحذف شيء.')) return;
    let n = 0;
    ['sources', 'sessions', 'works', 'profile'].forEach((col) => Object.values(d[col] || {}).forEach((o) => {
      if (!o || typeof o.id !== 'string') return;
      if (!S[col]) S[col] = {};
      const cur = S[col][o.id];
      if (!cur || (o.updatedAt || 0) > (cur.updatedAt || 0)) { S[col][o.id] = o; n++; if (sync && syncUser) sync.push([[col, o]]); }
    }));
    for (const [iid, data] of Object.entries(d.images || {})) {
      if (typeof data !== 'string' || !data.startsWith('data:image/')) continue;
      imgCache.set(iid, data);
      await IDB.set(iid, data).catch(() => {});
      pushImage(iid, data);
    }
    normalizeActive(); persist(); render();
    toast(n ? 'استُرجعت النسخة' : 'بياناتك تحتوي هذه النسخة بالفعل');
  } catch (e) { toast('هذا الملف ليس نسخة من «أثر»'); }
}

/* ---------------- المزامنة ---------------- */
function authMsg(e) {
  const c = (e && e.code) || '';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'البريد أو كلمة المرور غير صحيحين';
  if (c.includes('email-already-in-use')) return 'هذا البريد له حساب بالفعل. اضغطي «تسجيل الدخول».';
  if (c.includes('weak-password')) return 'كلمة المرور قصيرة: 6 أحرف على الأقل';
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
  if (!email || pass.length < 6) { ui.loginErr = 'اكتبي البريد وكلمة مرور من 6 أحرف على الأقل'; render(); return; }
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
          if (!S[col]) S[col] = {};
          const cur = S[col][it.id];
          if (!cur || (it.updatedAt || 0) > (cur.updatedAt || 0)) {
            // عمل حُذف من جهاز آخر: نحذف صوره من هذا الجهاز أيضاً
            if (col === 'works' && it.deleted && cur && cur.imgs) Object.values(cur.imgs).forEach((iid) => { imgCache.delete(iid); IDB.del(iid).catch(() => {}); });
            S[col][it.id] = it; changed = true;
          }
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
        ['sources', 'sessions', 'works', 'profile'].forEach((col) => Object.values(S[col] || {}).forEach((o) => { if ((o.updatedAt || 0) > (pushed[col + '/' + o.id] || 0)) out.push([col, o]); }));
        return out;
      },
      afterLogin() { pushPendingImages().catch(() => {}); },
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
readGrab();
window.addEventListener('hashchange', () => { readGrab(); });
initSync().then(() => { if (needsRender && ui.view !== 'session' && !ui.sheet) render(); });
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
