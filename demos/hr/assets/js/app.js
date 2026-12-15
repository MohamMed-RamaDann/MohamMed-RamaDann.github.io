/* H&R for Women — demo rail
   Products come from the Google Sheet (see sheet-config.js), with a saved
   snapshot as fallback. Drag / swipe the clothes on the wire. Center piece
   scales up, name + price show. */

const WA = '201000852584';
const IMG_DIR = 'assets/img/';
const CACHE_KEY = 'hr-products-v1';

const CFG = window.HR_CONFIG || {};
const SNAP = window.HR_SNAPSHOT || { products: [] };

const track = document.getElementById('railTrack');
const stage = document.getElementById('railStage');
const caption = document.getElementById('caption');
const capName = document.getElementById('capName');
const capPrice = document.getElementById('capPrice');
const dotsBox = document.getElementById('dots');
const curIdx = document.getElementById('curIdx');
const totalIdx = document.getElementById('totalIdx');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- data: sheet → cache → snapshot ---------- */

let ITEMS = [];
let nodes = [];

const PALETTE = ['#6C6A4F', '#CBB99C', '#B03636', '#26356B', '#8A6A4B', '#E7A7B4', '#232A45', '#EFE8DC'];

/* أسماء الألوان اللي الموقع بيعرفها — لو الشيت فيه الاسم بس من غير كود لون */
const COLOR_NAMES = {
  'زيتي': '#6C6A4F',
  'بيج': '#CBB99C',
  'كافيه': '#8A6A4B',
  'بني': '#6B4630',
  'اسود': '#1F1B17',
  'ابيض': '#EFE8DC',
  'اوفوايت': '#F0E7DA',
  'احمر': '#B03636',
  'كحلي': '#232A45',
  'ازرق': '#26356B',
  'ازرقملكي': '#26356B',
  'وردي': '#E3A0B0',
  'بامبينك': '#E7A7B4',
  'لبني': '#B7C6D8',
  'رمادي': '#8C8C8C',
  'اخضر': '#4F6B4A',
  'ذهبي': '#C9A24A',
  'سكري': '#E7D7C0',
  'موف': '#7B5E8A',
  'تراكوتا': '#A8452A'
};

const COLS = {
  order: ['الترتيب', 'ترتيب', 'order'],
  name: ['الاسم', 'اسم', 'المنتج', 'name'],
  price: ['السعر', 'سعر', 'price'],
  sizes: ['المقاسات', 'المقاس', 'مقاسات', 'sizes', 'size'],
  colors: ['الألوان', 'اللون', 'الوان', 'colors', 'color'],
  category: ['التصنيف', 'القسم', 'تصنيف', 'category'],
  desc: ['الوصف', 'وصف', 'description', 'desc'],
  img: ['الصورة', 'صوره', 'صورة', 'image', 'img', 'photo'],
  hidden: ['مخفي', 'مخفى', 'hidden']
};

function keyOf(s) {
  return String(s == null ? '' : s)
    .replace(/[\u0640\u064B-\u0652]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, '')
    .toLowerCase()
    .trim();
}

function toLatinDigits(s) {
  return String(s == null ? '' : s)
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
}

function num(v) {
  let t = toLatinDigits(v).replace(/[^\d.,-]/g, '');
  if (/^-?\d{1,3}([.,]\d{3})+$/.test(t)) t = t.replace(/[.,]/g, '');
  else t = t.replace(/,/g, '');
  const n = parseFloat(t);
  return isFinite(n) ? n : 0;
}

