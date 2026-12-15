/* H&R for Women — demo rail
   Drag / swipe the clothes on the wire. Center piece scales up, name + price show. */

const WA = '201000852584';

const ITEMS = [
  {
    name: 'جاكيت بافر زيتي طويل',
    price: 1450,
    img: 'assets/img/1.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'زيتي', hex: '#6C6A4F' }, { name: 'بيج', hex: '#CBB99C' }],
    desc: 'بافر مستورد طويل بيغطي لتحت الركبة، قفل بسحاب وقبعة بفرو تشيلها وتلبسيها. دافي من غير ما يبقى تقيل.'
  },
  {
    name: 'بيجامة كرز',
    price: 590,
    img: 'assets/img/2.jpg',
    sizes: ['S', 'M', 'L'],
    colors: [{ name: 'أوف وايت', hex: '#F0E7DA' }, { name: 'أحمر', hex: '#B03636' }],
    desc: 'قطن ناعم مطبوع كرز، قصة واسعة والبنتلونة باستك. مريحة للبيت والنوم والصباحات الباردة.'
  },
  {
    name: 'جاكيت بافر بني بفرو',
    price: 1650,
    img: 'assets/img/3.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'بني', hex: '#6B4630' }, { name: 'كافيه', hex: '#8A6A4B' }],
    desc: 'أقوى قطعة في الشتا: بافر بني غامق وقبعة فرو كبيرة. بيتلبس على كله، من الجينز للفستان.'
  },
  {
    name: 'طقم شتوي أزرق',
    price: 650,
    img: 'assets/img/4.jpg',
    sizes: ['S', 'M', 'L'],
    colors: [{ name: 'أزرق ملكي', hex: '#26356B' }],
    desc: 'توب مخمل وأزرق مع بنتلون مطبوع. طقم جاهز من غير تفكير، وشكله أغلى من سعره.'
  },
  {
    name: 'كوت طويل بيج',
    price: 1550,
    img: 'assets/img/5.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'بيج', hex: '#C4AE8C' }, { name: 'كافيه', hex: '#9C8163' }],
    desc: 'كوت طويل بحزام في الوسط وقبعة فرو. بيدفي وبيظبط الطول في نفس الوقت.'
  },
  {
    name: 'بيجامة نجوم كحلي',
    price: 640,
    img: 'assets/img/6.jpg',
    sizes: ['S', 'M', 'L'],
    colors: [{ name: 'كحلي', hex: '#232A45' }],
    desc: 'ساتان ناعم بنقشة نجوم، أزرار قدام وربطة في الوسط. قطعة تتحب من أول لبسة.'
  },
  {
    name: 'جاكيت بافر أبيض',
    price: 1350,
    img: 'assets/img/7.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'أوف وايت', hex: '#EFE8DC' }],
    desc: 'بافر أبيض قصير بقبعة فرو، بيتلبس على أي حاجة ويفتح الشكل. مقاسه مظبوط مش واسع.'
  },
  {
    name: 'بيجامة بامبينك',
    price: 560,
    img: 'assets/img/8.jpg',
    sizes: ['S', 'M', 'L'],
    colors: [{ name: 'بامبينك', hex: '#E7A7B4' }],
    desc: 'طقم مبطّن خفيف بلون البامبينك، دافي وخفيف على الجسم. بنطلون باستك بوسط عالي.'
  },
  {
    name: 'طقم هودي ورد',
    price: 690,
    img: 'assets/img/9.jpg',
    sizes: ['S', 'M', 'L'],
    colors: [{ name: 'وردي', hex: '#E3A0B0' }, { name: 'لبني', hex: '#B7C6D8' }],
    desc: 'هودي بقبعة ورباط مع بنطلون مطابق، جوّه فرو خفيف. طقم البيت اللي بتستني تلبسه.'
  }
];

const AR_DIGITS = false; // keep latin numerals, as used on shop pages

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

/* ---------- build ---------- */

const nodes = ITEMS.map((item, i) => {
  const el = document.createElement('article');
  el.className = 'hanger';
  el.dataset.i = String(i);
  el.innerHTML = `
    <span class="hook" aria-hidden="true"></span>
    <div class="frame"><img src="${item.img}" alt="${item.name}" draggable="false" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async"></div>`;
  track.appendChild(el);
  return el;
});

ITEMS.forEach((item, i) => {
  const d = document.createElement('i');
  if (i === 0) d.className = 'on';
  dotsBox.appendChild(d);
});
totalIdx.textContent = String(ITEMS.length);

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
  return n.toLocaleString('en-US') + ' ج';
}

let painted = -1;

function setIndex(i, { animate = true } = {}) {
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
  openItem = ITEMS[i];
  chosenSize = openItem.sizes[Math.min(1, openItem.sizes.length - 1)];
  chosenColor = openItem.colors[0].name;

  sheetImg.src = openItem.img;
  sheetImg.alt = openItem.name;
  sheetName.textContent = openItem.name;
  sheetPrice.textContent = formatPrice(openItem.price);
  sheetDesc.textContent = openItem.desc;
  sheetKicker.textContent = `من كولكشن الشتا · قطعة ${i + 1}`;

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
  measure();
  setIndex(0, { animate: false });
  requestAnimationFrame((t) => { lastFrame = t; frame(t); });
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(boot);
} else {
  window.addEventListener('load', boot);
}

let rt = null;
window.addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => {
    const keep = index;
    measure();
    goTo(keep, true);
  }, 120);
});
