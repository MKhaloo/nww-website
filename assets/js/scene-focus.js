(() => {
  const scene = document.querySelector('#top .cockpit-scene');
  const diagram = scene.querySelector('#hero-pyramid');
  const rail = document.querySelector('#top .cockpit-right');
  const card = rail.querySelector('#hero-organization-card');
  const picker = rail.querySelector('.explorer-select');
  const select = picker.querySelector('select');
  const back = scene.querySelector('#hero-camera-back');
  const symbols = [...diagram.querySelectorAll('.pyramid-hit[role="button"]')];
  const placeholders = [picker,card].map(node => {
    const slot = document.createComment('overview');
    node.before(slot);
    return slot;
  });
  const rtl = document.documentElement.dir === 'rtl';
  const toolbar = scene.querySelector('.visual-top');
  const viewport = scene.querySelector('.scene-viewport');
  const body = document.createElement('div');
  body.className = 'focus-layout';
  viewport.before(body);
  body.append(viewport);
  back.textContent = ({fa:'نمای کلی شبکه',ar:'نظرة عامة',en:'All organizations'})[document.documentElement.lang];
  let previous = 'overview';
  function sync() {
    const key = diagram.dataset.focus || 'overview';
    if(key===previous)return;
    const selected = key !== 'overview';
    const wasPicker = document.activeElement === select;
    const last = symbols.find(el=>el.dataset.actor===previous);
    previous=key;
    scene.classList.toggle('inspecting',selected);
    rail.classList.toggle('inside-scene',selected);
    for(const el of symbols) {
      const available=!selected || el.dataset.actor===key;
      el.setAttribute('tabindex',available?'0':'-1');
      if(available)el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden','true');
    }
    if(selected){
      if(!scene.contains(card)){
        toolbar.append(picker);
        body.append(card);
      }
      card.dir=rtl?'rtl':'ltr';
      picker.dir=card.dir;
      if(wasPicker)select.focus({preventScroll:true});
      else back.focus({preventScroll:true});
    }else{
      placeholders[0].after(picker);
      placeholders[1].after(card);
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
