window.PF_BOOT=function(){
var P=(window.PROJECTS||[]).slice();
var curF='all';
function L(v){if(v==null)return '';if(typeof v==='string')return v;var ar=document.documentElement.lang==='ar';return (ar&&v.ar)?v.ar:(v.en||v.ar||'')}
var isVid=function(s){return /\.mp4(\?|$)/i.test(s)};
var $=function(s){return document.querySelector(s)};
var grid=$('#grid');
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(f){
  grid.innerHTML='';
  P.forEach(function(p,i){
   try{
    if(f!=='all'&&p.cat!==f&&!(p.feat&&f==='pharma'))return;
    var b=document.createElement('button');b.type='button';b.className='pc reveal'+(p.feat?' feat':'')+(p.wide?' wide':'');b.dataset.i=i;
    b.style.setProperty('--d',((i%8)*45)+'ms');
    b.setAttribute('aria-label','Open '+L(p.t));
    var lz=i<3?'eager':'lazy';
    if(p.feat){
      b.innerHTML='<img class="cv" loading="'+lz+'" src="'+p.poster+'" alt="'+esc(L(p.t))+' cover"><div class="m"><span class="k">'+esc(L(p.k))+'</span><h3>'+esc(L(p.t))+'</h3>'+(L(p.d)?'<p>'+esc(L(p.d))+'</p>':'')+'<div class="strip">'+p.imgs.slice(1,6).filter(function(s){return !isVid(s)}).map(function(s,i){return'<img loading="lazy" decoding="async" src="'+s+'" alt="'+esc(L(p.t))+' - slide '+(i+2)+'">'}).join('')+'</div><span class="n" dir="ltr">'+p.imgs.length+' slides</span></div>';
    }else{
      b.innerHTML='<img loading="'+lz+'" src="'+p.poster+'" alt="'+esc(L(p.t))+'">'+(p.imgs.some(isVid)?'<span class="play" aria-hidden="true">▶</span>':'')+'<div class="m"><span class="k">'+esc(L(p.k))+'</span><h3>'+esc(L(p.t))+'</h3></div>';
    }
    grid.appendChild(b);
    }catch(err){}
  });
  observe();
}
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08}):null;
function observe(){document.querySelectorAll('.reveal').forEach(function(el){io?io.observe(el):el.classList.add('in')})}
var sweep=function(){document.querySelectorAll('.reveal:not(.in)').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight*.92&&r.bottom>0)el.classList.add('in')})};addEventListener('scroll',sweep,{passive:true});setTimeout(sweep,1200);
render('all');
$('#filters').addEventListener('click',function(e){var b=e.target.closest('.f');if(!b)return;document.querySelectorAll('.f').forEach(function(x){x.classList.toggle('on',x===b)});curF=b.dataset.f;render(curF)});
// lightbox
var lb=$('#lb'),cur=null,idx=0,last=null;
function show(){var p=P[cur],s=p.imgs[idx],v=$('#lbv'),im=$('#lbi');if(isVid(s)){im.hidden=true;im.removeAttribute('src');im.style.opacity=0;v.hidden=false;if(v.getAttribute('src')!==s)v.src=s;v.poster=p.poster||'';v.currentTime=0;v.play().catch(function(){})}else{v.pause();v.hidden=true;v.removeAttribute('src');v.removeAttribute('poster');v.load();im.hidden=false;im.style.opacity=0;im.onload=function(){im.style.opacity=1};im.src=s;im.alt=L(p.t)}$('#lbt').textContent=L(p.t);$('#lbd').textContent=(p.names&&p.names[idx]?p.names[idx]:L(p.k));$('#lbc').textContent=p.imgs.length>1?(idx+1)+' / '+p.imgs.length:(p.link?'View on Behance: '+p.link.replace('https://www.',''):'');var one=p.imgs.length<2;$('#lbp').style.display=$('#lbn').style.display=one?'none':''}
function open(i){cur=i;idx=0;last=document.activeElement;lb.hidden=false;document.body.style.overflow='hidden';show();$('#lbx').focus()}
function close(){var v=$('#lbv');v.pause();v.removeAttribute('src');v.load();var im=$('#lbi');if(im){im.removeAttribute('src');im.style.opacity=0;}lb.hidden=true;document.body.style.overflow='';if(last)last.focus()}
function step(d){var n=P[cur].imgs.length;idx=(idx+d+n)%n;show()}
grid.addEventListener('click',function(e){var b=e.target.closest('.pc');if(b)open(+b.dataset.i)});
$('#lbx').onclick=close;$('#lbp').onclick=function(){step(-1)};$('#lbn').onclick=function(){step(1)};
lb.addEventListener('click',function(e){if(e.target===lb)close()});
document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});
var tx=0;lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});lb.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50&&P[cur].imgs.length>1)step(d<0?1:-1)});
// menu
var bg=$('#burger'),ln=$('#links');bg.onclick=function(){var o=ln.classList.toggle('open');bg.setAttribute('aria-expanded',o)};ln.addEventListener('click',function(e){if(e.target.tagName==='A'){ln.classList.remove('open');bg.setAttribute('aria-expanded',false)}});
// i18n
var AR={nav_sv:'الخدمات',nav_work:'الأعمال',nav_about:'عني',nav_exp:'الخبرة',nav_edu:'التعليم',nav_tools:'المهارات',nav_contact:'تواصل',open:'متاح لمشاريع فريلانس',hi:'أهلاً، أنا',role1:'مصمم',role2:'جرافيك',lead:'مصمم جرافيك مبتدئ من مصر. بصمّم بوستات سوشيال وكاروسيل وهويات بصرية لشركات الأدوية والعلامات الاستهلاكية، وبستخدم أدوات الذكاء الاصطناعي لما تحسّن الشغل مش بس تسرّعه.',cta_work:'شوف الأعمال',cta_contact:'تواصل',st1:'مشروع معروض',st2:'تصميمات عربي / إنجليزي',st3:'شهادة Adobe Certified Professional',sub:'مصمم جرافيك · مصر',f_all:'الكل',f_pharma:'أدوية',f_brand:'هوية بصرية',f_social:'سوشيال',f_posters:'بوسترات',f_ai:'فيديوهات AI',work_h:'بوستات وكاروسيل وهويات بصرية وبوسترات وفيديوهات AI.',work_note:'اضغط على أي مشروع لفتحه. المزيد على Behance.',about_h:'أفكار واضحة، مشهد بمشهد.',about_1:'أنا مصمم جرافيك مبتدئ من مصر. اتدربت في مطبعة ودرست الجرافيك ديزاين في منحة من وزارة الاتصالات مع Digilians، ودلوقتي بصمّم بوستات وكاروسيل وعناصر هوية.',about_2:'شغلي بيجمع بين التصميم العربي والإنجليزي، والألوان القوية، والصور المدعومة بالذكاء الاصطناعي، وبراجعها وأنهيها بإيدي.',exp_h:'اشتغلت فين.',t1:'نوفمبر 2026 ← ديسمبر 2026',e1t:'متدرب جرافيك ديزاين',e1d:'BioMED، مصر. بوستات سوشيال وكاروسيل وعناصر هوية لصفحات المجموعة.',t2:'أبريل 2026 ← الآن',e2t:'جرافيك ديزاينر، Digilians',e2d:'مبادرة Digital Pioneers. برنامج مهارات رقمية في الجرافيك ديزاين وأدوات أدوبي، وبعمل محتوى بصري وأصول رقمية للمشاريع.',t3:'يونيو – نوفمبر 2024',e3t:'موشن جرافيك ديزاينر، مجال الإعلانات',e3d:'موشن جرافيك ومحتوى متحرك لحملات إعلانات رقمية وسوشيال ميديا.',t4:'تدريب',e4t:'متدرب جرافيك ديزاين، مطبعة',e4d:'كروت شخصية وكروت للعملاء حسب الطلب. الخطوط والألوان والتخطيط والتسلسل البصري، مع تجهيز ملفات جاهزة للطباعة وشغل طباعة حقيقي وتعديلات العملاء.',ongoing:'مستمر',e5t:'مصمم جرافيك فريلانس',e5d:'خمسات و Behance. بوستات وهويات بسيطة وشغل صور لعملاء عرب.',edu_h:'التعليم والتدريب.',ed1t:'منحة تدريبية',ed1:'أخصائي جرافيك ديزاين، DIGILIANS',ed1d:'مبادرة Digital Pioneers، وزارة الاتصالات وتكنولوجيا المعلومات (MCIT) والأكاديمية العسكرية المصرية. منحة مكثفة: جرافيك ديزاين، براندنج، حزمة أدوبي، موشن جرافيك، ذكاء اصطناعي توليدي، مهارات شخصية، قيادة وإنجليزي أعمال.',tools_h:'بشتغل بإيه.',sk1:'التصميم وأدوبي',sk_sm:'تصميم سوشيال ميديا',sk_brand:'براندنج وهوية بصرية',sk_type:'الألوان والخطوط',sk_story:'سرد بصري',sk2:'الذكاء الاصطناعي والأتمتة',sk_ai:'توليد الصور بالذكاء الاصطناعي وكتابة البرومبت',sk_gen:'أدوات الذكاء الاصطناعي التوليدي',sk_n8n:'أتمتة بـ N8N',sk_flow:'سير عمل التصميم والإبداع',sk4:'الشغل مع الفريق',sk_lead:'قيادة وعمل جماعي',sk_comm:'تواصل وعرض',sk_en:'إنجليزي أعمال',sk_prob:'حل مشاكل وإدارة وقت',sk_cre:'تفكير إبداعي والتأقلم',sk3:'كمان في صندوق أدواتي',sv_e:'الخدمات',sv_h:'أعمل لك إيه.',sv1:'بوستات سوشيال ميديا',sv1d:'بوستات منفردة وحملات متناسقة مع ألوان براندك وشكل صفحتك.',sv2:'كاروسيل',sv2d:'سلسلة سلايدات بتشرح فكرة واحدة خطوة بخطوة.',sv3:'هوية بصرية',sv3d:'اتجاه اللوجو والألوان والخطوط وقواعد بسيطة للبراند.',sv4:'ملفات جاهزة للطباعة',sv4d:'أغلفة وكتب وتصميمات طباعة جاهزة بدقة 300 DPI.',pr1:'البريف',pr2:'الأفكار',pr3:'التعديلات',pr4:'الملفات النهائية',ce_e:'الشهادات',ce_h:'كورسات وشهادات.',wa:'واتساب',wa_s:'ابعتلي رسالة مباشرة',fb:'فيسبوك',fb_s:'تابعني أو ابعتلي رسالة',lk:'لينكدإن',lk_s:'البروفايل وسجل الشغل',c_h:'يلا نعمل حاجة حلوة.',c_p:'متاح لشغل فريلانس، عن بعد أو في مصر. ابعت وصف مختصر وموعد التسليم.',totop:'للأعلى ↑',fn:'الاسم',fe:'البريد الإلكتروني',fm:'وصف المشروع',fs:'إرسال'};
var EN={};document.querySelectorAll('[data-i18n]').forEach(function(el){EN[el.dataset.i18n]=el.textContent});
var langBtn=$('#lang');
function setLang(l){var a=l==='ar',D=a?AR:EN;document.documentElement.lang=a?'ar':'en';document.documentElement.dir=a?'rtl':'ltr';document.querySelectorAll('[data-i18n]').forEach(function(el){var k=el.dataset.i18n;if(D[k]!=null)el.textContent=D[k]});langBtn.textContent=a?'EN':'عربي';try{localStorage.setItem('lang',l)}catch(e){}try{render(curF);marq()}catch(e){}}
langBtn.onclick=function(){setLang(document.documentElement.lang==='ar'?'en':'ar')};
try{var s=localStorage.getItem('lang');if(s==='ar')setLang('ar')}catch(e){}