function list(v) {
  return String(v == null ? '' : v)
    .split(/[,،;|\/\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseColors(v) {
  return list(v)
    .map((part, i) => {
      const m = part.match(/^(.*?)[\s:#-]*#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/);
      if (m) return { name: (m[1] || '').trim() || 'لون', hex: '#' + m[2] };
      const name = part.replace(/#.*$/, '').trim();
      return { name: name, hex: COLOR_NAMES[keyOf(name)] || PALETTE[i % PALETTE.length] };
    })
    .filter((c) => c.name);
}

function isHidden(v) {
  const t = String(v == null ? '' : v).trim().toLowerCase();
  return t === 'نعم' || t === 'اه' || t === 'آه' || t === 'true' || t === 'yes' || t === '1' || t === 'x' || t === '✓';
}

/* صور: اسم ملف جوّه assets/img، أو لينك كامل، أو لينك جوجل درايف */
function resolveImg(raw) {
  let v = String(raw == null ? '' : raw).trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) {
    const m = v.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?[^#]*?id=)([\w-]{20,})/) || v.match(/[?&]id=([\w-]{20,})/);
    if (m) return 'https://lh3.googleusercontent.com/d/' + m[1] + '=w1200';
    return v;
  }
  v = v.replace(/^\.?\//, '').replace(/^assets\/img\//, '');
  return IMG_DIR + v;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else { inQ = false; }
      } else { field += ch; }
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === ',') {
      row.push(field); field = '';
    } else if (ch === '\n') {
      row.push(field); rows.push(row); row = []; field = '';
    } else if (ch !== '\r') {
      field += ch;
    }
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function buildProducts(csvText) {
  const rows = parseCsv(csvText);
  if (!rows.length) return [];

  const head = rows[0].map(keyOf);
  const at = {};
  Object.keys(COLS).forEach((k) => {
    at[k] = -1;
    COLS[k].some((alias) => {
      const i = head.indexOf(keyOf(alias));
      if (i > -1) { at[k] = i; return true; }
      return false;
    });
  });
  if (at.name < 0) return [];

  const cell = (r, k) => (at[k] > -1 ? r[at[k]] : '');

  const out = rows.slice(1).map((r, i) => {
    const name = String(cell(r, 'name') || '').trim();
    if (!name) return null;
    if (isHidden(cell(r, 'hidden'))) return null;
    const sizes = list(cell(r, 'sizes'));
    const colors = parseColors(cell(r, 'colors'));
    return {
      order: at.order > -1 ? num(cell(r, 'order')) : i + 1,
      seq: i,
      name: name,
      price: num(cell(r, 'price')),
      img: resolveImg(cell(r, 'img')),
      sizes: sizes.length ? sizes : ['S', 'M', 'L'],
      colors: colors.length ? colors : [{ name: 'أساسي', hex: PALETTE[0] }],
      category: String(cell(r, 'category') || '').trim(),
      desc: String(cell(r, 'desc') || '').trim()
    };
  }).filter(Boolean);

  out.sort((a, b) => (a.order || 9999) - (b.order || 9999) || a.seq - b.seq);
  return out;
}

function fetchCsv(url) {
  return new Promise((resolve, reject) => {
    if (!url || !window.fetch) return reject(new Error('no fetch'));
    const ctl = 'AbortController' in window ? new AbortController() : null;
    const timer = setTimeout(() => { if (ctl) ctl.abort(); reject(new Error('timeout')); }, CFG.timeoutMs || 12000);
    const bust = url + (url.indexOf('?') > -1 ? '&' : '?') + '_=' + Date.now();
    fetch(bust, { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then((r) => {
        clearTimeout(timer);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then((t) => {
        if (/^\s*</.test(t)) throw new Error('not csv');
        resolve(t);
      })
      .catch((e) => { clearTimeout(timer); reject(e); });
  });
}

function readCache() {
  try {
    const s = window.localStorage.getItem(CACHE_KEY);
    if (!s) return null;
    const o = JSON.parse(s);
    if (o && o.products && o.products.length) return o.products;
  } catch (_) {}
  return null;
}

function writeCache(products) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), products: products }));
  } catch (_) {}
}

/* ---------- build ---------- */

function buildRail(items) {
  ITEMS = items;
  track.innerHTML = '';
  dotsBox.innerHTML = '';
  nodes = [];
  index = 0;
  offset = 0;
  painted = -1;
  totalIdx.textContent = String(ITEMS.length);

  if (!ITEMS.length) {
    capName.textContent = 'مفيش منتجات في الشيت دلوقتي';
    capPrice.textContent = '';
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    return;
  }

  ITEMS.forEach((item, i) => {
    const el = document.createElement('article');
    el.className = 'hanger';
    el.dataset.i = String(i);
    el.innerHTML = `
      <span class="hook" aria-hidden="true"></span>
      <div class="frame"><img src="${item.img}" alt="${item.name}" draggable="false" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async"></div>`;
    const im = el.querySelector('img');
    im.addEventListener('error', () => {
      if (im.dataset.fallback) return;
      im.dataset.fallback = '1';
      im.src = IMG_DIR + 'logo.jpg';
    });
    track.appendChild(el);
    nodes.push(el);
  });

  ITEMS.forEach((item, i) => {
    const d = document.createElement('i');
    if (i === 0) d.className = 'on';
    dotsBox.appendChild(d);
  });
}

/* ---------- state ---------- */

let step = 0;
let offset = 0;
let velocity = 0;
let dragging = false;
let startX = 0;
let startOffset = 0;
let lastX = 0;
let lastMoveT = 0;
let downT = 0;
let moved = 0;
let downTarget = null;
let index = 0;
let swayAmp = reduceMotion ? 0 : 1.6;
let lastFrame = performance.now();
let target = null;
let wheelTimer = null;

function measure() {
  const styles = getComputedStyle(track);
  const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0;
  const w = nodes[0] ? nodes[0].getBoundingClientRect().width : 0;
  step = w + gap;
  offset = index * step;
  track.style.transform = `translate3d(${offset}px,0,0)`;
}

function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

function formatPrice(n) {
  const v = Number(n) || 0;
  if (v <= 0) return 'السعر على واتساب';
  return v.toLocaleString('en-US') + ' ج';
}

let painted = -1;

function setIndex(i, { animate = true } = {}) {
  if (!ITEMS.length) return;
  const next = clamp(i, 0, ITEMS.length - 1);
  index = next;
  if (next === painted) return;
  painted = next;
  const item = ITEMS[index];
  capName.textContent = item.name;
  capPrice.textContent = formatPrice(item.price);
  curIdx.textContent = String(index + 1);
  Array.from(dotsBox.children).forEach((d, k) => d.classList.toggle('on', k === index));
  prevBtn.disabled = index === 0;
  nextBtn.disabled = index === ITEMS.length - 1;
  if (animate) {
    caption.classList.remove('swap');
    void caption.offsetWidth;
    caption.classList.add('swap');
  }
  track.setAttribute('aria-label', `القطعة ${index + 1} من ${ITEMS.length}: ${item.name}`);
}

function goTo(i, instant = false) {
  if (!ITEMS.length) return;
  const dest = clamp(i, 0, ITEMS.length - 1) * step;
  if (instant || reduceMotion) {
    offset = dest;
    target = null;
    velocity = 0;
    setIndex(i);
  } else {
    target = dest;
  }
}

/* ---------- render loop ---------- */

function frame(now) {
  const dt = clamp((now - lastFrame) / 16.667, 0.2, 3);
  lastFrame = now;

  const min = 0;
  const max = (ITEMS.length - 1) * step;

  if (!dragging) {
    velocity *= Math.pow(0.86, dt);

    if (target !== null) {
      offset += (target - offset) * Math.min(1, 0.17 * dt);
      if (Math.abs(target - offset) < 0.5) { offset = target; target = null; }
    }

    if (offset < min) { offset += (min - offset) * 0.16; target = null; }
    if (offset > max) { offset += (max - offset) * 0.16; target = null; }
  }

  track.style.transform = `translate3d(${offset}px,0,0)`;

  const c = step ? offset / step : 0;
  const lean = reduceMotion ? 0 : clamp(velocity * 0.55, -8, 8);

  nodes.forEach((el, i) => {
    const d = i - c;
    const ad = Math.abs(d);
    const scale = Math.max(0.8, 1 - Math.min(ad, 1) * 0.15);
    const sway = reduceMotion ? 0 : Math.sin(now / 700 + i * 1.1) * swayAmp;
    const rot = lean * clamp(1 - ad * 0.5, 0, 1) + sway;
    el.style.transform = `translate3d(0,0,0) scale(${scale}) rotate(${rot}deg)`;
    el.style.opacity = String(clamp(1 - ad * 0.24, 0.3, 1));
    el.classList.toggle('is-center', Math.round(c) === i && ad < 0.55);
  });

  if (dragging && Math.abs(velocity) > 1) {
    swayAmp = Math.min(5.5, swayAmp + Math.abs(velocity) * 0.05);
  } else {
    swayAmp += (1.6 - swayAmp) * 0.02;
  }

  setIndex(Math.round(clamp(offset, min, max) / step));

  requestAnimationFrame(frame);
}

/* ---------- drag ---------- */

stage.addEventListener('pointerdown', (e) => {
  if (!ITEMS.length) return;
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  dragging = true;
  moved = 0;
  downTarget = e.target;
  startX = e.clientX;
  startOffset = offset;
  lastX = e.clientX;
  lastMoveT = performance.now();
  downT = lastMoveT;
  velocity = 0;
  target = null;
  stage.classList.add('is-dragging');
  stage.setPointerCapture(e.pointerId);
});

stage.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - startX;
  moved = Math.max(moved, Math.abs(dx));
  const minO = 0;
  const maxO = (ITEMS.length - 1) * step;
  let next = startOffset + dx;
  if (next < minO) next = minO + (next - minO) * 0.32;
  if (next > maxO) next = maxO + (next - maxO) * 0.32;
  offset = next;
  const now = performance.now();
  const dt = Math.max(8, now - lastMoveT);
  velocity = ((e.clientX - lastX) / dt) * 16.667;
  lastX = e.clientX;
  lastMoveT = now;
});

function endDrag(e) {
  if (!dragging) return;
  dragging = false;
  stage.classList.remove('is-dragging');
  try { stage.releasePointerCapture(e.pointerId); } catch (_) {}

  const quickTap = moved < 8 && performance.now() - downT < 500;
  if (quickTap) {
    const hit = downTarget && downTarget.closest ? downTarget.closest('.hanger') : null;
    if (hit) {
      const i = Number(hit.dataset.i);
      if (i === index) { openSheet(i); return; }
      goTo(i);
      return;
    }
  }

  // project the momentum, then glide to the nearest piece
  const min = 0;
  const max = (ITEMS.length - 1) * step;
  const projected = offset + velocity * 7;
  target = clamp(Math.round(projected / step) * step, min, max);
  if (Math.abs(velocity) < 0.6) {
    target = clamp(Math.round(clamp(offset, min, max) / step) * step, min, max);
  }
}

stage.addEventListener('pointerup', endDrag);
stage.addEventListener('pointercancel', endDrag);

stage.addEventListener('wheel', (e) => {
  if (!ITEMS.length) return;
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
    e.preventDefault();
    const min = 0, max = (ITEMS.length - 1) * step;
    target = null;
    velocity = 0;
    offset = clamp(offset + e.deltaX, min - step * 0.4, max + step * 0.4);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      target = clamp(Math.round(clamp(offset, min, max) / step) * step, min, max);
    }, 140);
  }
}, { passive: false });

