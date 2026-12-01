/* Native scrolling, section-aware navigation and usable browser history. */
export function initializeSectionNavigation() {
  const main=document.querySelector('[data-one-page]');
  if(!main)return;
  const sections=[...main.querySelectorAll('[data-site-section]')];
  const links=[...document.querySelectorAll('[data-section-link]')];
  const header=document.querySelector('.site-header');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let queued=false;

  function select(id){
    for(const link of links){
      if(link.dataset.sectionLink===id)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  function update(){
    queued=false;
    const line=header.getBoundingClientRect().bottom+Math.min(160,(innerHeight-header.offsetHeight)*.25);
    let current=sections[0];
    for(const section of sections){if(section.getBoundingClientRect().top<=line)current=section;}
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)current=sections.at(-1);
    select(current.id);
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(update);}}

  document.addEventListener('click',event=>{
    if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const link=event.target.closest('a[href]');
    if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
    const url=new URL(link.href,location.href);
    if(url.origin!==location.origin||url.pathname!==location.pathname||!url.hash)return;
    const section=sections.find(section=>'#'+section.id===url.hash);
    if(!section)return;
    event.preventDefault();
    const next=new URL(location.href);next.hash=section.id;
    if(next.href!==location.href)history.pushState(null,'',next);
    section.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  });
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('pageshow',schedule);
  addEventListener('popstate',()=>{
    const section=sections.find(section=>'#'+section.id===location.hash);
    section?.scrollIntoView({behavior:'instant',block:'start'});
    schedule();
  });
  document.fonts?.ready.then(schedule);
  update();
}
