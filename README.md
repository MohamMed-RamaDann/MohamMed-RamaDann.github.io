# Mohamed Ramadan — Portfolio

بورتفوليو محمد رمضان (نسخة React + Vite + Tailwind). نفس محتوى الموقع الحالي، مع شريط أعمال أفقي بيتسحب بالماوس واللمس.

## Build

```bash
npm install
npm run dev      # local dev server
npm run build    # production build → dist/
npm run preview  # serve dist/ locally
```

Node 20+. مفيش أي مكتبة مدفوعة ومفيش CDN مدفوع: React + Vite + Tailwind بس، والخطوط مستضافة مع الموقع في `src/assets/fonts/`.

## Deploy على GitHub Pages

الـAction جاهز في `.github/workflows/deploy.yml` (بيتبني وينشر على Pages مع كل push على `main`).

1. ارفع المشروع على GitHub في الريبو.
2. Settings → Pages → Source: **GitHub Actions**.
3. أي push على `main` بيبني `dist/` وينشرها. الرابط بيبقى `https://<user>.github.io/<repo>/`.

`vite.config.js` فيه `base: './'`، فالمشروع شغال على الدومين الرئيسي أو على مسار `/repo/` من غير أي تعديل.

## المحتوى بيتعدل من شيت جوجل

الموقع بيقرأ 3 تابات CSV من الشيت المنشور:

| تاب | إيه فيه |
| --- | --- |
| المشاريع | كل مشروع: الترتيب، القسم، العنوان عربي/إنجليزي، النوع، الوصف، لينك الصورة، سلايدات إضافية، فيديو، لينك المشروع، أسماء السلايدات، مميز، عريض، مخفي |
| الإعدادات | الاسم، النبذة، فقرات "عني"، الصورة، الإيميل، واتساب، Behance، LinkedIn، Facebook |
| الشهادات | اسم الشهادة، الجهة، السنة، صورة الشهادة، لينك الشهادة |

- اللينكات كلها في مكان واحد: `src/data/sheetConfig.js`.
- أسماء الأعمدة زي ما هي (عربي أو إنجليزي) — `src/data/parse.js` بيطابقها.
- لو الشيت مش متاح (CORS / أوفلاين)، الموقع بيفضل شغال من نسخة محفوظة في `src/data/snapshot.js` أو من كاش المتصفح، وبيظهر تنبيه صغير. `DEMO_MODE: true` في `sheetConfig.js` بيخلي الموقع يعرض النسخة المحفوظة من غير تنبيه.
- **مهم:** بعد أي تعديل في الشيت، حدّث `src/data/snapshot.js` بنسخة جديدة (النسخة الاحتياطية) وقت النشر.

## الفيديوهات

المشروع ممكن يكون فيديو بدل صورة: عمود "فيديو" في تاب المشاريع بياخد ملف `.mp4` (لينك درايف أو مسار محلي) و"لينك الصورة" بيبقى البوستر.

- الكارت بيعرض البوستر وعليه علامة تشغيل صغيرة.
- شاشة التفاصيل بتشغل الفيديو نفسه (`controls`، `preload="none"`، inline).
- لو ملف الفيديو مش موجود، الكارت بيرجع لصورة عادية.

`public/media/penicillin.mp4` و `public/media/penicillin-poster.jpg` هما مشروع تجريبي محلي (فيديو البنسلين اللي اتعمل لـ BioMED)، متسجل في `src/data/localProjects.js` عشان نتأكد إن كارت الفيديو شغال قبل النشر. وقت النشر الصف بتاعه هيتضاف في تاب "المشاريع" في الشيت (القسم `ai`، والصور/الفيديو هتترفع مع الريبو)، وساعتها امسح الكائن من `localProjects.js`. اللينكات النهائية هتبقى على GitHub Pages.

## الموشن

- الشريط الأفقي: سحب بـ pointer events مع مومنتوم وسناب، المشروع اللي في النص بيكبر وينزل شوية. الحركة كلها `transform` + `rAF`، مفيش مكتبة موشن.
- ظهور العناصر مع السكرول بـ IntersectionObserver، وميل 3D خفيف للكروت مع الماوس.
- `prefers-reduced-motion` بيتحترم: الحركات بتتقفل والشريط بيفضل شغال بالكيبورد والأزرار.

## الهيكل

```
index.html
src/
  App.jsx            الصفحة كلها
  i18n.js            نصوص عربي/إنجليزي
  index.css          توكنز التصميم + ستايل السكة والماركيه
  data/              sheetConfig · snapshot · localProjects · parse · useSiteData
  lib/               useRail · useTilt · motion · Reveal
  components/        Nav · Hero · Marquee · WorkRail · Lightbox · باقي الأقسام
public/              الصور + media/ (فيديوهات)
.github/workflows/   deploy.yml
```

## ملاحظة عربي

تعديل المحتوى اليومي مش محتاج كود: عدّل الشيت، والموقع بيقرأ منه. لو عايز تشيل مشروع، علّم عليه "مخفي". ترتيب المشاريع في السكة حسب عمود "الترتيب".
