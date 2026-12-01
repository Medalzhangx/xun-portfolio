const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)'),ease='cubic-bezier(.22,1,.36,1)';
const all=(s,scope=document)=>[...scope.querySelectorAll(s)];

export function animateLayout(cards,update){
  const before=new Map(cards.filter(c=>!c.hidden).map(c=>[c,c.getBoundingClientRect()])),ghosts=new Map();
  if(!reduce.matches)for(const [card,b]of before){if(!b.width||b.top>=innerHeight||b.bottom<=0)continue;const g=card.cloneNode(true);g.removeAttribute('data-project');g.setAttribute('aria-hidden','true');g.inert=true;g.className='filter-exit-ghost';all('[data-card-media]',g).forEach(el=>el.removeAttribute('data-card-media'));g.style.cssText=`position:fixed;left:${b.x}px;top:${b.y}px;width:${b.width}px;height:${b.height}px;pointer-events:none;z-index:5;background:var(--paper);view-transition-name:none;`;ghosts.set(card,g)}
  cards.forEach(c=>c.getAnimations?.().forEach(a=>a.cancel()));update();cards.filter(c=>!c.hidden).forEach(c=>c.classList.add('is-revealed'));if(reduce.matches)return;
  for(const[c,g]of ghosts){if(!c.hidden)continue;document.body.append(g);g.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.94) translateY(-12px)'}],{duration:260,easing:ease}).finished.catch(()=>{}).finally(()=>g.remove())}
  cards.filter(c=>!c.hidden).forEach(c=>{const old=before.get(c),now=c.getBoundingClientRect();c.animate(old?[{transform:`translate(${old.x-now.x}px,${old.y-now.y}px)`},{transform:'translate(0,0)'}]:[{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'translateY(0)'}],{duration:620,easing:ease})});
}

function appearance(){const b=document.querySelector('[data-theme-toggle]');if(!b)return;b.addEventListener('click',async e=>{
  if(b.getAttribute('aria-busy')==='true')return;const next=window.XunTheme.current()==='dark'?'light':'dark';if(reduce.matches||!document.startViewTransition){window.XunTheme.apply(next,true);return}
  const box=b.getBoundingClientRect(),x=e.clientX||box.x+box.width/2,y=e.clientY||box.y+box.height/2,r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  b.setAttribute('aria-busy','true');root.dataset.vtMode='theme';const vt=document.startViewTransition(()=>window.XunTheme.apply(next,true));vt.ready.catch(()=>{});
  try{await vt.ready;await root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:680,easing:ease,pseudoElement:'::view-transition-new(root)'}).finished}catch{}finally{await vt.finished.catch(()=>{});root.removeAttribute('data-vt-mode');b.removeAttribute('aria-busy')}
})}

