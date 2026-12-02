import {createSpring,springScrollTo,stopScrollSpring} from './spring.js?v=12';
function createIndicator(nav,links){
 const indicator=document.createElement('span');indicator.className='nav-indicator';indicator.setAttribute('aria-hidden','true');nav.append(indicator);let initialized=false;
 const spring=createSpring({x:0,width:40},({x,width})=>{indicator.style.transform='translate3d('+x+'px,0,0)';indicator.style.width=width+'px';},{stiffness:230,damping:28});
 function follow(immediate=false){
  const link=links.find(link=>link.hasAttribute('aria-current'));indicator.hidden=!link;if(!link)return;
  const rect=link.getBoundingClientRect(),parent=nav.getBoundingClientRect();
  spring.to({x:rect.left-parent.left,width:rect.width},{immediate:immediate||!initialized});initialized=true;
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
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});addEventListener('pageshow',schedule);addEventListener('popstate',()=>{stopScrollSpring();const section=sections.find(section=>'#'+section.id===location.hash);if(section&&!history.state?.xunWorks)position(section,true);schedule();});document.fonts?.ready.then(schedule);update();
}
