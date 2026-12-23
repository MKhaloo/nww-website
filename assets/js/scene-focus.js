(() => {
  const scene = document.querySelector('#top .cockpit-scene');
  const diagram = scene.querySelector('#hero-pyramid');
  const guide = scene.querySelector('.network-guide');
  const card = scene.querySelector('#hero-organization-card');
  const picker = scene.querySelector('.explorer-select');
  const select = picker.querySelector('select');
  const back = scene.querySelector('#hero-camera-back');
  const symbols = [...diagram.querySelectorAll('.pyramid-hit[role="button"]')];
  const rtl = document.documentElement.dir === 'rtl';
  function showGuide(open){
    if(scene.classList.contains('inspecting'))return;
    guide.setAttribute('aria-expanded',String(open));
    card.hidden=!open;
    if(open){
      card.scrollTop=0;
      const y=guide.getBoundingClientRect().bottom-scene.getBoundingClientRect().top;
      card.style.setProperty('--guide-top',(y+6)+'px');
      card.tabIndex=0;
      card.focus({preventScroll:true});
    }else card.removeAttribute('tabindex');
  }
  guide.addEventListener('click',()=>showGuide(card.hidden));
  document.addEventListener('click',event=>{
    if(!card.hidden && !guide.contains(event.target) && !card.contains(event.target))showGuide(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && guide.getAttribute('aria-expanded')==='true'){
      showGuide(false);
      guide.focus({preventScroll:true});
    }
  });
  window.addEventListener('hashchange',()=>showGuide(false));
  scene.addEventListener('focusin',event=>{
    if(guide.getAttribute('aria-expanded')==='true' && !card.contains(event.target) && event.target!==guide)showGuide(false);
  });
  const viewport = scene.querySelector('.scene-viewport');
  const body = document.createElement('div');
  body.className = 'focus-layout';
  viewport.before(body);
  body.append(viewport);
  back.textContent = ({fa:'نمای کلی شبکه',ar:'نظرة عامة',en:'All organizations'})[document.documentElement.lang];
  const identity = card.querySelector('.org-identity');
  const role = card.querySelector('.org-role');
  const stage = document.createElement('div');
  stage.className = 'symbol-stage';
  const disclosure = document.createElement('button');
  disclosure.type = 'button';
  disclosure.className = 'symbol-toggle';
  const labels = {
    fa:['جزئیات بیشتر','بستن جزئیات'],
    en:['More details','Hide details'],
    ar:['عرض التفاصيل','إخفاء التفاصيل']
  }[document.documentElement.lang];
  const extras = ['.organization-facts','.org-exchange','.organization-context','.organization-actions'].map((selector,i)=>{
    const part = card.querySelector(selector);
    if(!part.id)part.id='symbol-info-'+i;
    return part;
  });
  disclosure.setAttribute('aria-controls',extras.map(el=>el.id).join(' '));
  function expand(open){
    disclosure.setAttribute('aria-expanded',String(open));
    disclosure.textContent=labels[Number(open)];
    extras.forEach(el=>el.hidden=!open);
  }
  disclosure.addEventListener('click',()=>{
    const open = disclosure.getAttribute('aria-expanded')!=='true';
    expand(open);
    if(open && card.getBoundingClientRect().bottom>innerHeight)
      card.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  picker.dataset.switch=({fa:'انتخاب سازمان دیگر',ar:'اختيار جهة أخرى',en:'Switch organization'})[document.documentElement.lang];
  const svgNS='http://www.w3.org/2000/svg';
  const line=document.createElementNS(svgNS,'svg');
  line.classList.add('symbol-line');
  line.setAttribute('aria-hidden','true');
  line.innerHTML='<path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle r="9" fill="currentColor" opacity=".15"/><circle r="5" fill="currentColor" stroke="white" stroke-width="2"/>';
  let timer;
  function positionLine(){
    const active=diagram.querySelector('.pyramid-hit.active');
    if(!active||!stage.isConnected)return;
    const bounds=stage.getBoundingClientRect(),tag=identity.getBoundingClientRect(),b=active.getBoundingClientRect();
    const x=tag.right-bounds.left-30,y=tag.bottom-bounds.top;
    const end=Math.min(x,b.right-bounds.left+4),bottom=b.top-bounds.top+b.height*.52;
    if(bottom<=y||!bounds.width)return;
    const radius=Math.max(0,Math.min(14,x-end,(bottom-y)/2));
    line.firstChild.setAttribute('d',`M${x} ${y} V${bottom-radius} Q${x} ${bottom} ${x-radius} ${bottom} H${end}`);
    line.querySelectorAll('circle').forEach(c=>{c.setAttribute('cx',end);c.setAttribute('cy',bottom)});
    line.style.opacity=1;
  }
  const observer=new ResizeObserver(()=>{if(!timer)positionLine()});
  observer.observe(stage);
  function updateLine(){
    line.style.opacity=0;
    clearTimeout(timer);
    timer=setTimeout(()=>{timer=null;positionLine()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:800);
  }
  let previous = 'overview';
  function sync() {
    const key = diagram.dataset.focus || 'overview';
    if(key===previous)return;
    const selected = key !== 'overview';
    const wasPicker = document.activeElement === select;
    const last = symbols.find(el=>el.dataset.actor===previous);
    previous=key;
    scene.classList.toggle('inspecting',selected);
    guide.setAttribute('aria-expanded','false');
    card.hidden=!selected;
    card.removeAttribute('tabindex');
    for(const el of symbols) {
      const available=!selected || el.dataset.actor===key;
      el.setAttribute('tabindex',available?'0':'-1');
      if(available)el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden','true');
    }
    if(selected){
      if(!stage.isConnected){
        stage.dir = rtl?'rtl':'ltr';
        body.append(stage,card);
        stage.append(identity,viewport,line);
        role.after(disclosure);
      }
      stage.dataset.symbol=key;
      updateLine();
      expand(false);
      card.dir=rtl?'rtl':'ltr';
      picker.dir=card.dir;
      if(wasPicker)select.focus({preventScroll:true});
      else back.focus({preventScroll:true});
    }else{
      expand(true);
      disclosure.remove();
      card.prepend(identity);
      body.prepend(viewport);
      stage.remove();
      scene.append(card);
      if(last && !document.querySelector('#top').hidden)last.focus({preventScroll:true});
    }
    if(!document.querySelector('#top').hidden){
      const offset=document.querySelector('header.nav').offsetHeight+10;
      const rect=scene.getBoundingClientRect();
      if(rect.top<offset-2 || rect.top>innerHeight*.38)
        window.scrollBy({top:rect.top-offset,behavior:'instant'});
    }
  }
  new MutationObserver(sync).observe(diagram,{attributes:true,attributeFilter:['data-focus']});
  sync();
})();