function reveal(el,delay=0){if(el.classList.contains('is-revealed'))return;el.classList.add('is-revealed');if(reduce.matches)return;const interactive=el.matches('.detail-section,.project-card,.contact-item,.contact-cta,.resume-actions,.detail-bottom-nav,.site-footer');el.animate(interactive?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'translateY(0)'}],{duration:850,easing:ease,delay,fill:'backwards'});if(interactive){const heading=el.querySelector(':scope>:is(h2,h3)');heading?.animate([{transform:'translateY(18px)'},{transform:'translateY(0)'}],{duration:850,easing:ease,delay,fill:'backwards'})}if(el.matches('.software-group'))all('.software-item',el).forEach((item,i)=>item.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:620,delay:delay+i*55,easing:ease,fill:'backwards'}))}
function scrollSequence(){
  const targets=all('.module-title,.resume-section,.software-section>h2,.software-section>h3,.software-intro,.software-group,.detail-section,.project-section>h2,.project-section>h3,.project-subgroup>h3,.project-subgroup>h4,.project-card,.contact-item,.contact-cta,.resume-actions,.detail-bottom-nav,.site-footer');targets.forEach(el=>el.classList.add('motion-section'));
  if(reduce.matches||!('IntersectionObserver'in window)){targets.forEach(el=>el.classList.add('is-revealed'));return}
  const observer=new IntersectionObserver(entries=>{entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top).forEach(({target},i)=>{reveal(target,Math.min(i*65,195));observer.unobserve(target)})},{threshold:.05,rootMargin:'0px 0px -24px 0px'});
  const incoming=window.XunBoot?.incoming&&'onpagereveal'in window;
  targets.forEach(el=>{const b=el.getBoundingClientRect();if(incoming&&b.top<innerHeight&&b.bottom>0)el.classList.add('is-revealed');else observer.observe(el)});
  all('.resume-section,.detail-section').forEach(el=>{const line=document.createElement('span');line.className='section-rule';line.setAttribute('aria-hidden','true');el.prepend(line)});
  document.addEventListener('focusin',e=>{let el=e.target.closest('.motion-section');while(el){el.classList.add('is-revealed');el=el.parentElement?.closest('.motion-section')}});
  reduce.addEventListener('change',()=>{if(reduce.matches){observer.disconnect();targets.forEach(el=>el.classList.add('is-revealed'))}});
}
function intro(){const boot=window.XunBoot,h=document.querySelector('main h1');if(!h||reduce.matches||boot?.viewTransition||(boot?.incoming&&'onpagereveal'in window))return;
  h.innerHTML=h.innerHTML.split(/<br\s*\/?\s*>/i).map(s=>`<span class="line-mask"><span class="line-content">${s}</span></span>`).join('');
  all('.line-content',h).forEach((el,i)=>el.animate([{transform:'translateY(108%) rotate(1.8deg)'},{transform:'translateY(0) rotate(0)'}],{duration:1050,delay:80+i*110,easing:ease,fill:'backwards'}));
  all('.home-copy>p,.title-meta,.contact-intro>p,.project-subtitle,.project-description,.project-category,.project-duration,.film-description').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'translateY(0)'}],{duration:800,delay:300+i*65,easing:ease,fill:'backwards'}));
  all('.site-header .logo,.site-nav a,.theme-toggle').forEach((el,i)=>el.animate([{opacity:0},{opacity:1}],{duration:600,delay:i*45,easing:ease,fill:'backwards'}));
  all('.home-art,.home-action,.phone-hero,.project-hero-art,.vi-hero-art,.film-stage').forEach((el,i)=>el.animate(el.matches('.film-stage,.home-action')?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(32px) scale(.98)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:1100,delay:280+i*100,easing:ease,fill:'backwards'}));
}
function artDepth(){const art=document.querySelector('.home-art');if(!art||reduce.matches||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;let frame;addEventListener('pointermove',e=>{if(innerWidth<900||frame)return;frame=requestAnimationFrame(()=>{art.style.setProperty('--art-x',`${(e.clientX/innerWidth-.5)*10}px`);art.style.setProperty('--art-y',`${(e.clientY/innerHeight-.5)*7}px`);frame=null})},{passive:true});document.addEventListener('pointerleave',()=>{art.style.setProperty('--art-x','0px');art.style.setProperty('--art-y','0px')})}
export function animateDialog(dialog){if(!reduce.matches)dialog.animate([{opacity:0,transform:'translateY(18px) scale(.975)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:360,easing:ease})}
export function animateImage(image,direction=1){if(!reduce.matches)image.animate([{opacity:.25,transform:`translateX(${direction*18}px) scale(.985)`},{opacity:1,transform:'translateX(0) scale(1)'}],{duration:360,easing:ease})}
export function enterPage(){appearance();scrollSequence();artDepth();intro();addEventListener('pageshow',e=>{if(e.persisted){all('.motion-section').filter(el=>el.getBoundingClientRect().top<innerHeight).forEach(el=>el.classList.add('is-revealed'));window.XunTheme.syncButton()}})}
