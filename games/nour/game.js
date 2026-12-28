'use strict';
/* نور — لعبة الفوانيس. كل الرسومات والصوت مولّدة بالكود. */
(function () {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  // ---------- canvas ----------
  const cvs = document.getElementById('game');
  const ctx = cvs.getContext('2d', { alpha: false });
  let W = 0, H = 0, DPR = 1;

  // ---------- dom ----------
  const elMenu = document.getElementById('menu');
  const elOver = document.getElementById('over');
  const elHud = document.getElementById('hud');
  const elScore = document.getElementById('score');
  const elBestHud = document.getElementById('bestHud');
  const elLanternHud = document.getElementById('lanternHud');
  const elBestMenu = document.getElementById('bestMenu');
  const elFinalScore = document.getElementById('finalScore');
  const elFinalLanterns = document.getElementById('finalLanterns');
  const elFinalSparks = document.getElementById('finalSparks');
  const elFinalBest = document.getElementById('finalBest');
  const elRecord = document.getElementById('record');
  const elMute = document.getElementById('mute');

  // ---------- storage ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  // ---------- audio (كل الأصوات مولّدة) ----------
  const Sound = {
    ctx: null, master: null, delay: null, muted: !!store.get('nour.muted', false),
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.ctx.destination);
      // صدى ناعم للجرس
      const dl = this.ctx.createDelay(0.5);
      dl.delayTime.value = 0.19;
      const fb = this.ctx.createGain(); fb.gain.value = 0.3;
      const wet = this.ctx.createGain(); wet.gain.value = 0.22;
      dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(this.master);
      this.delay = dl;
      this.startAmbient();
    },
    setMuted(m) {
      this.muted = m; store.set('nour.muted', m);
      if (this.master) this.master.gain.value = m ? 0 : 0.85;
      elMute.textContent = m ? '🔇' : '🔊';
      const mm = document.getElementById('muteMenu');
      if (mm) mm.textContent = m ? '🔇' : '🔊';
    },
    startAmbient() {
      const c = this.ctx;
      const g = c.createGain(); g.gain.value = 0.0; g.connect(this.master);
      g.gain.linearRampToValueAtTime(0.055, c.currentTime + 3);
      [73.42, 110, 146.83].forEach((f, i) => {
        const o = c.createOscillator(); o.type = i === 2 ? 'triangle' : 'sine';
        o.frequency.value = f * (1 + (i - 1) * 0.0015);
        const og = c.createGain(); og.gain.value = i === 2 ? 0.25 : 0.55;
        const lfo = c.createOscillator(); lfo.frequency.value = 0.06 + i * 0.031;
        const lg = c.createGain(); lg.gain.value = 0.22;
        lfo.connect(lg); lg.connect(og.gain);
        o.connect(og); og.connect(g); o.start(); lfo.start();
      });
    },
    tone(freq, dur, type, vol, when, glideTo) {
      if (!this.ctx || this.muted) return;
      const c = this.ctx, t0 = c.currentTime + (when || 0);
      const o = c.createOscillator(); o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, t0);
      if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(this.master);
      if (this.delay) g.connect(this.delay);
      o.start(t0); o.stop(t0 + dur + 0.02);
    },
    noise(dur, f0, f1, vol) {
      if (!this.ctx || this.muted) return;
      const c = this.ctx, t0 = c.currentTime;
      const n = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, n, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = c.createBufferSource(); src.buffer = buf;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(f0, t0);
      bp.frequency.exponentialRampToValueAtTime(Math.max(80, f1), t0 + dur);
      const g = c.createGain(); g.gain.setValueAtTime(vol || 0.12, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(bp); bp.connect(g); g.connect(this.master);
      src.start(t0);
    },
    // سلّم حجاز — إحساس شرقي
    chime(i) {
      const scale = [0, 1, 4, 5, 7, 8, 11];
      const idx = ((i % 7) + 7) % 7, oct = Math.floor(i / 7);
      const f = 146.83 * Math.pow(2, (scale[idx] + 12 * (oct + 1)) / 12);
      this.tone(f, 0.85, 'triangle', 0.13);
      this.tone(f * 2, 0.5, 'sine', 0.05, 0.01);
    },
    spark() { this.tone(1500, 0.12, 'sine', 0.07, 0, 2100); },
    whoosh() { this.noise(0.28, 1700, 320, 0.09); },
    fail() {
      this.tone(220, 0.5, 'triangle', 0.1, 0);
      this.tone(164.8, 0.7, 'triangle', 0.09, 0.12);
      this.tone(110, 0.9, 'sine', 0.08, 0.26);
    },
    go() {
      this.tone(293.7, 0.3, 'triangle', 0.09, 0);
      this.tone(440, 0.35, 'triangle', 0.08, 0.09);
      this.tone(587.3, 0.5, 'triangle', 0.07, 0.18);
    }
  };

  // ---------- state ----------
  const S = {
    mode: 'menu',      // menu | play | over
    camY: 0, camYTarget: 0,
    lanterns: [], sparks: [], parts: [], rings: [], trail: [], floaters: [],
    fire: { x: 0, y: 0, vx: 0, vy: 0 },
    orbit: null,       // {l, r, a, dir, w}
    fly: null,         // {travelled}
    lastL: null,
    score: 0, lit: 0, sparksGot: 0, mult: 1,
    best: store.get('nour.best', 0),
    shake: 0, shakeT: 0, light: 0,
    inputLock: 0, overT: 0, genY: 0, genX: 0,
    t: 0, menuT: 0
  };

  const ORBIT_MIN = 40, ORBIT_MAX = 86, CAPTURE_R = 86, FLY_SPEED = 545, MISS_LIMIT = 720;

  function screenY(wy) { return wy - S.camY + H / 2; }
  function screenX(wx) { return wx; }

  // ---------- world building ----------
  function makeLantern(x, y, i) {
    return {
      x, y, bx: x, by: y, lit: false, glow: 0, ph: rand(0, TAU),
      kind: 'static', amp: 0, w: 0, cx: x, cy: y, R: 0, id: i
    };
  }

  function nextLantern() {
    const n = S.lit;
    const gap = clamp(202 + n * 4.4, 202, 330);
    const margin = 56;
    let dx = rand(-150, 150);
    if (S.genX + dx < margin) dx = Math.abs(dx) * 0.55 + 26;
    if (S.genX + dx > W - margin) dx = -Math.abs(dx) * 0.55 - 26;
    const x = clamp(S.genX + dx, margin, W - margin);
    const y = S.genY - gap;
    const l = makeLantern(x, y, S.lanterns.length);
    // حركة بعد ما اللاعب يسخّن
    if (n >= 9 && Math.random() < 0.3) { l.kind = 'drift'; l.amp = rand(38, 92); l.w = rand(0.7, 1.3); }
    else if (n >= 18 && Math.random() < 0.26) { l.kind = 'orbit'; l.R = rand(42, 78); l.w = rand(0.45, 0.85); l.cx = x; l.cy = y; }
    S.lanterns.push(l);
    DBG.push({e:'gen', id:l.id, x:Math.round(x), y:Math.round(y), kind:l.kind});
    // شهب بين الفوانيس
    const sparks = Math.random() < 0.72 ? randi(1, 2) : 0;
    for (let k = 0; k < sparks; k++) {
      const t = rand(0.25, 0.75);
      const px = lerp(S.genX, x, t) + rand(-58, 58);
      const py = lerp(S.genY, y, t) + rand(-30, 30);
      S.sparks.push({ x: clamp(px, 24, W - 24), y: py, got: false, ph: rand(0, TAU), pop: 0 });
    }
    S.genX = x; S.genY = y;
  }

  function resetWorld(menu) {
    S.lanterns.length = 0; S.sparks.length = 0; S.parts.length = 0;
    S.rings.length = 0; S.trail.length = 0; S.floaters.length = 0;
    S.score = 0; S.lit = 0; S.sparksGot = 0; S.mult = 1;
    S.shake = 0; S.light = 0; S.overT = 0;
    S.genX = W / 2; S.genY = 0;
    const first = makeLantern(menu ? W * 0.22 : W / 2, 0, 0);
    if (menu) { first.lit = true; first.glow = 1; }
    S.lanterns.push(first);
    S.camY = 0; S.camYTarget = 0;
    S.orbit = { l: first, r: menu ? 70 : 62, a: -Math.PI / 2, dir: 1, w: menu ? 1.15 : 2.5 };
    S.fly = null; S.lastL = first;
    S.fire.x = first.x + Math.cos(S.orbit.a) * S.orbit.r;
    S.fire.y = first.y + Math.sin(S.orbit.a) * S.orbit.r;
    for (let i = 0; i < 3; i++) nextLantern();
    if (menu) {
      S.lanterns[1].lit = true; S.lanterns[1].glow = 1;
      S.lanterns[2].lit = true; S.lanterns[2].glow = 0.8;
      S.lit = 1; S.score = 0;
    } else {
      first.lit = true; first.glow = 1; S.lit = 1; S.score = 1;
    }
    updateHud();
    updateHud();
  }

  function ensureAhead() {
    let guard = 0;
    while (S.genY > S.camY - H * 1.25 && guard++ < 40) nextLantern();
  }

  function pruneBehind() {
    const cut = S.camY + H * 1.6;
    while (S.lanterns.length > 4 && S.lanterns[0].y > cut && S.lanterns[0] !== (S.orbit && S.orbit.l)) {
      S.lanterns.shift();
    }
    while (S.sparks.length > 40) S.sparks.shift();
  }

  function updateHud() {
    if (elScore.textContent !== String(S.score)) {
      elScore.classList.remove('bump');
      void elScore.offsetWidth;
      elScore.classList.add('bump');
    }
    elScore.textContent = S.score;
    elLanternHud.textContent = S.lit;
    elBestHud.textContent = S.best;
    elBestMenu.textContent = S.best;
  }
  const DBG = window.__DBG = [];

  // ---------- effects ----------
  function burst(x, y, n, warm, spd, life) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), v = rand(spd * 0.25, spd);
      S.parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        life: rand(life * 0.55, life), max: life,
        r: rand(1.2, 3.4), warm
      });
    }
  }
  function addFloat(x, y, text, warm) {
    S.floaters.push({ x, y, text, warm, life: 0.95, max: 0.95 });
  }
  function addRing(x, y, r0, r1, dur, warm) { S.rings.push({ x, y, r0, r1, t: 0, dur, warm }); }
  function shake(m) { S.shake = Math.max(S.shake, m); S.shakeT = 0.32; }

  // ---------- gameplay ----------
  function orbitSpeed() { return 2.35 + Math.min(2.05, S.lit * 0.045); }

  function release() {
    if (!S.orbit) return;
    const o = S.orbit;
    const ux = -Math.sin(o.a) * o.dir, uy = Math.cos(o.a) * o.dir;
    S.fire.vx = ux * FLY_SPEED; S.fire.vy = uy * FLY_SPEED;
    S.fly = { travelled: 0 };
    S.leftLast = false;
    S.orbit = null;
    DBG.push({e:'rel', x:Math.round(f.x), y:Math.round(f.y), ux:Math.round(ux), uy:Math.round(uy), t:Math.round(S.t*100)/100});
    Sound.whoosh();
    addRing(S.fire.x, S.fire.y, 6, 34, 0.32, false);
    for (let i = 0; i < 5; i++) {
      const a = Math.atan2(uy, ux) + rand(-0.9, 0.9);
      S.parts.push({ x: S.fire.x, y: S.fire.y, vx: Math.cos(a) * rand(40, 130), vy: Math.sin(a) * rand(40, 130), life: rand(0.2, 0.42), max: 0.42, r: rand(1, 2.4), warm: false });
    }
  }

  function capture(l) {
    const f = S.fire;
    const dx = f.x - l.x, dy = f.y - l.y;
    const d = Math.hypot(dx, dy) || 1;
    const cross = dx * f.vy - dy * f.vx;
    const dir = cross >= 0 ? 1 : -1;
    const a = Math.atan2(dy, dx);
    S.orbit = { l, r: clamp(d, ORBIT_MIN, ORBIT_MAX), a, dir, w: orbitSpeed() };
    S.fly = null; S.lastL = l; S.leftLast = false;
    DBG.push({e:'cap', id:l.id, d:Math.round(d), r:Math.round(clamp(d,ORBIT_MIN,ORBIT_MAX)), t:Math.round(S.t*100)/100});

    if (!l.lit) {
      l.lit = true; l.glow = 0;
      S.lit++;
      S.score += S.mult;
      addFloat(l.x, l.y - 46, '+' + S.mult, true);
      burst(l.x, l.y, 20, true, 190, 0.85);
      addRing(l.x, l.y, 10, 96, 0.55, true);
      shake(7);
      Sound.chime(S.lit + 3);
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
      S.mult = Math.min(6, 1 + Math.floor(S.lit / 6));
      updateHud();
    } else {
      addRing(l.x, l.y, 8, 46, 0.4, true);
      Sound.tone(196, 0.16, 'sine', 0.05);
    }
  }

  function tryCapture() {
    const f = S.fire;
    let bestL = null, bestD = 1e9;
    for (let i = 0; i < S.lanterns.length; i++) {
      const l = S.lanterns[i];
      if (l === S.lastL && !S.leftLast) continue;
      const d = Math.hypot(l.x - f.x, l.y - f.y);
      if (d < CAPTURE_R && d < bestD) { bestD = d; bestL = l; }
    }
    if (bestL) capture(bestL);
  }

  function gameOver() {
    if (S.mode !== 'play') return;
    DBG.push({e:'over', x:Math.round(S.fire.x), y:Math.round(S.fire.y), t:Math.round(S.t*100)/100});
    S.mode = 'over'; S.overT = 0; S.overShown = false;
    S.orbit = null; S.fly = null;
    Sound.fail(); shake(11);
    burst(S.fire.x, S.fire.y, 14, false, 120, 0.7);
    if (S.score > S.best) {
      S.best = S.score; store.set('nour.best', S.best); S.newRecord = true;
    } else S.newRecord = false;
    updateHud();
  }

  function showOver() {
    S.overShown = true;
    elFinalScore.textContent = S.score;
    elFinalLanterns.textContent = S.lit;
    elFinalSparks.textContent = S.sparksGot;
    elFinalBest.textContent = S.best;
    elRecord.classList.toggle('hidden', !S.newRecord);
    elHud.classList.remove('on');
    elOver.classList.remove('hidden');
    elOver.classList.add('fade-in');
    setTimeout(() => elOver.classList.remove('fade-in'), 520);
  }

  // ---------- update ----------
  function updateLanterns(dt) {
    for (let i = 0; i < S.lanterns.length; i++) {
      const l = S.lanterns[i];
      if (l.kind === 'drift') l.x = clamp(l.bx + Math.sin(S.t * l.w + l.ph) * l.amp, 44, W - 44);
      else if (l.kind === 'orbit') {
        const a = S.t * l.w + l.ph;
        l.x = clamp(l.cx + Math.cos(a) * l.R, 44, W - 44);
        l.y = l.cy + Math.sin(a) * l.R;
      }
      if (l.lit && l.glow < 1) l.glow = Math.min(1, l.glow + dt * 2.6);
    }
  }

  function updateParts(dt) {
    for (let i = S.parts.length - 1; i >= 0; i--) {
      const p = S.parts[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 1 - 2.1 * dt; p.vy = p.vy * (1 - 2.1 * dt) + 26 * dt;
      p.life -= dt;
      if (p.life <= 0) S.parts.splice(i, 1);
    }
    for (let i = S.floaters.length - 1; i >= 0; i--) {
      const fl = S.floaters[i];
      fl.y -= 26 * dt; fl.life -= dt;
      if (fl.life <= 0) S.floaters.splice(i, 1);
    }
    for (let i = S.rings.length - 1; i >= 0; i--) {
      const r = S.rings[i];
      r.t += dt;
      if (r.t >= r.dur) S.rings.splice(i, 1);
    }
    if (S.shakeT > 0) { S.shakeT -= dt; if (S.shakeT <= 0) S.shake = 0; }
  }

  function updatePlay(dt) {
    const f = S.fire;
    updateLanterns(dt);

    if (S.orbit) {
      const o = S.orbit;
      o.a += o.dir * o.w * dt;
      f.x = o.l.x + Math.cos(o.a) * o.r;
      f.y = o.l.y + Math.sin(o.a) * o.r;
      if (DEMO) autopilot();
    } else if (S.fly) {
      f.x += f.vx * dt; f.y += f.vy * dt;
      S.fly.travelled += FLY_SPEED * dt;
      if (Math.random() < dt * 55) {
        S.parts.push({
          x: f.x + rand(-4, 4), y: f.y + rand(-4, 4),
          vx: -f.vx * 0.07 + rand(-24, 24), vy: -f.vy * 0.07 + rand(-24, 24),
          life: rand(0.25, 0.6), max: 0.6, r: rand(0.8, 2.1), warm: false
        });
      }
      if (S.lastL) {
        const d = Math.hypot(f.x - S.lastL.x, f.y - S.lastL.y);
        if (d > CAPTURE_R * 1.02) S.leftLast = true;
      }
      tryCapture();
      if (S.fly && S.fly.travelled > MISS_LIMIT) { gameOver(); return; }
    }

    // الشهب
    for (let i = 0; i < S.sparks.length; i++) {
      const sp = S.sparks[i];
      if (sp.got) continue;
      if (Math.hypot(sp.x - f.x, sp.y - f.y) < 27) {
        sp.got = true; sp.pop = 1;
        S.sparksGot++; S.score += 3 * S.mult;
        addFloat(sp.x, sp.y - 22, '+' + (3 * S.mult), false);
        burst(sp.x, sp.y, 8, false, 130, 0.5);
        Sound.spark(); updateHud();
      }
    }

    // الذيل
    S.trail.push({ x: f.x, y: f.y });
    if (S.trail.length > 20) S.trail.shift();

    ensureAhead();
    pruneBehind();
    S.light = clamp(S.lit / 34, 0, 1);
  }

  function updateMenu(dt) {
    updateLanterns(dt);
    const o = S.orbit;
    if (o) {
      o.a += o.dir * o.w * dt;
      S.fire.x = o.l.x + Math.cos(o.a) * o.r;
      S.fire.y = o.l.y + Math.sin(o.a) * o.r;
    }
    S.trail.push({ x: S.fire.x, y: S.fire.y });
    if (S.trail.length > 20) S.trail.shift();
    S.camY = S.fire.y - H * 0.26 + Math.sin(S.t * 0.35) * 12;
  }

  function updateOver(dt) {
    updateLanterns(dt);
    const f = S.fire;
    f.vy += 520 * dt; f.vx *= 0.99;
    f.x += f.vx * dt; f.y += f.vy * dt;
    S.overT += dt;
    if (S.overT > 0.95 && !S.overShown) showOver();
  }

  function update(dt) {
    S.t += dt;
    if (S.mode === 'menu') updateMenu(dt);
    else if (S.mode === 'play') updatePlay(dt);
    else updateOver(dt);

    if (S.mode !== 'menu') {
      const target = S.fire.y - H * 0.12;
      S.camY += (target - S.camY) * (1 - Math.exp(-dt * 7.5));
    }
    updateParts(dt);
  }

  // ---------- autopilot (للديمو والصور فقط) ----------
  function autopilot() {
    const f = S.fire, o = S.orbit;
    if (!o) return;
    const ux = -Math.sin(o.a) * o.dir, uy = Math.cos(o.a) * o.dir;
    let target = null, td = 1e9;
    for (const l of S.lanterns) {
      if (l.lit || l === o.l) continue;
      if (l.y > f.y - 40) continue;
      const d = Math.abs(l.y - f.y);
      if (d < td) { td = d; target = l; }
    }
    if (!target) return;
    const px = target.x - f.x, py = target.y - f.y;
    const fwd = px * ux + py * uy;
    const perp = Math.abs(px * uy - py * ux);
    const best = (fwd > 30 && perp < CAPTURE_R * 0.55) ? target : null;
    if (best) release();
  }

  // ---------- input ----------
  function onPress(e) {
    if (e && e.cancelable) e.preventDefault();
    if (performance.now() < S.inputLock) return;
    Sound.init();
    if (S.mode === 'play' && S.orbit) release();
  }
  window.addEventListener('pointerdown', onPress, { passive: false });
  window.addEventListener('touchstart', function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', function (e) {
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp') {
      e.preventDefault();
      if (S.mode === 'menu') start(); else if (S.mode === 'over') { if (S.overShown) start(); } else onPress(null);
    }
  });

  function start() {
    Sound.init(); Sound.go();
    S.mode = 'play';
    resetWorld(false);
    S.trail.length = 0;
    elMenu.classList.add('hidden');
    elOver.classList.add('hidden');
    elHud.classList.add('on');
    S.inputLock = performance.now() + 340;
    S.overShown = false;
  }
  function goHome() {
    S.mode = 'menu';
    resetWorld(true);
    elOver.classList.add('hidden');
    elHud.classList.remove('on');
    elMenu.classList.remove('hidden');
    S.inputLock = performance.now() + 260;
  }
  document.getElementById('startBtn').addEventListener('click', function (e) { e.stopPropagation(); start(); });
  document.getElementById('againBtn').addEventListener('click', function (e) { e.stopPropagation(); start(); });
  document.getElementById('homeBtn').addEventListener('click', function (e) { e.stopPropagation(); goHome(); });
  function toggleMute(e) {
    if (e) e.stopPropagation();
    Sound.init(); Sound.setMuted(!Sound.muted);
  }
  elMute.addEventListener('click', toggleMute);
  const elMuteMenu = document.getElementById('muteMenu');
  if (elMuteMenu) elMuteMenu.addEventListener('click', toggleMute);
  // ---------- sprites ----------
  let sprGlow = null, sprCool = null, sprLit = null, sprUnlit = null;
  let bgGrad = null, vigGrad = null, stars = [], city = [], moonGrad = null, nebula = [];
  let sprNebA = null, sprNebB = null;

  function offscreen(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function makeGlow(color, size) {
    const c = offscreen(size, size), g = c.getContext('2d');
    const r = size / 2;
    const gr = g.createRadialGradient(r, r, 0, r, r, r);
    gr.addColorStop(0, color.replace('%A', '0.95'));
    gr.addColorStop(0.25, color.replace('%A', '0.42'));
    gr.addColorStop(0.55, color.replace('%A', '0.12'));
    gr.addColorStop(1, color.replace('%A', '0'));
    g.fillStyle = gr; g.fillRect(0, 0, size, size);
    return c;
  }
  function paintLantern(g, lit) {
    const cx = 36, cy = 54;
    g.lineCap = 'round';
    // حبل
    g.strokeStyle = lit ? 'rgba(255,225,170,.75)' : 'rgba(255,207,107,.3)';
    g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(cx, 6); g.lineTo(cx, 20); g.stroke();
    // غطا
    g.beginPath();
    g.moveTo(cx - 9, 20); g.lineTo(cx + 9, 20); g.lineTo(cx + 5.5, 27); g.lineTo(cx - 5.5, 27);
    g.closePath();
    g.fillStyle = lit ? '#ffe6b0' : 'rgba(255,207,107,.22)';
    g.fill();
    // الجسم
    const gr = g.createRadialGradient(cx - 4, cy - 6, 1, cx, cy, 24);
    if (lit) {
      gr.addColorStop(0, '#fffdf3');
      gr.addColorStop(0.35, '#ffe6ae');
      gr.addColorStop(0.75, '#ffc061');
      gr.addColorStop(1, '#ef9a2e');
    } else {
      gr.addColorStop(0, 'rgba(255,207,107,.14)');
      gr.addColorStop(1, 'rgba(255,207,107,.03)');
    }
    g.beginPath(); g.ellipse(cx, cy, 15, 19, 0, 0, TAU);
    g.fillStyle = gr; g.fill();
    g.lineWidth = 1.7;
    g.strokeStyle = lit ? 'rgba(255,240,200,.95)' : 'rgba(255,207,107,.42)';
    g.stroke();
    // أضلاع
    g.lineWidth = 1;
    g.strokeStyle = lit ? 'rgba(160,96,16,.35)' : 'rgba(255,207,107,.16)';
    g.beginPath(); g.ellipse(cx, cy, 7.5, 19, 0, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(cx, cy - 19); g.lineTo(cx, cy + 19); g.stroke();
    // ذيل
    g.beginPath();
    g.moveTo(cx - 5, cy + 19); g.lineTo(cx + 5, cy + 19); g.lineTo(cx, cy + 27);
    g.closePath();
    g.fillStyle = lit ? 'rgba(255,214,140,.9)' : 'rgba(255,207,107,.28)';
    g.fill();
    if (lit) {
      const core = g.createRadialGradient(cx, cy, 0, cx, cy, 9);
      core.addColorStop(0, 'rgba(255,255,255,.95)');
      core.addColorStop(1, 'rgba(255,240,190,0)');
      g.fillStyle = core; g.beginPath(); g.arc(cx, cy, 9, 0, TAU); g.fill();
    }
  }
  function buildSprites() {
    sprNebA = makeGlow('rgba(86,132,255,%A)', 256);
    sprNebB = makeGlow('rgba(150,104,235,%A)', 256);
    sprGlow = makeGlow('rgba(255,196,110,%A)', 256);
    sprCool = makeGlow('rgba(176,232,255,%A)', 160);
    sprLit = offscreen(72, 96); paintLantern(sprLit.getContext('2d'), true);
    sprUnlit = offscreen(72, 96); paintLantern(sprUnlit.getContext('2d'), false);
  }

  function buildSky() {
    bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#080d22');
    bgGrad.addColorStop(0.45, '#060917');
    bgGrad.addColorStop(1, '#03040c');
    vigGrad = ctx.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.22, W / 2, H * 0.5, Math.max(W, H) * 0.82);
    vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vigGrad.addColorStop(1, 'rgba(0,0,0,.62)');
    moonGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 128);
    moonGrad.addColorStop(0, 'rgba(255,238,196,.55)');
    moonGrad.addColorStop(0.25, 'rgba(255,214,150,.20)');
    moonGrad.addColorStop(0.6, 'rgba(255,200,130,.06)');
    moonGrad.addColorStop(1, 'rgba(255,200,120,0)');

    stars = [];
    const n = Math.round((W * H) / 4600);
    for (let i = 0; i < n; i++) {
      stars.push({
        x: rand(0, W), y: rand(0, H + 120), r: rand(0.5, 1.7),
        p: rand(0.05, 0.34), tw: rand(0, TAU), tws: rand(0.5, 2.1),
        big: Math.random() < 0.08
      });
    }
    nebula = [];
    for (let i = 0; i < 5; i++) {
      nebula.push({
        x: rand(-0.1, 1.1) * W, y: rand(0, H + 400), r: rand(170, 330),
        p: rand(0.02, 0.10), a: rand(0.05, 0.12), v: i % 2
      });
    }
    city = [];
    let x = -20;
    while (x < W + 40) {
      const w = rand(34, 78);
      city.push({ x, w, h: rand(28, 132), win: Math.random() < 0.85 });
      x += w + rand(2, 14);
    }
  }

  // ---------- draw ----------
  function drawBackground() {
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // سُحب ضوء بعيدة
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < nebula.length; i++) {
      const nb = nebula[i];
      const spanN = H + 700;
      let ny = (nb.y - S.camY * nb.p) % spanN;
      if (ny < 0) ny += spanN;
      ny -= 350;
      const nx = nb.x + Math.sin(S.t * 0.05 + i) * 18;
      ctx.globalAlpha = nb.a;
      ctx.drawImage(nb.v ? sprNebA : sprNebB, nx - nb.r, ny - nb.r, nb.r * 2, nb.r * 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // نجوم
    const span = H + 160;
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      let sy = (st.y - S.camY * st.p) % span;
      if (sy < 0) sy += span;
      sy -= 60;
      const tw = 0.45 + 0.55 * Math.sin(S.t * st.tws + st.tw);
      ctx.globalAlpha = (0.18 + 0.5 * tw) * (st.big ? 1 : 0.75);
      ctx.fillStyle = st.big ? '#fff6dd' : '#cfe2ff';
      if (st.big) {
        ctx.beginPath(); ctx.arc(st.x, sy, st.r * 1.25, 0, TAU); ctx.fill();
        ctx.globalAlpha *= 0.22;
        ctx.fillRect(st.x - st.r * 4, sy - 0.5, st.r * 8, 1);
        ctx.fillRect(st.x - 0.5, sy - st.r * 4, 1, st.r * 8);
      } else {
        ctx.beginPath(); ctx.arc(st.x, sy, st.r, 0, TAU); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // هلال
    const mx = W * 0.145, my = H * 0.42 - S.camY * 0.012;
    if (my > -260 && my < H + 260) {
      ctx.save();
      ctx.translate(mx, my);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = moonGrad;
      ctx.fillRect(-130, -130, 260, 260);
      ctx.rotate(-0.42);
      ctx.beginPath(); ctx.arc(0, 0, 21, -1.3, 1.3);
      ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,246,222,.75)';
      ctx.shadowColor = 'rgba(255,214,150,.55)';
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.restore();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
  }

  function drawCity() {
    const baseY = 258;
    const sy = screenY(baseY);
    if (sy < -80 || sy > H + 160) return;
    for (let i = 0; i < city.length; i++) {
      const b = city[i];
      const top = sy - b.h;
      const sh = 6 + ((i * 29) % 7);
      ctx.fillStyle = 'rgb(' + (7 + sh) + ',' + (10 + sh) + ',' + (22 + sh) + ')';
      ctx.fillRect(b.x, top, b.w, b.h + 240);
      ctx.fillStyle = 'rgba(255,190,110,.10)';
      ctx.fillRect(b.x, top, b.w, 1);
      if (b.win) {
        ctx.fillStyle = 'rgba(255,190,105,.20)';
        for (let wy = top + 9; wy < sy - 8; wy += 15) {
          for (let wx = b.x + 9; wx < b.x + b.w - 9; wx += 14) {
            if ((wx * 7 + wy * 13) % 11 < 2) ctx.fillRect(wx, wy, 2.5, 4.5);
          }
        }
      }
    }
    // وهج المدينة
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5;
    const hg = ctx.createLinearGradient(0, sy - 140, 0, sy + 120);
    hg.addColorStop(0, 'rgba(255,170,80,0)');
    hg.addColorStop(0.55, 'rgba(255,158,66,.09)');
    hg.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, sy - 140, W, 260);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawLantern(l) {
    const sx = l.x, sy = screenY(l.y);
    if (sy < -140 || sy > H + 140) return;
    const g = l.lit ? l.glow : 0;
    if (l.lit) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.30 + 0.5 * g;
      const R = 108 + 26 * g;
      ctx.drawImage(sprGlow, sx - R, sy - R, R * 2, R * 2);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    const s = l.lit ? 1 : 0.86;
    const w = 62 * s, h = 82 * s;
    ctx.drawImage(l.lit ? sprLit : sprUnlit, sx - w / 2, sy - h * (54 / 96), w, h);
  }

  function drawSparks() {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < S.sparks.length; i++) {
      const sp = S.sparks[i];
      if (sp.got) continue;
      const sy = screenY(sp.y);
      if (sy < -40 || sy > H + 40) continue;
      const tw = 0.55 + 0.45 * Math.sin(S.t * 2.4 + sp.ph);
      const r = 2.1 + tw * 1.1;
      ctx.globalAlpha = 0.35 + 0.55 * tw;
      ctx.drawImage(sprCool, sp.x - 17, sy - 17, 34, 34);
      ctx.fillStyle = '#eaf9ff';
      ctx.beginPath();
      ctx.moveTo(sp.x, sy - r * 3);
      ctx.lineTo(sp.x + r * 0.8, sy);
      ctx.lineTo(sp.x, sy + r * 3);
      ctx.lineTo(sp.x - r * 0.8, sy);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(sp.x - r * 3, sy - 0.6, r * 6, 1.2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawFire() {
    const f = S.fire;
    const sx = f.x, sy = screenY(f.y);
    const fade = S.mode === 'over' ? Math.max(0, 1 - S.overT * 1.3) : 1;
    ctx.globalCompositeOperation = 'lighter';
    // ذيل
    if (S.trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(S.trail[0].x, screenY(S.trail[0].y));
      for (let i = 1; i < S.trail.length; i++) ctx.lineTo(S.trail[i].x, screenY(S.trail[i].y));
      ctx.lineTo(sx, sy);
      ctx.strokeStyle = 'rgba(150,225,255,' + (0.16 * fade) + ')';
      ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
      ctx.stroke();
      for (let i = 0; i < S.trail.length; i += 2) {
        const p = S.trail[i], k = i / S.trail.length;
        const py = screenY(p.y);
        ctx.globalAlpha = k * 0.42 * fade;
        ctx.drawImage(sprCool, p.x - 13, py - 13, 26, 26);
      }
      ctx.globalAlpha = 1;
    }
    const pulse = 1 + 0.08 * Math.sin(S.t * 7);
    ctx.globalAlpha = 0.85 * fade;
    ctx.drawImage(sprCool, sx - 40 * pulse, sy - 40 * pulse, 80 * pulse, 80 * pulse);
    ctx.globalAlpha = fade;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx, sy, 4.4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(226,248,255,.75)';
    ctx.beginPath(); ctx.arc(sx, sy, 7.5, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawAim() {
    if (!S.orbit || S.mode !== 'play') return;
    const o = S.orbit, f = S.fire;
    const ux = -Math.sin(o.a) * o.dir, uy = Math.cos(o.a) * o.dir;
    const sx = f.x, sy = screenY(f.y);
    const len = 96;
    ctx.save();
    ctx.setLineDash([3, 9]);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(180,235,255,.38)';
    ctx.beginPath();
    ctx.moveTo(sx + ux * 12, sy + uy * 12);
    ctx.lineTo(sx + ux * len, sy + uy * len);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(sx + ux * (len + 5), sy + uy * (len + 5));
    ctx.rotate(Math.atan2(uy, ux));
    ctx.fillStyle = 'rgba(180,235,255,.30)';
    ctx.beginPath();
    ctx.moveTo(6, 0); ctx.lineTo(-4, 4.5); ctx.lineTo(-4, -4.5);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // دائرة الالتقاط للفانوس الجاي (أول كام فانوس بس)
    if (S.lit < 14) {
      let target = null, bd = 1e9;
      for (const l of S.lanterns) {
        if (l.lit) continue;
        const d = Math.hypot(l.x - f.x, l.y - f.y);
        if (l.y < f.y && d < bd) { bd = d; target = l; }
      }
      if (target) {
        ctx.save();
        ctx.setLineDash([2, 8]);
        ctx.strokeStyle = 'rgba(255,214,140,.16)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(target.x, screenY(target.y), CAPTURE_R, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawParts() {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < S.parts.length; i++) {
      const p = S.parts[i];
      const a = Math.max(0, p.life / p.max);
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = p.warm ? 'rgba(255,206,128,1)' : 'rgba(170,235,255,1)';
      ctx.beginPath();
      ctx.arc(p.x, screenY(p.y), p.r * (0.4 + a * 0.8), 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < S.rings.length; i++) {
      const r = S.rings[i];
      const k = r.t / r.dur;
      ctx.globalAlpha = (1 - k) * 0.55;
      ctx.strokeStyle = r.warm ? 'rgba(255,214,140,1)' : 'rgba(170,235,255,1)';
      ctx.lineWidth = 2.4 * (1 - k) + 0.4;
      ctx.beginPath();
      ctx.arc(r.x, screenY(r.y), lerp(r.r0, r.r1, ease(k)), 0, TAU);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.font = '700 19px system-ui,Tahoma,sans-serif';
    for (let i = 0; i < S.floaters.length; i++) {
      const fl = S.floaters[i];
      const a = Math.min(1, fl.life / fl.max * 1.6);
      ctx.globalAlpha = a;
      ctx.fillStyle = fl.warm ? 'rgba(255,226,160,1)' : 'rgba(190,240,255,1)';
      ctx.fillText(fl.text, fl.x, screenY(fl.y));
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawBackground();
    drawCity();

    let ox = 0, oy = 0;
    if (S.shake > 0) {
      const k = S.shakeT / 0.32;
      ox = rand(-S.shake, S.shake) * k;
      oy = rand(-S.shake, S.shake) * k;
    }
    ctx.save();
    ctx.translate(ox, oy);
    for (let i = 0; i < S.lanterns.length; i++) drawLantern(S.lanterns[i]);
    drawSparks();
    drawAim();
    drawFire();
    drawParts();
    ctx.restore();

    ctx.globalAlpha = 1 - 0.5 * S.light;
    ctx.fillStyle = vigGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  // ---------- loop ----------
  let lastT = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (!lastT) { lastT = t; return; }
    let dt = (t - lastT) / 1000;
    lastT = t;
    if (dt > 0.05) dt = 0.05;
    if (dt < 0) dt = 0;
    update(dt);
    render();
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cvs.width = Math.round(W * DPR);
    cvs.height = Math.round(H * DPR);
    cvs.style.width = W + 'px';
    cvs.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildSky();
    for (const l of S.lanterns) {
      l.x = clamp(l.x, 44, W - 44); l.bx = clamp(l.bx, 44, W - 44);
    }
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', function () { setTimeout(resize, 220); });

  // ---------- boot ----------
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.has('demo');

  resize();
  buildSprites();
  resetWorld(true);
  elMute.textContent = Sound.muted ? '🔇' : '🔊';
  if (document.getElementById('muteMenu')) document.getElementById('muteMenu').textContent = Sound.muted ? '🔇' : '🔊';
  if (DEMO || Q.has('play')) start();
  window.__nour = { S: S, start: start, release: release };
  requestAnimationFrame(frame);

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
