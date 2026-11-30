/* Appearance and page continuity, initialized before first paint. */
(() => {
  const root=document.documentElement, system=matchMedia('(prefers-color-scheme:dark)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let preference;try{preference=localStorage.getItem('xun:theme')}catch{}
  let theme=['light','dark'].includes(preference)?preference:system.matches?'dark':'light';
  function syncButton(){document.querySelectorAll('[data-theme-toggle]').forEach(b=>{const label=theme==='dark'?'切换为浅色模式':'切换为深色模式';b.setAttribute('aria-label',label);b.title=label;b.setAttribute('aria-pressed',String(theme==='dark'))})}
  function syncArtwork(){document.querySelectorAll('[data-theme-art]').forEach(img=>{
    if(img.dataset.renderedTheme===theme&&img.dataset.reduced===String(reduced.matches))return;
    img.dataset.renderedTheme=theme;img.dataset.reduced=String(reduced.matches);const mode=theme;
    img.src=img.dataset[mode+'Poster'];if(reduced.matches)return;
    const loop=new Image();loop.onload=()=>{if(img.isConnected&&theme===mode&&!reduced.matches)img.src=loop.src};loop.src=img.dataset[mode+'Animation'];
  })}
  function apply(next,persist=false){theme=next;root.dataset.theme=theme;root.style.colorScheme=theme;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#000000':'#fbf7f3');if(persist){preference=theme;try{localStorage.setItem('xun:theme',theme)}catch{}}syncButton();syncArtwork()}
  window.XunTheme={apply,syncButton,syncArtwork,current:()=>theme};apply(theme);
  system.addEventListener('change',()=>{if(!preference)apply(system.matches?'dark':'light')});reduced.addEventListener('change',syncArtwork);
  addEventListener('storage',e=>{if(e.key==='xun:theme'){preference=e.newValue;apply(['light','dark'].includes(preference)?preference:system.matches?'dark':'light')}});
  addEventListener('DOMContentLoaded',()=>{syncButton();syncArtwork()},{once:true});
  // The script's own directory is the project root, including on GitHub Pages.
  const basePath=new URL('.',document.currentScript.src).pathname;
  const route=url=>{const p=new URL(url,location.href);return p.origin===location.origin&&p.pathname.startsWith(basePath)?'/'+p.pathname.slice(basePath.length):null};
  window.XunSite={basePath,route};
  const slug=url=>route(url)?.match(/^\/works\/([^/]+)\/$/)?.[1];
  function plan(from,to){const a=new URL(from,location.href),b=new URL(to,location.href);if(slug(b)&&route(a)==='/works/')return{kind:'project',slug:slug(b)};if(slug(a)&&route(b)==='/works/')return{kind:'back',slug:slug(a)};return{kind:'page'}}
  let pending;try{pending=JSON.parse(sessionStorage.getItem('xun:transition'));sessionStorage.removeItem('xun:transition')}catch{}
  const incoming=pending&&Date.now()-pending.at<10000&&new URL(pending.to,location.href).pathname===location.pathname?pending:null;
  const state=window.XunBoot={incoming,viewTransition:null};if(incoming)root.dataset.arrival=incoming.kind;
  function clear(){document.querySelectorAll('[data-transition-active]').forEach(el=>{el.style.viewTransitionName='';el.removeAttribute('data-transition-active')})}
  function nameMedia(p,outgoing){clear();if(!p.slug)return;const list=(p.kind==='project')===outgoing;const el=document.querySelector(list?`[data-card-media="${p.slug}"]`:`[data-hero-media="${p.slug}"]`);if(el&&el.getBoundingClientRect().width){el.style.viewTransitionName='project-media';el.dataset.transitionActive=''}}
  document.addEventListener('click',e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('a[href]');if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;const to=new URL(a.href,location.href);if(to.origin!==location.origin||to.pathname===location.pathname||!to.pathname.endsWith('/'))return;const p=plan(location.href,to.href);root.dataset.transition=p.kind;nameMedia(p,true);try{sessionStorage.setItem('xun:transition',JSON.stringify({...p,from:location.href,to:to.href,at:Date.now()}))}catch{}},{capture:true});
  addEventListener('pageswap',e=>{if(!e.viewTransition||reduced.matches)return;root.removeAttribute('data-vt-mode');if(!e.activation?.entry?.url)return;const p=plan(location.href,e.activation.entry.url);root.dataset.transition=p.kind;nameMedia(p,true)});
  addEventListener('pagereveal',e=>{state.viewTransition=e.viewTransition;if(!e.viewTransition||reduced.matches){root.removeAttribute('data-arrival');return}const from=window.navigation?.activation?.from?.url||incoming?.from;const p=from?plan(from,location.href):incoming||{kind:'page'};root.dataset.arrival=p.kind;root.dataset.transition=p.kind;nameMedia(p,false);e.viewTransition.ready.then(clear).catch(()=>{});e.viewTransition.finished.finally(()=>root.removeAttribute('data-arrival'))});
})();
