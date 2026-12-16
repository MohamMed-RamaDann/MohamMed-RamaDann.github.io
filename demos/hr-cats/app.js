/* H&R — بروتوتايب «العلاقة جوه العلاقة»
   تصنيفات معلّقة كقطع كبيرة على سلك. تدوسي على تصنيف → القطع بتتنزّل من
   السلك وتاخد مكانه، والتصنيف اللي وراها بيتقفل. سحب بمومنتوم وتمرجح. */

(function () {
  'use strict';

  const WA = '201000852584';
  const $ = (id) => document.getElementById(id);

  const stage = $('stage');
  const wire = $('wire');
  const closet = $('closet');
  const catLayer = $('catLayer');
  const prodLayer = $('prodLayer');
  const catRailEl = $('catRail');
  const prodRailEl = $('prodRail');
  const drawerName = $('drawerName');
  const drawerCount = $('drawerCount');
  const backBtn = $('backBtn');
  const capName = $('capName');
  const capPrice = $('capPrice');
  const caption = $('caption');
  const dotsBox = $('dots');
  const curIdx = $('curIdx');
  const totalIdx = $('totalIdx');
  const prevBtn = $('prevBtn');
  const nextBtn = $('nextBtn');
  const hintText = $('hintText');
  const waBtn = $('waBtn');
  const modeNote = $('modeNote');

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const HANGER = '<svg viewBox="0 0 80 36" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M40 15V8"/><path d="M40 8c0-3 2.2-5.2 5-5.2 2.7 0 4.7 1.9 4.7 4.4 0 3.3-3.1 4.3-6.8 5.1"/>' +
    '<path d="M40 15 11 32"/><path d="M40 15 69 32"/><path d="M8 32h64"/></svg>';

  const state = { mode: 'sim', view: 'cats', cat: null, busy: false };

  /* ================= rail ================= */

  function makeRail(el, kind) {
    const st = {
      el: el,
      kind: kind,
      items: [],
      nodes: [],
      index: 0,
      offset: 0,
      velocity: 0,
      step: 0,
      dragging: false,
      active: false,
      amp: 0,
      idle: kind === 'cats' ? 0.34 : 0.62,
      lastFrame: performance.now(),
      target: null,
      painted: -1,
      startX: 0,
      startOffset: 0,
      lastX: 0,
      lastMoveT: 0,
      downT: 0,
      moved: 0,
      downTarget: null,
      suppressTap: false,
      suppressUntil: 0
    };

    st.measure = function () {
      const cs = getComputedStyle(st.el);
      const gap = parseFloat(cs.columnGap || cs.gap || '0') || 0;
      const w = st.nodes[0] ? st.nodes[0].offsetWidth : 0;
      const at = st.step ? st.offset / st.step : st.index;
      st.step = w + gap;
      st.offset = at * st.step;
      st.el.style.transform = 'translate3d(' + st.offset + 'px,0,0)';
    };

    st.build = function (items) {
      st.items = items;
      st.n = items.length;
      st.repeat = items.length > 1 ? 3 : 1;
      st.nodes = [];
      st.el.innerHTML = '';
      st.velocity = 0;
      st.target = null;
      st.painted = -1;

      for (let rep = 0; rep < st.repeat; rep++) {
      items.forEach(function (it, i) {
        let node;
        if (kind === 'cats') {
          node = document.createElement('article');
          node.className = 'item cat';
          node.dataset.i = String(i);
          node.style.setProperty('--t', it.tint);
          node.style.setProperty('--c', it.ink);
          node.innerHTML =
            '<span class="drop"><span class="swing">' +
              '<span class="hanger">' + HANGER + '</span>' +
              '<span class="cat-frame"><span class="cat-photo">' +
                '<img src="' + it.img + '" alt="" draggable="false" loading="eager" decoding="async">' +
              '</span></span>' +
              '<span class="cat-label"><strong>' + it.name + '</strong><em>' + it.count + ' قطعة</em></span>' +
            '</span></span>';
        } else {
          node = document.createElement('article');
          node.className = 'item prod';
          node.dataset.i = String(i);
          node.innerHTML =
            '<span class="drop"><span class="swing">' +
              '<span class="hanger">' + HANGER + '</span>' +
              '<span class="prod-frame">' +
                '<img src="' + it.img + '" alt="' + it.name + '" draggable="false" loading="lazy" decoding="async">' +
              '</span>' +
            '</span></span>';
          const img = node.querySelector('img');
          if (it.filter) img.style.filter = it.filter;
          img.addEventListener('error', function () {
            if (img.dataset.fb) return;
            img.dataset.fb = '1';
            img.src = 'logo.jpg';
          });
        }
        const im = node.querySelector('img');
        im.addEventListener('error', function () {
          if (im.dataset.fb) return;
          im.dataset.fb = '1';
          im.src = 'logo.jpg';
        });
        st.el.appendChild(node);
        st.nodes.push(node);
      });
      }

      st.index = st.n;
      st.measure();
      st.painted = -1;
      paintMeta();
    };

    st.current = function () {
      if (!st.items.length) return null;
      return st.items[st.currentIndex()];
    };

    st.currentIndex = function () {
      if (!st.items.length) return 0;
      const i = clamp(Math.round(st.offset / (st.step || 1)), 0, st.nodes.length - 1);
      return i % st.n;
    };

    st.goTo = function (i, instant) {
      if (!st.items.length) return;
      const dest = clamp(i, 0, st.nodes.length - 1) * st.step;
      if (instant || reduce) {
        st.offset = dest;
        st.target = null;
        st.velocity = 0;
        st.el.style.transform = 'translate3d(' + st.offset + 'px,0,0)';
        paintMeta();
      } else {
        st.target = dest;
      }
    };

    st.frame = function (now) {
      if (!st.active || !st.items.length) return;
      const dt = clamp((now - st.lastFrame) / 16.667, 0.2, 3);
      st.lastFrame = now;

      const min = 0;
      const max = (st.nodes.length - 1) * st.step;

      if (!st.dragging) {
        st.velocity *= Math.pow(0.86, dt);
        if (st.target !== null) {
          st.offset += (st.target - st.offset) * Math.min(1, 0.17 * dt);
          if (Math.abs(st.target - st.offset) < 0.5) { st.offset = st.target; st.target = null; }
        }
        if (st.offset < min) { st.offset += (min - st.offset) * 0.16; st.target = null; }
        if (st.offset > max) { st.offset += (max - st.offset) * 0.16; st.target = null; }
      }

      st.el.style.transform = 'translate3d(' + st.offset + 'px,0,0)';

      st.amp = st.idle + (st.amp - st.idle) * Math.pow(0.986, dt);

      const c = st.step ? st.offset / st.step : 0;
      const lean = clamp(st.velocity * 0.5, -7, 7);

      st.nodes.forEach(function (el, i) {
        const d = i - c;
        const ad = Math.abs(d);
        const scale = Math.max(0.8, 1 - Math.min(ad, 1) * 0.15);
        const sway = reduce ? 0 : Math.sin(now / 620 + i * 0.85) * st.amp;
        const rot = lean * clamp(1 - ad * 0.5, 0, 1) + sway;
        el.style.transform = 'translate3d(0,0,0) scale(' + scale + ') rotate(' + rot + 'deg)';
        el.style.opacity = String(clamp(1 - ad * 0.2, 0.32, 1));
        el.classList.toggle('is-center', Math.round(c) === i && ad < 0.55);
      });

      if (!st.dragging && st.target === null && Math.abs(st.velocity) < 0.3) {
        const ni = Math.round(st.offset / (st.step || 1));
        if (ni < st.n) { st.offset += st.n * st.step; st.el.style.transform = 'translate3d(' + st.offset + 'px,0,0)'; }
        else if (ni >= st.n * 2) { st.offset -= st.n * st.step; st.el.style.transform = 'translate3d(' + st.offset + 'px,0,0)'; }
      }

      const idx = st.currentIndex();
      if (idx !== st.painted) { st.painted = idx; paintMeta(); }
    };

    /* ---- drag ---- */

    st.el.addEventListener('pointerdown', function (e) {
      if (!st.active || !st.items.length) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      st.dragging = true;
      st.moved = 0;
      st.downTarget = e.target;
      st.startX = e.clientX;
      st.startOffset = st.offset;
      st.lastX = e.clientX;
      st.lastMoveT = performance.now();
      st.downT = st.lastMoveT;
      st.velocity = 0;
      st.target = null;
      st.el.classList.add('is-dragging');
      try { st.el.setPointerCapture(e.pointerId); } catch (_) {}
    });

    st.el.addEventListener('pointermove', function (e) {
      if (!st.dragging) return;
      const dx = e.clientX - st.startX;
      st.moved = Math.max(st.moved, Math.abs(dx));
      const min = 0;
      const max = (st.nodes.length - 1) * st.step;
      let next = st.startOffset + dx;
      if (next < min) next = min + (next - min) * 0.32;
      if (next > max) next = max + (next - max) * 0.32;
      st.offset = next;
      const now = performance.now();
      const dt = Math.max(8, now - st.lastMoveT);
      st.velocity = ((e.clientX - st.lastX) / dt) * 16.667;
      st.lastX = e.clientX;
      st.lastMoveT = now;
    });

    function endDrag(e) {
      if (!st.dragging) return;
      st.dragging = false;
      st.el.classList.remove('is-dragging');
      try { st.el.releasePointerCapture(e.pointerId); } catch (_) {}

      const quick = st.moved < 8 && performance.now() - st.downT < 620;

      if (quick) {
        const hit = st.downTarget && st.downTarget.closest ? st.downTarget.closest('.item') : null;
        if (hit) {
          const i = Number(hit.dataset.i);
          if (kind === 'cats') {
            openCategory(i);
            return;
          }
          if (i !== st.currentIndex()) { st.goTo(i); return; }
        }
      }

      const min = 0;
      const max = (st.nodes.length - 1) * st.step;
      const projected = st.offset + st.velocity * 7;
      let dest = clamp(Math.round(projected / st.step) * st.step, min, max);
      if (Math.abs(st.velocity) < 0.6) dest = clamp(Math.round(clamp(st.offset, min, max) / st.step) * st.step, min, max);
      st.target = dest;
      st.amp = clamp(st.idle + Math.abs(st.velocity) * 0.75, st.idle, 6.5);
    }

    st.el.addEventListener('pointerup', endDrag);
    st.el.addEventListener('pointercancel', endDrag);

    st.el.addEventListener('wheel', function (e) {
      if (!st.active || !st.items.length) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        const min = 0;
        const max = (st.nodes.length - 1) * st.step;
        st.target = null;
        st.velocity = 0;
        st.offset = clamp(st.offset + e.deltaX, min - st.step * 0.4, max + st.step * 0.4);
        clearTimeout(st.wheelTimer);
        st.wheelTimer = setTimeout(function () {
          st.target = clamp(Math.round(clamp(st.offset, min, max) / st.step) * st.step, min, max);
        }, 140);
      }
    }, { passive: false });

    st.el.addEventListener('keydown', function (e) {
      if (!st.items.length) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); st.goTo(st.currentIndex() + 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); st.goTo(st.currentIndex() - 1); }
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (kind === 'cats') openCategory(st.currentIndex());
        else if (waBtn.getAttribute('href')) window.open(waBtn.getAttribute('href'), '_blank', 'noopener');
      }
    });

    return st;
  }

  const catRail = makeRail(catRailEl, 'cats');
  const prodRail = makeRail(prodRailEl, 'prods');

  /* ================= meta ================= */

  function formatPrice(n) {
    const v = Number(n) || 0;
    if (v <= 0) return 'السعر على واتساب';
    return v.toLocaleString('en-US') + ' ج';
  }

  function paintDots(n, on) {
    if (dotsBox.children.length !== n) {
      dotsBox.innerHTML = '';
      for (let i = 0; i < n; i++) dotsBox.appendChild(document.createElement('i'));
    }
    Array.prototype.forEach.call(dotsBox.children, function (d, k) {
      d.classList.toggle('on', k === on);
    });
  }

  function paintMeta() {
    const rail = state.view === 'cats' ? catRail : prodRail;
    const it = rail.current();
    if (!it) return;

    if (state.view === 'cats') {
      const total = catRail.items.reduce(function (a, c) { return a + c.count; }, 0);
      capName.textContent = 'كل التصنيفات';
      capPrice.textContent = catRail.items.length + ' تصنيفات · ' + total + ' قطعة · دوسي على واحد يفتح';
      hintText.textContent = 'اسحبي التصنيفات، أو دوسي على أي تصنيف يفتح';
      waBtn.hidden = true;
      waBtn.removeAttribute('href');
    } else {
      capName.textContent = it.name;
      capPrice.textContent = formatPrice(it.price);
      hintText.textContent = 'اسحبي القطع — اللي في النص بتكبر';
      waBtn.hidden = false;
      waBtn.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('أهلاً H&R، عايزة أطلب «' + it.name + '» — متاح؟');
    }

    const idx = rail.currentIndex();
    curIdx.textContent = String(idx + 1);
    totalIdx.textContent = String(rail.items.length);
    paintDots(rail.items.length, idx);
    prevBtn.disabled = false;
    nextBtn.disabled = false;

    caption.classList.remove('swap');
    void caption.offsetWidth;
    caption.classList.add('swap');
  }

  prevBtn.addEventListener('click', function () {
    const rail = state.view === 'cats' ? catRail : prodRail;
    rail.goTo(rail.currentIndex() - 1);
  });
  nextBtn.addEventListener('click', function () {
    const rail = state.view === 'cats' ? catRail : prodRail;
    rail.goTo(rail.currentIndex() + 1);
  });

  /* ================= stage sizing ================= */

  let lastHeight = 0;
  function sizeStage(animate) {
    const layer = state.view === 'cats' ? catLayer : prodLayer;
    const h = Math.round(layer.offsetHeight);
    if (!h) return;
    if (!animate) {
      stage.style.transition = 'none';
      stage.style.height = h + 'px';
      void stage.offsetHeight;
      stage.style.transition = '';
    } else {
      stage.style.height = h + 'px';
    }
    lastHeight = h;
  }

  let resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      const rail = state.view === 'cats' ? catRail : prodRail;
      rail.measure();
      sizeStage(false);
    }, 120);
  });

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(function () {
      if (state.busy) return;
      sizeStage(false);
    });
    ro.observe(catLayer);
    ro.observe(prodLayer);
  }

  /* ================= open / close ================= */

  function clearDrops(nodes) {
    nodes.forEach(function (el) {
      const d = el.querySelector('.drop');
      if (!d) return;
      d.getAnimations().forEach(function (a) { try { a.cancel(); } catch (_) {} });
      d.style.transform = '';
      d.style.opacity = '';
    });
  }

  function catData() {
    const byCat = HR.byCat(state.mode);
    return HR.cats.map(function (c) {
      return {
        id: c.id,
        name: c.name,
        note: c.note,
        tint: c.tint,
        ink: c.ink,
        count: (byCat[c.id] || []).length,
        img: HR.catCover(c.id),
        items: byCat[c.id] || []
      };
    }).filter(function (c) { return c.count > 0; });
  }

  function openCategory(i) {
    if (state.busy || state.view !== 'cats') return;
    const cat = catRail.items[i];
    if (!cat) return;

    state.busy = true;
    state.view = 'prods';
    state.cat = cat;

    prodRail.build(cat.items);
    prodLayer.style.visibility = 'visible';
    prodLayer.removeAttribute('aria-hidden');
    catLayer.setAttribute('aria-hidden', 'true');

    closet.classList.add('is-open');
    drawerName.textContent = cat.name;
    drawerCount.textContent = cat.count + ' قطعة';
    closet.style.setProperty('--tint', cat.tint);

    const prodH = Math.round(prodLayer.offsetHeight);

    catRail.active = false;
    prodRail.active = true;
    prodRail.lastFrame = performance.now();
    prodRail.amp = reduce ? 0 : 2.4;

    if (reduce) {
      catLayer.style.visibility = 'hidden';
      catLayer.classList.add('is-hidden');
      stage.style.height = prodH + 'px';
      paintMeta();
      clearDrops(prodRail.nodes);
      state.busy = false;
      return;
    }

    /* التصنيفات بتترفع وتقفل */
    const ci = catRail.currentIndex();
    const out = catRail.nodes.map(function (el, k) {
      const d = Number(el.dataset.i) - ci;
      const lifted = k === ci;
      return el.querySelector('.drop').animate([
        { transform: 'translate3d(0,0,0) scale(1)', opacity: 1 },
        { transform: 'translate3d(' + (d * 20) + 'px,' + (lifted ? '-152%' : '-116%') + ',-40px) rotate(' + (lifted ? -6 : d * 1.8) + 'deg) scale(' + (lifted ? 1.04 : 1) + ')', opacity: 0 }
      ], {
        duration: 300,
        delay: Math.min(Math.abs(d), 3) * 20,
        easing: 'cubic-bezier(.45,0,.72,1)',
        fill: 'both'
      });
    });

    wire.animate([
      { transform: 'scaleY(1)' },
      { transform: 'scaleY(3.4)' },
      { transform: 'scaleY(1)' }
    ], { duration: 460, easing: 'ease-out' });

    /* القطع بتتنزّل من السلك */
    const drops = prodRail.nodes.map(function (el, k) {
      const drop = el.querySelector('.drop');
      const swing = el.querySelector('.swing');
      const dir = k % 2 ? 1 : -1;
      const delay = 210 + Math.min(k, 12) * 34;

      const a = drop.animate([
        { transform: 'translate3d(0,-102%,-150px) rotate(' + (dir * 7) + 'deg) scale(.88)', opacity: 0 },
        { transform: 'translate3d(0,-34%,-50px) rotate(0deg) scale(.97)', opacity: 1, offset: 0.62 },
        { transform: 'translate3d(0,0,0) rotate(0deg) scale(1)', opacity: 1 }
      ], {
        duration: 600,
        delay: delay,
        easing: 'cubic-bezier(.2,.86,.28,1.02)',
        fill: 'both'
      });
      a.finished.then(function () { a.cancel(); }).catch(function () {});

      swing.animate([
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(-2.6deg)' },
        { transform: 'rotate(1.7deg)' },
        { transform: 'rotate(-1deg)' },
        { transform: 'rotate(.4deg)' },
        { transform: 'rotate(0deg)' }
      ], { duration: 1300, delay: delay + 540, easing: 'ease-out' });

      return a;
    });

    setTimeout(function () {
      stage.style.height = prodH + 'px';
      paintMeta();
    }, 120);

    setTimeout(function () {
      catLayer.style.visibility = 'hidden';
      catLayer.classList.add('is-hidden');
      out.forEach(function (a) { try { a.cancel(); } catch (_) {} });
      clearDrops(catRail.nodes);
      catLayer.classList.add('is-fading');
      prodRailEl.focus({ preventScroll: true });
      state.busy = false;
    }, 1320);
  }

  function closeCategories() {
    if (state.busy || state.view !== 'prods') return;
    state.busy = true;

    /* التصنيفات تتبني وتاخد مكانها الأول (مخفية)، عشان الدولاب ما يفضاش ولا فريم */
    catRail.build(catRail.items);
    catRail.active = true;
    catRail.lastFrame = performance.now();
    catRail.amp = 1.8;
    catLayer.style.visibility = 'visible';
    catLayer.removeAttribute('aria-hidden');
    catLayer.classList.remove('is-hidden');
    catLayer.classList.add('is-fading');
    prodLayer.setAttribute('aria-hidden', 'true');

    const catH = Math.round(catLayer.offsetHeight);

    const pi = prodRail.currentIndex();
    const out = prodRail.nodes.map(function (el, k) {
      const d = Math.abs(k - pi);
      return el.querySelector('.drop').animate([
        { transform: 'translate3d(0,0,0)', opacity: 1 },
        { transform: 'translate3d(0,-100%,-90px) rotate(' + (k % 2 ? 6 : -6) + 'deg)', opacity: 0 }
      ], {
        duration: 260,
        delay: Math.min(d, 6) * 16,
        easing: 'cubic-bezier(.5,0,.75,1)',
        fill: 'both'
      });
    });

    wire.animate([
      { transform: 'scaleY(1)' },
      { transform: 'scaleY(3)' },
      { transform: 'scaleY(1)' }
    ], { duration: 420, easing: 'ease-out' });

    prodRail.active = false;
    closet.classList.remove('is-open');
    closet.style.setProperty('--tint', '#F7F2EA');

    if (reduce) {
      prodLayer.style.visibility = 'hidden';
      catLayer.classList.remove('is-fading');
      stage.style.height = catH + 'px';
      state.view = 'cats';
      state.cat = null;
      paintMeta();
      state.busy = false;
      return;
    }

    /* التصنيفات تبدأ تبان والقطع لسه بتقفل — مفيش لحظة فاضية */
    setTimeout(function () {
      stage.style.height = catH + 'px';
      catLayer.classList.remove('is-fading');
    }, 120);

    setTimeout(function () {
      prodLayer.style.visibility = 'hidden';
      out.forEach(function (a) { try { a.cancel(); } catch (_) {} });
      clearDrops(prodRail.nodes);
      state.view = 'cats';
      state.cat = null;
      paintMeta();
      catRailEl.focus({ preventScroll: true });
      state.busy = false;
    }, 560);
  }

  backBtn.addEventListener('click', closeCategories);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.view === 'prods') closeCategories();
  });

  /* ================= boot ================= */

  function gentleEntrance() {
    if (reduce) return;
    catRail.nodes.forEach(function (el, i) {
      const drop = el.querySelector('.drop');
      const swing = el.querySelector('.swing');
      const a = drop.animate([
        { transform: 'translate3d(0,-16px,0)', opacity: 0 },
        { transform: 'translate3d(0,0,0)', opacity: 1 }
      ], { duration: 520, delay: 60 + i * 70, easing: 'cubic-bezier(.22,.68,0,1)', fill: 'both' });
      a.finished.then(function () { a.cancel(); }).catch(function () {});
      swing.animate([
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(-2.1deg)' },
        { transform: 'rotate(1.3deg)' },
        { transform: 'rotate(-.6deg)' },
        { transform: 'rotate(.2deg)' },
        { transform: 'rotate(0deg)' }
      ], { duration: 1500, delay: 300 + i * 90, easing: 'ease-out' });
    });
  }

  function rebuild(entrance) {
    state.view = 'cats';
    state.cat = null;
    state.busy = true;
    prodLayer.style.visibility = 'hidden';
    prodLayer.setAttribute('aria-hidden', 'true');
    catLayer.style.visibility = 'visible';
    catLayer.removeAttribute('aria-hidden');
    catLayer.classList.remove('is-hidden');
    closet.classList.remove('is-open');
    closet.style.setProperty('--tint', '#F7F2EA');

    catRail.build(catData());
    catRail.active = true;
    catRail.lastFrame = performance.now();
    catRail.amp = 0.34;
    sizeStage(false);
    paintMeta();

    if (entrance) gentleEntrance();
    setTimeout(function () { state.busy = false; }, entrance ? 700 : 0);
  }

  document.querySelectorAll('.seg-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (state.busy && state.view !== 'cats') return;
      const m = btn.dataset.mode;
      if (m === state.mode) return;
      state.mode = m;
      document.querySelectorAll('.seg-btn').forEach(function (b) {
        const on = b.dataset.mode === m;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      modeNote.textContent = m === 'sim'
        ? 'المحاكاة بتكرر صور الشيت نفسها بدرجات لون عشان تشوفي الشكل على 48 — مفيش منتجات ولا أسماء مخترعة.'
        : 'دي الـ9 قطع الحقيقية اللي في شيت المحل دلوقتي، بنفس التصنيفات.';
      rebuild(true);
    });
  });

  /* الحلقة الرئيسية */
  function loop(now) {
    catRail.frame(now);
    prodRail.frame(now);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* الإقلاع: نستنى الخطوط والصور */
  function boot() {
    rebuild(true);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { setTimeout(boot, 60); });
    setTimeout(function () { if (!catRail.items.length) boot(); }, 1400);
  } else {
    boot();
  }
})();
