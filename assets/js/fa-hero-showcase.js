/* Mobile-focused overview and compact network navigation for the Persian hero. */
(() => {
  const scene=document.querySelector('#top .cockpit-scene');
  const svg=document.getElementById('hero-pyramid');
  const select=document.getElementById('hero-actor-select');
  if(!scene||!svg||!select)return;

  document.querySelectorAll('[data-mobile-actor]').forEach(button=>{
    button.addEventListener('click',()=>{
      const actor=button.dataset.mobileActor;
      if(!actor)return;
      select.value=actor;
      select.dispatchEvent(new Event('change',{bubbles:true}));
    });
  });

  const mobile=window.matchMedia('(max-width:760px)');
  function syncOverview(){
    if(svg.dataset.focus!=='overview')return;
    svg.setAttribute('viewBox',mobile.matches?'95 -5 470 570':'-8 -5 838 570');
  }
  syncOverview();
  if(mobile.addEventListener)mobile.addEventListener('change',syncOverview);
  else mobile.addListener(syncOverview);
  window.addEventListener('resize',syncOverview,{passive:true});
})();