// theme
(function(){var d=document.documentElement,b=document.getElementById('theme');b.onclick=function(){var t=d.dataset.theme==='light'?'dark':'light';d.dataset.theme=t;try{localStorage.setItem('theme',t)}catch(e){}}})();
// progress bar
(function(){var p=document.getElementById('prog');function u(){var h=document.documentElement;p.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight||1)*100)+'%'}addEventListener('scroll',u,{passive:true});u()})();
// section reveals
document.querySelectorAll('.sec h2,.tl li,.chips li,.serv li,.about>*,.two>*,.skills>*,.form').forEach(function(el,i){el.classList.add('reveal');if(io)io.observe(el);else el.classList.add('in')});
// count up
(function(){var els=document.querySelectorAll('[data-count]');var run=function(el){var n=+el.dataset.count,s=n>100?n-40:0,t0=null;function f(t){if(!t0)t0=t;var k=Math.min((t-t0)/1200,1);el.textContent=Math.round(s+(n-s)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)}requestAnimationFrame(f)};if(!('IntersectionObserver' in window))return;var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run(e.target);o.unobserve(e.target)}})});els.forEach(function(e){o.observe(e)})})();
// role rotator
(function(){var r=document.getElementById('rot'),W={en:['Social posts','Carousels','Brand identities','Pharma visuals','Movie posters','AI videos'],ar:['بوستات سوشيال','كاروسيل','هويات بصرية','تصميمات أدوية','بوسترات أفلام','فيديوهات AI']},w=W.en,i=0,c=0,del=false;if(matchMedia('(prefers-reduced-motion:reduce)').matches){r.textContent=w[0];return}function t(){w=W[document.documentElement.lang==='ar'?'ar':'en'];var s=w[i%w.length];c+=del?-1:1;r.textContent=s.slice(0,c);if(!del&&c===s.length){del=true;return setTimeout(t,1300)}if(del&&c===0){del=false;i=(i+1)%w.length}setTimeout(t,del?40:80)}t()})();
// tilt on hover
(function(){if(!matchMedia('(hover:hover)').matches)return;grid.addEventListener('mousemove',function(e){var b=e.target.closest('.pc');if(!b||b.classList.contains('feat'))return;var r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;b.style.transform='perspective(800px) rotateY('+x*7+'deg) rotateX('+(-y*7)+'deg) translateY(-5px)'});grid.addEventListener('mouseout',function(e){var b=e.target.closest('.pc');if(b)b.style.transform=''})})();
// contact form: set ENDPOINT after the owner OKs it (e.g. https://formsubmit.co/ajax/EMAIL). Until then it opens a ready email.
(function(){var ENDPOINT='',MAIL=(window.SITE&&window.SITE.email)||'mohamed.raamadan012@gmail.com',f=document.getElementById('form'),st=document.getElementById('status');f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f);if(d.get('_honey'))return;if(!f.checkValidity()){st.textContent='Please fill in all fields.';return}
 if(!ENDPOINT){location.href='mailto:'+MAIL+'?subject='+encodeURIComponent('Project brief from '+d.get('name'))+'&body='+encodeURIComponent(d.get('message')+'\n\n'+d.get('name')+' ('+d.get('email')+')');st.textContent='Opening your email app...';return}
 st.textContent='Sending...';fetch(ENDPOINT,{method:'POST',headers:{Accept:'application/json'},body:d}).then(function(r){if(!r.ok)throw 0;st.textContent='Thanks. I got your message and will reply soon.';f.reset()}).catch(function(){st.textContent='Could not send. Please email me directly.'})})})();

