/* ============================================================
   localProjects.js — مشروع تجريبي محلي (مش من الشيت)
   ------------------------------------------------------------
   ده مشروع واحد مضاف هنا بس عشان نتأكد إن كارت الفيديو شغال
   قبل النشر. وقت النشر الصف بتاعه هيتضاف في تاب "المشاريع" في
   الشيت، وساعتها امسح الكائن ده من هنا (أو سيب الملف فاضي).
   الملفات: public/media/penicillin.mp4 و public/media/penicillin-poster.jpg
   ============================================================ */

export const LOCAL_PROJECTS = [
  {
    cat: 'ai',
    feat: false,
    wide: false,
    t: { en: 'Penicillin, the story', ar: 'البنسلين، الحكاية' },
    k: { en: 'AI video · Pharma', ar: 'فيديو AI · أدوية' },
    d: {
      en: 'A 42-second story about the discovery of penicillin, made for BioMED.',
      ar: 'حكاية ٤٢ ثانية عن اكتشاف البنسلين، معمولة لـ BioMED.',
    },
    names: [],
    imgs: ['media/penicillin.mp4'],
    poster: 'media/penicillin-poster.jpg',
    link: '',
    year: '',
    _o: 99,
    _i: 900,
  },
]

export default LOCAL_PROJECTS
