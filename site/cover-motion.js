/* Match the opening backdrop's fade to the actual illustration, at every viewport size. */
const home=document.querySelector('.module-home'),art=home?.querySelector('.home-art');
if(home&&art){
 let queued=false;
 const measure=()=>{queued=false;const distance=art.getBoundingClientRect().top-home.getBoundingClientRect().top;home.style.setProperty('--home-grid-height',Math.max(80,distance)+'px');};
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(measure);}};
 new ResizeObserver(schedule).observe(art);new ResizeObserver(schedule).observe(home);
 addEventListener('resize',schedule,{passive:true});addEventListener('pageshow',schedule);addEventListener('load',schedule,{once:true});document.fonts?.ready.then(schedule);schedule();setTimeout(schedule,1100);
}
