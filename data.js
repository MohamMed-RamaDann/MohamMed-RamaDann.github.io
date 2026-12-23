/* ============================================================
   data.js — بيقرأ بيانات الموقع من شيت جوجل المنشور كـ CSV
   مفيش حاجة تعدّلها هنا. اللينكات كلها في sheet-config.js
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.SHEET_CONFIG || {};
  var SNAP = window.SNAPSHOT || { settings: {}, projects: [], certs: [] };
  var DEMO = !!CFG.DEMO_MODE;

  /* ---------- عداد المشاريع في الهيرو: بيتحسب من عدد المشاريع الظاهرة، مش رقم ثابت ---------- */
  var STAT = document.querySelector('.stats b[data-count]');
  if (STAT && STAT.parentNode) {
    var STAT_FRESH = STAT.cloneNode(true);
    STAT_FRESH.removeAttribute('data-count');
    STAT.parentNode.replaceChild(STAT_FRESH, STAT);
    STAT = STAT_FRESH;
  }
  function setProjectCount(n) {
    if (!STAT || !(n > 0)) return;
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min((t - t0) / 700, 1);
      STAT.textContent = String(Math.round(n * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- 1) قارئ CSV (بيتعامل مع الفواصل والاقتباسات والأسطر الجديدة) ---------- */
  function parseCsv(text) {
    var rows = [], row = [], cell = '', q = false, i, ch;
    text = String(text == null ? '' : text).replace(/^\uFEFF/, '');
    for (i = 0; i < text.length; i++) {
      ch = text[i];
      if (q) {
        if (ch === '"') {
          if (text[i + 1] === '"') { cell += '"'; i++; } else { q = false; }
        } else { cell += ch; }
      } else if (ch === '"') { q = true; }
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (ch !== '\r') { cell += ch; }
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) {
      return r.some(function (c) { return String(c).trim() !== ''; });
    });
  }

  /* ---------- 2) تنضيف النصوص ومطابقة أسماء الأعمدة ---------- */
  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/^\uFEFF/, '')
      .replace(/[\u200B-\u200F\uFEFF]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  var HEAD = {};
  (function () {
    var map = {
      'الترتيب': 'order', 'order': 'order',
      'القسم': 'cat', 'cat': 'cat', 'section': 'cat',
      'العنوان عربي': 'title_ar', 'title_ar': 'title_ar',
      'العنوان انجليزي': 'title_en', 'title_en': 'title_en',
      'النوع عربي': 'kind_ar', 'kind_ar': 'kind_ar',
      'النوع انجليزي': 'kind_en', 'kind_en': 'kind_en',
      'الوصف عربي': 'desc_ar', 'desc_ar': 'desc_ar',
      'الوصف انجليزي': 'desc_en', 'desc_en': 'desc_en',
      'لينك الصوره': 'img', 'img': 'img', 'image': 'img',
      'سلايدات اضافيه': 'more', 'more': 'more',
      'فيديو': 'vid', 'vid': 'vid', 'video': 'vid',
      'لينك المشروع': 'link', 'link': 'link',
      'اسماء السلايدات': 'names', 'names': 'names',
      'مميز': 'feat', 'feat': 'feat',
      'عريض': 'wide', 'wide': 'wide',
      'مخفي': 'hidden', 'hidden': 'hidden',
      'المفتاح': 'key', 'key': 'key', 'setting': 'key',
      'القيمه': 'value', 'value': 'value',
      'الشرح': 'note', 'note': 'note',
      'اسم الشهاده': 'title', 'title': 'title',
      'الجهه': 'by', 'by': 'by',
      'السنه': 'year', 'year': 'year',
      'لينك الشهاده': 'cert_link', 'cert_link': 'cert_link',
      'صوره الشهاده': 'cert_img', 'cert_img': 'cert_img'
    };
    Object.keys(map).forEach(function (k) { HEAD[norm(k)] = map[k]; });
  })();

  function rowsToObjects(rows) {
    if (!rows || rows.length < 2) return [];
    var head = rows[0].map(function (h) { return HEAD[norm(h)] || ''; });
    var known = head.filter(Boolean).length;
    if (known < 2) return [];
    return rows.slice(1).map(function (r) {
      var o = {};
      head.forEach(function (h, i) { if (h) o[h] = String(r[i] == null ? '' : r[i]).trim(); });
      return o;
    });
  }

  /* ---------- 3) تحويل لينكات درايف لصور تفتح في المتصفح ---------- */
  function imgUrl(u) {
    if (!u) return '';
    u = String(u).trim();
    if (!u) return '';
    if (/^data:/i.test(u) || /^\.?\//.test(u)) return u;
    var id = '', m;
    m = u.match(/drive\.google\.com\/file\/d\/([^/?#&]+)/);           if (m) id = m[1];
    if (!id) { m = u.match(/[?&]id=([-\w]{20,})/); if (m) id = m[1]; }
    if (!id) { m = u.match(/lh3\.googleusercontent\.com\/d\/([-\w]{20,})/); if (m) id = m[1]; }
    if (!id && /^[-\w]{25,}$/.test(u)) id = u;
    if (id) return 'https://lh3.googleusercontent.com/d/' + id + '=w1600';
    return u;
  }

  function vidUrl(u) {
    if (!u) return '';
    u = String(u).trim();
    var m = u.match(/drive\.google\.com\/file\/d\/([^/?#&]+)/) || u.match(/[?&]id=([-\w]{20,})/);
    if (m) return 'https://drive.usercontent.google.com/download?id=' + m[1] + '&export=download';
    return u;
  }

  /* ---------- 4) أدوات صغيرة ---------- */
  function splitList(v) {
    return String(v == null ? '' : v)
      .split(/\r?\n|\|/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function yes(v) {
    var s = norm(v);
    if (!s) return false;
    return ['true', '1', 'yes', 'y', 'x', '✓', 'نعم', 'مميز', 'مخفي', 'صح'].indexOf(s) > -1;
  }

  var CAT = {
    'pharma': 'pharma', 'ادويه': 'pharma', 'brand': 'brand', 'هويه': 'brand', 'هويه بصريه': 'brand',
    'social': 'social', 'سوشيال': 'social', 'سوشل': 'social',
    'posters': 'posters', 'بوسترات': 'posters', 'بوستر': 'posters',
    'ai': 'ai', 'فيديو': 'ai', 'فيديوهات': 'ai', 'ai videos': 'ai', 'فيديوهات ai': 'ai'
  };

  /* ---------- 5) تحويل صفوف الشيت لكائنات الموقع ---------- */
  function buildProjects(rows) {
    var out = [];
    rows.forEach(function (r, i) {
      if (r.hidden && yes(r.hidden)) return;
      var tEn = r.title_en || '', tAr = r.title_ar || '';
      if (!tEn && !tAr) return;
      var img = imgUrl(r.img);
      var more = splitList(r.more).map(imgUrl);
      var vid = r.vid ? vidUrl(r.vid) : '';
      var imgs;
      if (more.length) imgs = (img ? [img] : []).concat(more);
      else if (vid) imgs = [vid];
      else imgs = img ? [img] : [];
      if (!imgs.length) return;
      out.push({
        cat: CAT[norm(r.cat)] || norm(r.cat) || 'social',
        feat: yes(r.feat),
        wide: yes(r.wide),
        t: { en: tEn, ar: tAr },
        k: { en: r.kind_en || '', ar: r.kind_ar || '' },
        d: { en: r.desc_en || '', ar: r.desc_ar || '' },
        names: splitList(r.names),
        imgs: imgs,
        poster: img || imgs[0],
        link: (r.link || '').trim(),
        _o: parseFloat(String(r.order || '').replace(',', '.')) || (i + 1),
        _i: i
      });
    });
    out.sort(function (a, b) { return (a._o - b._o) || (a._i - b._i); });
    return out;
  }

  function buildSettings(rows) {
    var s = {};
    rows.forEach(function (r) {
      var k = norm(r.key).replace(/\s+/g, '_');
      if (k && r.value != null && String(r.value).trim() !== '') s[k] = String(r.value).trim();
    });
    if (s.photo) s.photo = imgUrl(s.photo);
    if (s.image) s.photo = s.photo || imgUrl(s.image);
    return s;
  }

  function buildCerts(rows) {
    return rows.filter(function (r) { return (r.title || '').trim(); }).map(function (r) {
      return {
        title: r.title || '',
        by: r.by || '',
        year: r.year || '',
        img: imgUrl(r.cert_img || ''),
        link: r.cert_link || ''
      };
    });
  }

  /* ---------- 6) كاش على جهاز الزائر + تنبيه لو الشيت مش متاح ---------- */
  var CACHE_KEY = 'pf-data-v2';

  function readCache() {
    try {
      var s = window.localStorage.getItem(CACHE_KEY);
      if (!s) return null;
      var o = JSON.parse(s);
      if (o && o.projects && o.projects.length) return o;
    } catch (e) {}
    return null;
  }

  function writeCache(p, s, c) {
    try {
      window.localStorage.setItem(CACHE_KEY, JSON.stringify({ projects: p, settings: s, certs: c, t: Date.now() }));
    } catch (e) {}
  }

  function showWarn() {
    var w = document.getElementById('sheetwarn');
    if (w) w.hidden = false;
  }

  function boot() {
    try {
      if (typeof window.PF_BOOT === 'function') window.PF_BOOT();
    } catch (e) {
      if (window.console) console.error('boot failed', e);
    }
  }

  function fromSnapshot(warn) {
    window.PROJECTS = SNAP.projects || [];
    window.SITE = SNAP.settings || {};
    window.CERTS = SNAP.certs || [];
    if (warn && !DEMO) showWarn();
    boot();
    setProjectCount((window.PROJECTS || []).length);
  }

  /* ---------- 7) القراءة ---------- */
  function fetchCsv(url) {
    if (!url) return Promise.reject(new Error('no url'));
    if (!window.fetch) return Promise.reject(new Error('no fetch'));
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    return fetch(url, { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(function (t) {
        if (/^\s*<(!doctype|html)/i.test(t)) throw new Error('not csv');
        return t;
      }, function (e) { clearTimeout(timer); throw e; });
  }

  function run() {
    if (DEMO) return fromSnapshot(false);
    if (!CFG.projectsCsv && !CFG.settingsCsv && !CFG.certsCsv) return fromSnapshot(true);

    var bad = false;
    function guard(p, fb) {
      return p.then(null, function () { bad = true; return fb; });
    }

    var pProj = CFG.projectsCsv ? fetchCsv(CFG.projectsCsv).then(function (t) {
      var b = buildProjects(rowsToObjects(parseCsv(t)));
      if (!b.length) throw new Error('no projects');
      return b;
    }) : Promise.reject(new Error('off'));

    var pSet = CFG.settingsCsv ? fetchCsv(CFG.settingsCsv).then(function (t) {
      var s = buildSettings(rowsToObjects(parseCsv(t)));
      if (Object.keys(s).length < 3) throw new Error('no settings');
      return s;
    }) : Promise.reject(new Error('off'));

    var pCert = CFG.certsCsv ? fetchCsv(CFG.certsCsv).then(function (t) {
      var c = buildCerts(rowsToObjects(parseCsv(t)));
      if (!c.length) throw new Error('no certs');
      return c;
    }) : Promise.reject(new Error('off'));

    var cache = readCache();
    var fbP = (cache && cache.projects) || SNAP.projects || [];
    var fbS = (cache && cache.settings) || SNAP.settings || {};
    var fbC = (cache && cache.certs) || SNAP.certs || [];

    Promise.all([
      guard(pProj, fbP),
      guard(pSet, fbS),
      guard(pCert, fbC)
    ]).then(function (res) {
      window.PROJECTS = res[0];
      window.SITE = res[1];
      window.CERTS = res[2];
      if (bad) showWarn();
      else writeCache(res[0], res[1], res[2]);
      boot();
      setProjectCount((res[0] || []).length);
    });
  }

  window.PF_IMG = imgUrl;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
