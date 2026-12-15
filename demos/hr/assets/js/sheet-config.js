/* ============================================================
   sheet-config.js — المكان الوحيد اللي فيه لينك الشيت
   ------------------------------------------------------------
   الشيت: H&R for Women — منتجات الموقع
   تاب واحد بس اسمه «المنتجات»، وبيتقرا كـCSV.

   اللينك الأول بياخد القيم زي ما هي مكتوبة في الخانات.
   اللينك التاني بديل (بيقرا بالاسم) لو الأول وقف يوم من الأيام.
   لو الشيت اتعمل من جديد: بدّل اللينكين وخلي شكلهم زي ما هما.
   ============================================================ */
window.HR_CONFIG = {
  productsCsv: 'https://docs.google.com/spreadsheets/d/1Y2FFofCMuspH87juBpIKfbhDqBp_FX4O6goiu7-9sY0/export?format=csv&gid=2117859661',

  productsCsvAlt: 'https://docs.google.com/spreadsheets/d/1Y2FFofCMuspH87juBpIKfbhDqBp_FX4O6goiu7-9sY0/gviz/tq?tqx=out:csv&sheet=%D8%A7%D9%84%D9%85%D9%86%D8%AA%D8%AC%D8%A7%D8%AA',

  /* لو الشيت ماردش في المدة دي، الموقع بيعرض النسخة المحفوظة */
  timeoutMs: 12000,

  snapshotDate: '2026-12-15'
};