// marquee of work
function marq(){var t=document.getElementById('track'),h='';if(!t)return;P.forEach(function(p){var f=p.poster,s=/^[\w-]+\.webp$/.test(f)?'thumbs/'+f:f;h+='<img loading="lazy" decoding="async" width="120" height="150" alt="" src="'+s+'" data-full="'+esc(f)+'">'});t.innerHTML=h+h;[].forEach.call(t.querySelectorAll('img[data-full]'),function(im){im.addEventListener('error',function(){var f=im.getAttribute('data-full');if(f&&im.getAttribute('src')!==f){im.removeAttribute('data-full');im.src=f}})})}marq();
// portrait parallax
(function(){if(!matchMedia('(hover:hover)').matches)return;var c=document.querySelector('.hero .card'),hr=document.querySelector('.hero');hr.addEventListener('mousemove',function(e){var r=hr.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(900px) rotateY('+x*8+'deg) rotateX('+(-y*8)+'deg)'});hr.addEventListener('mouseleave',function(){c.style.transform=''})})();

// v3 polish: scroll progress, active nav link, nav shadow
(function(){var p=document.getElementById('prog'),nav=document.querySelector('.nav'),L=[].slice.call(document.querySelectorAll('.nav a[href^="#"]')),S=L.map(function(a){return document.querySelector(a.getAttribute('href'))});function u(){var h=document.documentElement,m=h.scrollHeight-innerHeight;p.style.transform='scaleX('+(m>0?h.scrollTop/m:0)+')';nav.classList.toggle('sc',h.scrollTop>10);var y=innerHeight*.35,cur=-1;S.forEach(function(e,i){if(e&&e.getBoundingClientRect().top<y)cur=i});L.forEach(function(a,i){a.classList.toggle('on',i===cur)})}addEventListener('scroll',u,{passive:true});u()})();

// certificates: filled from window.CERTS in projects.js (section stays hidden while the list is empty)
(function(){var C=window.CERTS||[],sec=document.getElementById('certs'),box=document.getElementById('certlist');if(!C.length||!sec)return;C.forEach(function(c){var a=document.createElement(c.link?'a':'div');a.className='cert reveal in';if(c.link){a.href=c.link;a.target='_blank';a.rel='noopener'}if(c.img){var im=document.createElement('img');im.src=c.img;im.alt=c.title;im.loading='lazy';a.appendChild(im)}var d=document.createElement('div');d.innerHTML='<h3></h3><p></p>';d.firstChild.textContent=c.title;d.lastChild.textContent=(c.by||'')+(c.year?' · '+c.year:'');a.appendChild(d);box.appendChild(a)});sec.hidden=false})();

// hide the floating buttons while scrolling down on small screens
(function(){var d=document.querySelector('.dock'),y=scrollY;if(!d)return;addEventListener('scroll',function(){var n=scrollY;if(matchMedia('(max-width:640px)').matches)d.classList.toggle('away',n>y&&n>300);else d.classList.remove('away');y=n},{passive:true})})();

// ===== الإعدادات اللي جاية من تاب "الإعدادات" (window.SITE) =====
(function(){
 var S=window.SITE||{};if(!S)return;
 function one(s,v){if(!v)return;var e=document.querySelector(s);if(e)e.textContent=v}
 function all(s,f){document.querySelectorAll(s).forEach(f)}
 if(S.lead_en)EN.lead=S.lead_en;if(S.lead_ar)AR.lead=S.lead_ar;
 if(S.about1_en)EN.about_1=S.about1_en;if(S.about1_ar)AR.about_1=S.about1_ar;
 if(S.about2_en)EN.about_2=S.about2_en;if(S.about2_ar)AR.about_2=S.about2_ar;
 if(S.name_en){var n=String(S.name_en).trim().split(/\s+/),a=document.querySelector('.hero h1 .cream'),b=document.querySelector('.hero h1 .orange');
  if(a)a.textContent=n[0]||'';if(b)b.textContent=n.slice(1).join(' ')||'';one('.card .nm',S.name_en)}
 if(S.photo){var im=document.querySelector('.card img.me');if(im)im.src=S.photo}
 if(S.email){var m='mailto:'+S.email;all('a[href^="mailto:"]',function(a){a.href=m;if(a.classList.contains('btn')){for(var i=0;i<a.childNodes.length;i++){if(a.childNodes[i].nodeType===3){a.childNodes[i].nodeValue=S.email+' ';break}}}})}
 if(S.whatsapp){var num=String(S.whatsapp).replace(/\D/g,'');all('a[href*="wa.me"]',function(a){a.href='https://wa.me/'+num});var sm=document.querySelector('.rc.wa small');if(sm)sm.textContent=num.replace(/^20/,'0')}
 if(S.behance)all('a[href*="behance.net"]',function(a){a.href=S.behance});
 if(S.linkedin)all('a[href*="linkedin.com"]',function(a){a.href=S.linkedin});
 if(S.facebook)all('a[href*="facebook.com"]',function(a){a.href=S.facebook});
 try{setLang(document.documentElement.lang==='ar'?'ar':'en')}catch(e){}
})();
};
