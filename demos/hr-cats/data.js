/* H&R — بيانات البروتوتايب
   كل القطع من شيت المحل (snapshot 2026-12-15). مفيش منتج مخترع.
   وضع المحاكاة بيكرر نفس الصور بدرجات لون عشان يبان الشكل على 48 قطعة. */

window.HR = {};

HR.products = [
  { name: 'جاكيت بافر زيتي طويل', price: 1450, cat: 'جواكت', img: '1.jpg' },
  { name: 'بيجامة كرز', price: 590, cat: 'بيجامات', img: '2.jpg' },
  { name: 'جاكيت بافر بني بفرو', price: 1650, cat: 'جواكت', img: '3.jpg' },
  { name: 'طقم شتوي أزرق', price: 650, cat: 'اطقم', img: '4.jpg' },
  { name: 'كوت طويل بيج', price: 1550, cat: 'كوتات', img: '5.jpg' },
  { name: 'بيجامة نجوم كحلي', price: 640, cat: 'بيجامات', img: '6.jpg' },
  { name: 'جاكيت بافر أبيض', price: 1350, cat: 'جواكت', img: '7.jpg' },
  { name: 'بيجامة بامبينك', price: 560, cat: 'بيجامات', img: '8.jpg' },
  { name: 'طقم هودي ورد', price: 690, cat: 'اطقم', img: '9.jpg' }
];

/* التصنيفات بالترتيب اللي بنعرضه. اللون الخفيف لكل تصنيف. */
HR.cats = [
  { id: 'جواكت', name: 'جواكت', tint: '#E6E8DD', ink: '#4A5140', note: 'بافر مستورد' },
  { id: 'كوتات', name: 'كوتات', tint: '#EFE2CE', ink: '#5C4A33', note: 'طويل بحزام' },
  { id: 'بيجامات', name: 'بيجامات', tint: '#F1E1E3', ink: '#5C3B41', note: 'قطن ناعم' },
  { id: 'اطقم', name: 'أطقم', tint: '#E1E6EF', ink: '#3C4658', note: 'جاهزة بلون واحد' }
];

/* عدد القطع في وضع المحاكاة — مجموعها 48 */
HR.simCount = { 'جواكت': 16, 'بيجامات': 16, 'اطقم': 10, 'كوتات': 6 };

/* درجات اللون اللي بتتكرر بيها الصورة في المحاكاة */
HR.tints = [
  '',
  'hue-rotate(-16deg) saturate(1.12)',
  'hue-rotate(14deg) brightness(1.05)',
  'saturate(.72) brightness(.93) contrast(1.04)',
  'hue-rotate(28deg) saturate(.86) brightness(1.02)',
  'hue-rotate(-34deg) saturate(1.05) brightness(.97)'
];

HR.byCat = function (mode) {
  const out = {};
  HR.cats.forEach((c) => { out[c.id] = []; });

  HR.products.forEach((p) => {
    if (!out[p.cat]) out[p.cat] = [];
    out[p.cat].push({ name: p.name, price: p.price, img: p.img, filter: '', copy: 1 });
  });

  if (mode !== 'sim') return out;

  Object.keys(out).forEach((id) => {
    const base = out[id].slice();
    if (!base.length) return;
    const want = HR.simCount[id] || base.length;
    let k = 0;
    while (out[id].length < want) {
      const src = base[k % base.length];
      const v = 1 + Math.floor(k / base.length);
      out[id].push({
        name: src.name,
        price: src.price,
        img: src.img,
        filter: HR.tints[v % HR.tints.length],
        copy: v + 1
      });
      k++;
    }
  });

  return out;
};

/* صور التصنيف = أول قطعة حقيقية في التصنيف */
HR.catCover = function (id) {
  const p = HR.products.find((x) => x.cat === id);
  return p ? p.img : 'logo.jpg';
};