track.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index + 1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index - 1); }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSheet(index); }
});

prevBtn.addEventListener('click', () => goTo(index - 1));
nextBtn.addEventListener('click', () => goTo(index + 1));

/* ---------- details sheet ---------- */

const sheet = document.getElementById('sheet');
const backdrop = document.getElementById('backdrop');
const sheetClose = document.getElementById('sheetClose');
const sheetImg = document.getElementById('sheetImg');
const sheetName = document.getElementById('sheetName');
const sheetPrice = document.getElementById('sheetPrice');
const sheetDesc = document.getElementById('sheetDesc');
const sheetKicker = document.getElementById('sheetKicker');
const sizePills = document.getElementById('sizePills');
const colorSwatches = document.getElementById('colorSwatches');
const waBtn = document.getElementById('waBtn');

let openItem = null;
let chosenSize = '';
let chosenColor = '';

function waLink() {
  const msg = `أهلاً H&R، عايزة أطلب «${openItem.name}» — مقاس ${chosenSize} — لون ${chosenColor}. متاح؟`;
  return `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
}

function paintChoices() {
  Array.from(sizePills.children).forEach((b) => {
    b.setAttribute('aria-pressed', String(b.textContent === chosenSize));
  });
  Array.from(colorSwatches.children).forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.color === chosenColor));
  });
  waBtn.href = waLink();
}

function openSheet(i) {
  if (!ITEMS[i]) return;
  openItem = ITEMS[i];
  chosenSize = openItem.sizes[Math.min(1, openItem.sizes.length - 1)];
  chosenColor = openItem.colors[0].name;

  sheetImg.src = openItem.img;
  sheetImg.alt = openItem.name;
  sheetName.textContent = openItem.name;
  sheetPrice.textContent = formatPrice(openItem.price);
  sheetDesc.textContent = openItem.desc;
  sheetKicker.textContent = `${openItem.category || 'من كولكشن الشتا'} · قطعة ${i + 1}`;

  sizePills.innerHTML = '';
  openItem.sizes.forEach((s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pill';
    b.textContent = s;
    b.addEventListener('click', () => { chosenSize = s; paintChoices(); });
    sizePills.appendChild(b);
  });

  colorSwatches.innerHTML = '';
  openItem.colors.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.dataset.color = c.name;
    b.innerHTML = `<span class="dot" style="background:${c.hex}"></span>${c.name}`;
    b.addEventListener('click', () => { chosenColor = c.name; paintChoices(); });
    colorSwatches.appendChild(b);
  });

  paintChoices();

  sheet.hidden = false;
  backdrop.hidden = false;
  document.documentElement.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    backdrop.classList.add('in');
    sheet.classList.add('in');
  });
  sheetClose.focus({ preventScroll: true });
}

function closeSheet() {
  backdrop.classList.remove('in');
  sheet.classList.remove('in');
  document.documentElement.style.overflow = '';
  const done = () => {
    sheet.hidden = true;
    backdrop.hidden = true;
    sheet.removeEventListener('transitionend', done);
  };
  sheet.addEventListener('transitionend', done);
  setTimeout(done, 500);
  track.focus({ preventScroll: true });
}

sheetClose.addEventListener('click', closeSheet);
backdrop.addEventListener('click', closeSheet);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !sheet.hidden) closeSheet();
});

/* ---------- boot ---------- */

function boot() {
  if (!ITEMS.length) return;
  measure();
  setIndex(0, { animate: false });
  requestAnimationFrame((t) => { lastFrame = t; frame(t); });
}

function start(items) {
  buildRail(items);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(boot);
  } else {
    window.addEventListener('load', boot);
  }
}

function loadFrom(urls) {
  const url = urls.shift();
  if (!url) return Promise.reject(new Error('no url'));
  return fetchCsv(url)
    .then((text) => {
      const items = buildProducts(text);
      if (!items.length) throw new Error('no products');
      return items;
    })
    .catch((err) => (urls.length ? loadFrom(urls) : Promise.reject(err)));
}

function run() {
  const cached = readCache();
  const fallback = (cached && cached.length) ? cached : (SNAP.products || []);
  const urls = [CFG.productsCsv, CFG.productsCsvAlt].filter(Boolean);
  if (!urls.length) { start(fallback); return; }

  loadFrom(urls)
    .then((items) => { writeCache(items); start(items); })
    .catch((err) => {
      if (window.console) console.warn('H&R: sheet not used, showing the saved copy —', err && err.message);
      start(fallback);
    });
}

let rt = null;
window.addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => {
    if (!ITEMS.length) return;
    const keep = index;
    measure();
    goTo(keep, true);
  }, 120);
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', run);
} else {
  run();
}
