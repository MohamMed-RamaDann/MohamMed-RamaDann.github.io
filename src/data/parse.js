/* ============================================================
   parse.js — قراءة وتحويل بيانات الشيت
   نفس منطق data.js القديم: نفس أسماء الأعمدة، نفس تحويل لينكات
   درايف، نفس الترتيب، نفس خرائط الأقسام.
   ============================================================ */

/* ---------- 1) قارئ CSV (فواصل واقتباسات وأسطر جديدة) ---------- */
export function parseCsv(text) {
  const rows = []
  let row = []
  let cell = ''
  let q = false
  text = String(text == null ? '' : text).replace(/^\uFEFF/, '')
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++ } else { q = false }
      } else { cell += ch }
    } else if (ch === '"') { q = true }
    else if (ch === ',') { row.push(cell); cell = '' }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = '' }
    else if (ch !== '\r') { cell += ch }
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row) }
  return rows.filter((r) => r.some((c) => String(c).trim() !== ''))
}

/* ---------- 2) تنضيف النصوص ومطابقة أسماء الأعمدة ---------- */
export function norm(s) {
  return String(s == null ? '' : s)
    .replace(/^\uFEFF/, '')
    .replace(/[\u200B-\u200F\uFEFF]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

const HEAD = {}
;(function () {
  const map = {
    'الترتيب': 'order', order: 'order',
    'القسم': 'cat', cat: 'cat', section: 'cat',
    'العنوان عربي': 'title_ar', title_ar: 'title_ar',
    'العنوان انجليزي': 'title_en', title_en: 'title_en',
    'النوع عربي': 'kind_ar', kind_ar: 'kind_ar',
    'النوع انجليزي': 'kind_en', kind_en: 'kind_en',
    'الوصف عربي': 'desc_ar', desc_ar: 'desc_ar',
    'الوصف انجليزي': 'desc_en', desc_en: 'desc_en',
    'لينك الصوره': 'img', img: 'img', image: 'img',
    'سلايدات اضافيه': 'more', more: 'more',
    'فيديو': 'vid', vid: 'vid', video: 'vid',
    'لينك المشروع': 'link', link: 'link',
    'اسماء السلايدات': 'names', names: 'names',
    'مميز': 'feat', feat: 'feat',
    'عريض': 'wide', wide: 'wide',
    'مخفي': 'hidden', hidden: 'hidden',
    'المفتاح': 'key', key: 'key', setting: 'key',
    'القيمه': 'value', value: 'value',
    'الشرح': 'note', note: 'note',
    'اسم الشهاده': 'title', title: 'title',
    'الجهه': 'by', by: 'by',
    'السنه': 'year', year: 'year',
    'لينك الشهاده': 'cert_link', cert_link: 'cert_link',
    'صوره الشهاده': 'cert_img', cert_img: 'cert_img',
  }
  Object.keys(map).forEach((k) => { HEAD[norm(k)] = map[k] })
})()

export function rowsToObjects(rows) {
  if (!rows || rows.length < 2) return []
  const head = rows[0].map((h) => HEAD[norm(h)] || '')
  const known = head.filter(Boolean).length
  if (known < 2) return []
  return rows.slice(1).map((r) => {
    const o = {}
    head.forEach((h, i) => { if (h) o[h] = String(r[i] == null ? '' : r[i]).trim() })
    return o
  })
}

/* ---------- 3) تحويل لينكات درايف لصور تفتح في المتصفح ---------- */
export function imgUrl(u) {
  if (!u) return ''
  u = String(u).trim()
  if (!u) return ''
  if (/^data:/i.test(u) || /^\.?\//.test(u)) return u
  let id = ''
  let m
  m = u.match(/drive\.google\.com\/file\/d\/([^/?#&]+)/)
  if (m) id = m[1]
  if (!id) { m = u.match(/[?&]id=([-\w]{20,})/); if (m) id = m[1] }
  if (!id) { m = u.match(/lh3\.googleusercontent\.com\/d\/([-\w]{20,})/); if (m) id = m[1] }
  if (!id && /^[-\w]{25,}$/.test(u)) id = u
  if (id) return 'https://lh3.googleusercontent.com/d/' + id + '=w1600'
  return u
}

export function vidUrl(u) {
  if (!u) return ''
  u = String(u).trim()
  const m = u.match(/drive\.google\.com\/file\/d\/([^/?#&]+)/) || u.match(/[?&]id=([-\w]{20,})/)
  if (m) return 'https://drive.usercontent.google.com/download?id=' + m[1] + '&export=download'
  return u
}

/* ---------- 4) أدوات صغيرة ---------- */
export function splitList(v) {
  return String(v == null ? '' : v)
    .split(/\r?\n|\|/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function yes(v) {
  const s = norm(v)
  if (!s) return false
  return ['true', '1', 'yes', 'y', 'x', '✓', 'نعم', 'مميز', 'مخفي', 'صح'].indexOf(s) > -1
}

const CAT = {
  pharma: 'pharma', 'ادويه': 'pharma',
  brand: 'brand', 'هويه': 'brand', 'هويه بصريه': 'brand',
  social: 'social', 'سوشيال': 'social', 'سوشل': 'social',
  posters: 'posters', 'بوسترات': 'posters', 'بوستر': 'posters',
  ai: 'ai', 'فيديو': 'ai', 'فيديوهات': 'ai', 'ai videos': 'ai', 'فيديوهات ai': 'ai',
}

/* ---------- 5) تحويل صفوف الشيت لكائنات الموقع ---------- */
export function buildProjects(rows) {
  const out = []
  rows.forEach((r, i) => {
    if (r.hidden && yes(r.hidden)) return
    const tEn = r.title_en || ''
    const tAr = r.title_ar || ''
    if (!tEn && !tAr) return
    const img = imgUrl(r.img)
    const more = splitList(r.more).map(imgUrl)
    const vid = r.vid ? vidUrl(r.vid) : ''
    let imgs
    if (more.length) imgs = (img ? [img] : []).concat(more)
    else if (vid) imgs = [vid]
    else imgs = img ? [img] : []
    if (!imgs.length) return
    out.push({
      cat: CAT[norm(r.cat)] || norm(r.cat) || 'social',
      feat: yes(r.feat),
      wide: yes(r.wide),
      t: { en: tEn, ar: tAr },
      k: { en: r.kind_en || '', ar: r.kind_ar || '' },
      d: { en: r.desc_en || '', ar: r.desc_ar || '' },
      names: splitList(r.names),
      imgs,
      poster: img || imgs[0],
      link: (r.link || '').trim(),
      year: (r.year || '').trim(),
      _o: parseFloat(String(r.order || '').replace(',', '.')) || (i + 1),
      _i: i,
    })
  })
  out.sort((a, b) => (a._o - b._o) || (a._i - b._i))
  return out
}

export function buildSettings(rows) {
  const s = {}
  rows.forEach((r) => {
    const k = norm(r.key).replace(/\s+/g, '_')
    if (k && r.value != null && String(r.value).trim() !== '') s[k] = String(r.value).trim()
  })
  if (s.photo) s.photo = imgUrl(s.photo)
  if (s.image) s.photo = s.photo || imgUrl(s.image)
  return s
}

export function buildCerts(rows) {
  return rows
    .filter((r) => (r.title || '').trim())
    .map((r) => ({
      title: r.title || '',
      by: r.by || '',
      year: r.year || '',
      img: imgUrl(r.cert_img || ''),
      link: r.cert_link || '',
    }))
}

export function isVid(s) {
  return /\.(mp4|webm|mov)(\?|$)/i.test(String(s || ''))
}
