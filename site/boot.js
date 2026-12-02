/* Appearance and page continuity, initialized before first paint. */
(() => {
  const root=document.documentElement, system=matchMedia('(prefers-color-scheme:dark)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let preference;try{preference=localStorage.getItem('xun:theme')}catch{}
  let theme=['light','dark'].includes(preference)?preference:system.matches?'dark':'light';
  function syncButton(){document.querySelectorAll('[data-theme-toggle]').forEach(b=>{const label=theme==='dark'?'切换为浅色模式':'切换为深色模式';b.setAttribute('aria-label',label);b.title=label;b.setAttribute('aria-pressed',String(theme==='dark'))})}
  let textureReady;
  // Phones use the lighter animation variants (half the frames); desktop keeps the full files.
  const narrow=matchMedia('(max-width:800px)');
  const artworkSource=img=>reduced.matches?img.dataset.poster:(narrow.matches&&img.dataset.animationMobile)||img.dataset.animation;
  // Only the layer matching the active theme downloads up front; the other waits for a theme switch or the post-load warm-up.
  function syncArtwork(){document.querySelectorAll('[data-art-layer]').forEach(img=>{
    const source=artworkSource(img),current=img.getAttribute('src');
    if(img.dataset.artLayer===theme||current){if(current!==source)img.src=source;}
    if(!img.dataset.prepared){img.dataset.prepared='true';img.onerror=()=>{img.onerror=null;img.src=img.dataset.poster;};const ready=()=>{img.dataset.ready='true';};img.addEventListener('load',ready,{once:true});if(img.complete&&img.naturalWidth)ready();img.decode?.().then(ready).catch(()=>{});}
  });
    const art=document.querySelector('.home-art'),day=art?.querySelector('.studio-light');
    if(art&&day&&!art.dataset.dayReady){
      if(!textureReady){const texture=new Image();texture.src=new URL('assets/home/red-crayon.webp',document.currentScript?.src||new URL('boot.js',location.href)).href;textureReady=texture.decode().catch(()=>{});}
      Promise.all([textureReady,day.decode().catch(()=>{})]).then(()=>requestAnimationFrame(()=>{art.dataset.dayReady='true';}));
    }
  }
  function apply(next,persist=false){theme=next;root.dataset.theme=theme;root.style.colorScheme=theme;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#000000':'#ffffff');if(persist){preference=theme;try{localStorage.setItem('xun:theme',theme)}catch{}}syncButton();syncArtwork()}
  window.XunTheme={apply,syncButton,syncArtwork,current:()=>theme};apply(theme);
  system.addEventListener('change',()=>{if(!preference)apply(system.matches?'dark':'light')});reduced.addEventListener('change',syncArtwork);narrow.addEventListener('change',syncArtwork);
  addEventListener('storage',e=>{if(e.key==='xun:theme'){preference=e.newValue;apply(['light','dark'].includes(preference)?preference:system.matches?'dark':'light')}});
  // Desktop warms the inactive layer once idle so a theme switch stays seamless. Phones skip this: the night file alone is 12 MB, and the stylesheet keeps the loaded drawing visible until the other layer arrives.
  function warmArtwork(){if(!matchMedia('(min-width:801px)').matches||navigator.connection?.saveData)return;document.querySelectorAll('[data-art-layer]').forEach(img=>{if(img.dataset.artLayer!==theme&&!img.getAttribute('src'))img.src=artworkSource(img);});}
  addEventListener('load',()=>{if('requestIdleCallback'in window)requestIdleCallback(warmArtwork,{timeout:4000});else setTimeout(warmArtwork,2000);},{once:true});
  addEventListener('DOMContentLoaded',()=>{syncButton();syncArtwork()},{once:true});
  const basePath=new URL('.',document.currentScript.src).pathname;
  const route=url=>{const p=new URL(url,location.href);return p.origin===location.origin&&p.pathname.startsWith(basePath)?'/'+p.pathname.slice(basePath.length):null};
  window.XunSite={basePath,route};
  let savedReturn=null;
  try{
    const saved=JSON.parse(sessionStorage.getItem('xun:works'));
    const returnUrl=saved?.url&&new URL(saved.url,location.origin);
    const requested=sessionStorage.getItem('xun:restore-works')==='1';
    const back=performance.getEntriesByType('navigation')[0]?.type==='back_forward';
    if(route(location.href)==='/'&&(requested||back)&&saved?.layout==='one-page-v9'&&returnUrl?.pathname===location.pathname&&returnUrl.search===location.search){
      savedReturn=saved;root.classList.add('restoring-works');history.scrollRestoration='manual';
    }
  }catch{}
  window.XunReturn={saved:savedReturn,restored:false,finish(){window.XunReturn.restored=true;root.classList.remove('restoring-works');sessionStorage.removeItem('xun:restore-works');performance.mark('xun:return-restored')}};
  if(savedReturn)setTimeout(()=>window.XunReturn.finish(),4000);

  const slug=url=>route(url)?.match(/^\/works\/([^/]+)\/$/)?.[1];
  const overview=url=>['/','/works/'].includes(route(url));
  function plan(from,to){const a=new URL(from,location.href),b=new URL(to,location.href);if(slug(b)&&overview(a))return{kind:'project',slug:slug(b)};if(slug(a)&&overview(b))return{kind:'back',slug:slug(a)};return{kind:'page'}}
  let pending;try{pending=JSON.parse(sessionStorage.getItem('xun:transition'));sessionStorage.removeItem('xun:transition')}catch{}
  const incoming=pending&&Date.now()-pending.at<10000&&new URL(pending.to,location.href).pathname===location.pathname?pending:null;
  const state=window.XunBoot={incoming,viewTransition:null,restoring:!!savedReturn};if(incoming)root.dataset.arrival=incoming.kind;
  function clear(){document.querySelectorAll('[data-transition-active]').forEach(el=>{el.style.viewTransitionName='';el.removeAttribute('data-transition-active')})}
  function nameMedia(p,outgoing){clear();if(!p.slug)return;const list=(p.kind==='project')===outgoing;const el=document.querySelector(list?`[data-card-media="${p.slug}"]`:`[data-hero-media="${p.slug}"]`);if(el&&el.getBoundingClientRect().width){el.style.viewTransitionName='project-media';el.dataset.transitionActive=''}}
  document.addEventListener('click',e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('a[href]');if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;const to=new URL(a.href,location.href);if(to.origin!==location.origin||to.pathname===location.pathname||!to.pathname.endsWith('/'))return;const p=plan(location.href,to.href);root.dataset.transition=p.kind;nameMedia(p,true);try{sessionStorage.setItem('xun:transition',JSON.stringify({...p,from:location.href,to:to.href,at:Date.now()}))}catch{}},{capture:true});
  addEventListener('pageswap',e=>{if(!e.viewTransition||reduced.matches)return;root.removeAttribute('data-vt-mode');if(!e.activation?.entry?.url)return;const p=plan(location.href,e.activation.entry.url);root.dataset.transition=p.kind;nameMedia(p,true)});
  addEventListener('pagereveal',e=>{state.viewTransition=e.viewTransition;if(savedReturn&&!window.XunReturn.restored){e.viewTransition?.skipTransition();root.removeAttribute('data-arrival');return;}if(!e.viewTransition||reduced.matches){root.removeAttribute('data-arrival');return}const from=window.navigation?.activation?.from?.url||incoming?.from;const p=from?plan(from,location.href):incoming||{kind:'page'};root.dataset.arrival=p.kind;root.dataset.transition=p.kind;nameMedia(p,false);e.viewTransition.ready.then(clear).catch(()=>{});e.viewTransition.finished.finally(()=>root.removeAttribute('data-arrival'))});
})();
