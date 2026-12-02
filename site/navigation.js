import {animateSpring,springScrollTo,stopScrollSpring} from './spring.js?v=10';
function createIndicator(nav,links){
 const indicator=document.createElement('span');indicator.className='nav-indicator';indicator.setAttribute('aria-hidden','true');nav.append(indicator);let previous=-1;
 function follow(immediate=false){
  const index=links.findIndex(link=>link.hasAttribute('aria-current'));indicator.hidden=index<0;if(index<0)return;
  const rect=links[index].getBoundingClientRect(),parent=nav.getBoundingClientRect();
  indicator.style.left=(rect.left-parent.left)+'px';indicator.style.width=rect.width+'px';
  if(!immediate&&previous>=0&&previous!==index){const direction=Math.sign(index-previous);animateSpring(indicator,p=>({opacity:Math.max(0,Math.min(p,1)),transform:'translateY('+direction*6*(1-p)+'px)'}),{stiffness:170,damping:27});}
  previous=index;
 }
 addEventListener('resize',()=>follow(true));document.fonts?.ready.then(()=>follow(true));follow(true);return follow;
}
export function initializeSectionNavigation(){
 const nav=document.querySelector('.site-nav');if(!nav)return;
 const links=[...nav.querySelectorAll('[data-section-link]')],follow=createIndicator(nav,links),main=document.querySelector('[data-one-page]');if(!main)return;
 const sections=[...main.querySelectorAll('[data-site-section]')],header=document.querySelector('.site-header');let queued=false,currentId='';
 function select(id){if(id===currentId)return;currentId=id;for(const link of links){if(link.dataset.sectionLink===id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}follow();}
 function update(){queued=false;const line=header.getBoundingClientRect().bottom+Math.min(160,(innerHeight-header.offsetHeight)*.25);let current=sections[0];for(const section of sections)if(section.getBoundingClientRect().top<=line)current=section;if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)current=sections.at(-1);select(current.id);}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(update);}}
 function position(section,immediate=false){const padding=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||header.offsetHeight;springScrollTo(scrollY+section.getBoundingClientRect().top-padding,{immediate});}
 document.addEventListener('click',event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const link=event.target.closest('a[href]');if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;const url=new URL(link.href,location.href);if(url.origin!==location.origin||url.pathname!==location.pathname||!url.hash)return;const section=sections.find(section=>'#'+section.id===url.hash);if(!section)return;event.preventDefault();const next=new URL(location.href);next.hash=section.id;if(next.href!==location.href)history.pushState(null,'',next);position(section);});
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});addEventListener('pageshow',schedule);addEventListener('popstate',()=>{stopScrollSpring();const section=sections.find(section=>'#'+section.id===location.hash);if(section)position(section,true);schedule();});document.fonts?.ready.then(schedule);update();
}
