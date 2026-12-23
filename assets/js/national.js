(() => {
  'use strict';
  const lang = document.documentElement.lang;
  const words = {
    fa:['گزارش هفتگی کشور','آرشیو · ۱۲ تا ۱۸ دسامبر ۲۰۲۶ · اتصال زنده فعال نیست','تداوم کلی گزارش‌دهی','گروه‌های قابل مقایسه از کل گروه‌ها','پیام‌های غیربات','مقادیر عددی کلر استخراج‌شده','منبع و روش محاسبه','آخرین به‌روزرسانی','داده‌ها به‌روز نیستند','آمار ناقص است','ارتباط برقرار نشد. آمار آرشیوی نمایش داده می‌شود.','این شاخص‌ها روند ثبت گزارش را نشان می‌دهند. ارزیابی کیفیت آب به بررسی میدانی نیاز دارد.'],
    ar:['التقرير الأسبوعي الوطني','الأرشيف · ١٢–١٨ ديسمبر ٢٠٢٦ · الاتصال المباشر غير مفعّل','انتظام الإبلاغ الإجمالي','المجموعات القابلة للمقارنة من إجمالي المجموعات','رسائل المستخدمين','قراءات الكلور الرقمية المستخرجة','المصدر وطريقة الحساب','آخر تحديث','البيانات قديمة','البيانات غير مكتملة','تعذّر الاتصال. تُعرض بيانات الأرشيف.','تصف المؤشرات انتظام الإبلاغ. يتطلب تقييم جودة المياه فحوصًا ميدانية.'],
    en:['National weekly report','Archive · 12–18 December 2026 · Live updates off','Overall reporting continuity','Comparable groups / total groups','Messages from people','Numeric chlorine readings extracted','Source and method','Last updated','Updates delayed','Partial data','Connection unavailable. Showing the archive.','These figures describe reporting activity. Assessing water quality requires field checks.']
  }[lang];
  const linkLanguage = () => document.querySelectorAll('[data-lang]').forEach(a => {a.hash=location.hash});
  linkLanguage();
  addEventListener('hashchange',linkLanguage);
  const panel=document.querySelector('#demo .dash');
  if(!panel||!words)return;
  function add(parent,tag,value=''){
    const el=document.createElement(tag);
    el.textContent=value;
    parent.append(el);
    return el;
  }
  const area=document.createElement('article');
  area.className='national';
  panel.before(area);
  add(area,'h3',words[0]);
  const status=add(area,'p');
  status.className='status';
  status.setAttribute('role','status');
  const list=add(area,'dl');
  const fields=words.slice(2,6).map(label=>{
    const cell=add(list,'div');
    add(cell,'dt',label);
    return add(cell,'dd');
  });
  add(area,'p',words[11]);
  const source=add(area,'a',words[6]);
  source.href='#evidence';
  const fmt=n=>n.toLocaleString(lang);
  function draw(data,text,warn=false){
    const values=[data.continuity.toLocaleString(lang,{minimumFractionDigits:2,maximumFractionDigits:2})+(lang==='en'?'%':'٪'),fmt(data.comparable)+' / '+fmt(data.groups),fmt(data.messages),fmt(data.readings)];
    fields.forEach((field,i)=>field.textContent=values[i]);
    status.toggleAttribute('data-warning',warn);
    if(status.textContent!==text)status.textContent=text;
  }
  const archive={continuity:67.38,comparable:497,groups:501,messages:117355,readings:39709};
  draw(archive,words[1]);
  // Configure only an approved public aggregate service. No credentials or personal data.
  const url=document.querySelector('meta[name="nww-public-weekly"]')?.content;
  if(!url||!url.startsWith('https://'))return;
  const keys=['version','start','end','updated','partial','continuity','comparable','groups','messages','readings'];
  const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
  function valid(x){
    return x&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))&&x.version===1&&
      validDay(x.start)&&validDay(x.end)&&Date.parse(x.end)-Date.parse(x.start)===6*86400000&&
      typeof x.updated==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(x.updated)&&
      Date.parse(x.updated)<=Date.now()+30000&&Date.parse(x.updated)>=Date.parse(x.start)-12600000&&
      typeof x.partial==='boolean'&&Number.isFinite(x.continuity)&&x.continuity>=0&&x.continuity<=100&&
      [x.comparable,x.groups,x.messages,x.readings].every(n=>Number.isSafeInteger(n)&&n>=0)&&x.comparable>0&&x.comparable<=x.groups;
  }
  let busy=false,latest=0;
  async function refresh(){
    if(busy||document.hidden||location.hash!=='#demo')return;
    busy=true;
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000);
    try{
      const response=await fetch(url,{signal:ctrl.signal,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error();
      const x=await response.json();
      if(!valid(x)||Date.parse(x.updated)<latest)throw Error();
      latest=Date.parse(x.updated);
      const late=Date.now()-latest>90000;
      const stamp=new Date(latest).toLocaleString(lang,{timeZone:'Asia/Tehran',timeZoneName:'short'});
      draw(x,[x.start+' – '+x.end,words[7]+' '+stamp,late&&words[8],x.partial&&words[9]].filter(Boolean).join(' · '),late||x.partial);
      source.hidden=true;
      source.style.display='none';
    }catch{
      draw(archive,words[10]+' '+words[1],true);
      source.hidden=false;
      source.style.display='';
    }finally{clearTimeout(timer);busy=false}
  }
  refresh();
  setInterval(refresh,30000);
  addEventListener('hashchange',refresh);
  document.addEventListener('visibilitychange',refresh);
})();
