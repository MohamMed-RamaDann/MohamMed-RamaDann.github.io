# النشر — ملاحظات سريعة

الموقع بيتبني من الكود ده:

```bash
npm ci
npm run build     # الخرج في dist/
```

## إزاي بيوصل للموقع

- GitHub Pages بيخدم من **main / root** (مش Actions).
- يعني النشر = تحط محتوى `dist/` في جذر برانش `main` مع ملف `.nojekyll`.
- الكود اللي هنا (السورس) سايبه في برانش `source` — مش بيتنشر، للرجوع ليه وقت أي تعديل.

## الرجوع لنسخة v7 القديمة (الموقع الاستاتيك)

```bash
git fetch --tags
git checkout main
git reset --hard v7-static-2026-12-14
git push --force-with-lease origin main
```

أو من برانش `backup-v7` (نفس الكوميت).

## ملاحظة

- ملف `.github/workflows/deploy.yml` مش موجود في البرانش ده، لأن النشر اتعمل من غير ما الريبو يتحوّل لـ GitHub Actions.
- بيانات المشاريع والشهادات والإعدادات بتتقرا من شيت جوجل (`src/data/sheetConfig.js`).
