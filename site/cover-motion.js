/* Keep enough canvas for full screenshot cards; fade into the illustration. */
const home=document.querySelector('.module-home'),art=home?.querySelector('.home-art');
if(home&&art){
 let queued=false;
 const measure=()=>{queued=false;const distance=art.getBoundingClientRect().top-home.getBoundingClientRect().top;const height=matchMedia('(min-width:801px)').matches?Math.max(400,Math.min(500,distance+240)):Math.max(240,distance);home.style.setProperty('--home-grid-height',height+'px');};
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(measure);}};
 new ResizeObserver(schedule).observe(art);new ResizeObserver(schedule).observe(home);
 addEventListener('resize',schedule,{passive:true});addEventListener('pageshow',schedule);addEventListener('load',schedule,{once:true});document.fonts?.ready.then(schedule);schedule();setTimeout(schedule,1100);
}

const works=document.querySelector('.module-works'),cover=works?.querySelector('.page-title'),filters=works?.querySelector('.filters'),results=works?.querySelector('[data-project-results]');
if(cover&&filters&&results){
 const fit=()=>{const header=document.querySelector('.site-header'),gap=results.getBoundingClientRect().top-cover.getBoundingClientRect().bottom,top=header.offsetHeight+20+parseFloat(getComputedStyle(works).paddingTop);cover.style.minHeight=Math.max(240,innerHeight-top-gap+10)+'px';};
 new ResizeObserver(fit).observe(filters);addEventListener('resize',fit,{passive:true});addEventListener('load',fit,{once:true});document.fonts?.ready.then(fit);fit();
}
