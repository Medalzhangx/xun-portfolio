/* Keep enough canvas for full screenshot cards; fade into the illustration. */
const home=document.querySelector('.module-home'),art=home?.querySelector('.home-art');
if(home&&art){
 let queued=false;
 const measure=()=>{queued=false;const distance=art.getBoundingClientRect().top-home.getBoundingClientRect().top;const height=matchMedia('(min-width:801px)').matches?Math.max(400,Math.min(500,distance+240)):Math.max(240,distance);home.style.setProperty('--home-grid-height',height+'px');};
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(measure);}};
 new ResizeObserver(schedule).observe(art);new ResizeObserver(schedule).observe(home);
 addEventListener('resize',schedule,{passive:true});addEventListener('pageshow',schedule);addEventListener('load',schedule,{once:true});document.fonts?.ready.then(schedule);schedule();setTimeout(schedule,1100);
}
