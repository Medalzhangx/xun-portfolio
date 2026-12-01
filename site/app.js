import { animateLayout, animateDialog, animateImage, enterPage } from './motion.js?v=8';
import { initializeSectionNavigation } from './navigation.js?v=8';
const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const $=(selector,root=document)=>root.querySelector(selector);
const siteBase=window.XunSite?.basePath||new URL('.',import.meta.url).pathname;

function initializeFilters(){
  const filters=$('[data-work-filters]');if(!filters)return;
  const cards=$$('[data-project]');const allKeys=new Set(['all','graphic','video','craft','vi','ui','documentary','aigc']);
  const parent={craft:'graphic',vi:'graphic',ui:'graphic',documentary:'video',aigc:'video'};
  let selected=new URL(location.href).searchParams.get('category')||'all';if(!allKeys.has(selected))selected='all';
  const match=(card,key)=>key==='all'||card.dataset.parent===key||card.dataset.category===key;
  function render(updateUrl=false){
    for(const card of cards)card.hidden=!match(card,selected);
    for(const section of $$('[data-project-section]'))section.hidden=!$('[data-project]:not([hidden])',section);
    for(const group of $$('[data-project-subgroup]'))group.hidden=!$('[data-project]:not([hidden])',group);
    for(const button of $$('[data-filter]',filters)){
      const key=button.dataset.filter;
      const active=selected===key||(button.classList.contains('filter-parent')&&(selected==='all'||parent[selected]===key));
      button.setAttribute('aria-pressed',String(active));
    }
    const count=cards.filter(c=>!c.hidden).length;const counter=$('[data-result-count]');if(counter)counter.textContent=`${count} 个项目`;
    const status=$('[data-filter-status]');if(status)status.textContent=`正在显示 ${count} 个项目`;
    if(updateUrl){const url=new URL(location.href);if(selected==='all')url.searchParams.delete('category');else url.searchParams.set('category',selected);url.hash='works';history.replaceState(null,'',url);}
  }
  filters.addEventListener('click',event=>{const b=event.target.closest('[data-filter]');if(!b)return;selected=selected===b.dataset.filter?'all':b.dataset.filter;animateLayout(cards,()=>render(true));});
  addEventListener('popstate',()=>{const key=new URL(location.href).searchParams.get('category')||'all';selected=allKeys.has(key)?key:'all';render();});
  cards.forEach(card=>card.addEventListener('click',()=>{sessionStorage.setItem('xun:works',JSON.stringify({url:location.pathname+location.search+'#works',scrollY:scrollY,layout:'one-page-v8'}));}));
  render();
  if(sessionStorage.getItem('xun:restore-works')==='1'){
    sessionStorage.removeItem('xun:restore-works');
    try{
      const saved=JSON.parse(sessionStorage.getItem('xun:works'));
      const savedUrl=saved?.url&&new URL(saved.url,location.origin);
      if(saved?.layout==='one-page-v8'&&savedUrl?.pathname===location.pathname&&savedUrl.search===location.search){
        const restore=async()=>{
          await document.fonts?.ready;
          await window.XunBoot?.viewTransition?.finished.catch(()=>{});
          requestAnimationFrame(()=>{
            scrollTo({top:saved.scrollY,behavior:'instant'});
            // Previously viewed content is ready immediately on return.
            for(const section of $$('.motion-section')){
              const rect=section.getBoundingClientRect();
              if(rect.top<innerHeight&&rect.bottom>0){
                section.classList.add('is-revealed');
                section.getAnimations().forEach(animation=>animation.cancel());
              }
            }
          });
        };
        if(document.readyState==='complete')restore();else addEventListener('pageshow',restore,{once:true});
      }
    }catch{}
  }
}
for(const link of $$('[data-return-works]'))link.addEventListener('click',event=>{try{const s=JSON.parse(sessionStorage.getItem('xun:works'));const url=s?.url&&new URL(s.url,location.origin);if(s?.layout==='one-page-v8'&&url?.origin===location.origin&&url.pathname===siteBase){event.preventDefault();sessionStorage.setItem('xun:restore-works','1');location.href=url.href;}}catch{}});

let toastTimer;
function toast(text){let el=$('[data-toast]');if(!el){el=document.createElement('div');el.className='toast';el.dataset.toast='';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.append(el);}el.textContent=text;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.hidden=true},2300);}
async function copyText(text){
  if(navigator.clipboard&&isSecureContext){await navigator.clipboard.writeText(text);return;}
  const input=document.createElement('textarea');input.value=text;input.setAttribute('readonly','');input.style.cssText='position:fixed;left:-9999px;top:0;';document.body.append(input);input.select();const ok=document.execCommand('copy');input.remove();if(!ok)throw Error('copy');
}
for(const button of $$('[data-copy]'))button.addEventListener('click',async()=>{const old=button.textContent;try{await copyText(button.dataset.copy);button.textContent='已复制';toast(button.dataset.copyLabel==='微信号'?'已复制微信号':'已复制邮箱');setTimeout(()=>{button.textContent=old},1900);}catch{toast('请长按账号文字复制');}});

for(const player of $$('[data-player]')){
  const video=$('video',player);const button=$('[data-play]',player);
  button?.addEventListener('click',()=>video.play().catch(()=>toast('视频暂时未能播放，请稍后重试')));
  video.addEventListener('play',()=>{player.classList.add('is-playing','has-started');for(const other of $$('video'))if(other!==video&&!other.muted)other.pause();});
  video.addEventListener('pause',()=>player.classList.remove('is-playing'));
  video.addEventListener('ended',()=>{player.classList.remove('is-playing','has-started')});
  video.addEventListener('error',()=>{if(video.error&&video.networkState===3)toast('视频加载未完成，请刷新后重试');});
}

for(const region of $$('[data-phone-gallery]')){
  const rail=$('[data-phone-rail]',region);if(!rail)continue;const items=$$('.art-frame',rail);const status=$('[data-rail-status]',region);
  const update=()=>{const first=items[0];if(!first)return;const gap=parseFloat(getComputedStyle(rail).gap)||0;const index=Math.min(items.length,Math.max(1,Math.round(rail.scrollLeft/(first.clientWidth+gap))+1));if(status)status.textContent=`${index} / ${items.length}`;};
  region.addEventListener('click',event=>{const button=event.target.closest('[data-rail-step]');if(!button)return;const gap=parseFloat(getComputedStyle(rail).gap)||0;rail.scrollBy({left:Number(button.dataset.railStep)*(items[0].clientWidth+gap),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});rail.addEventListener('scroll',update,{passive:true});update();
}

const dialog=$('[data-lightbox]');
if(dialog){
  let items=[];let index=0;let opener;
  const image=$('[data-lightbox-image]',dialog);const caption=$('[data-lightbox-caption]',dialog);const counter=$('[data-lightbox-counter]',dialog);
  function show(next){const direction=next>=index?1:-1;image.onload=()=>{if(dialog.open)animateImage(image,direction);};index=(next+items.length)%items.length;const item=items[index];image.src=item.dataset.full||$('img',item).src;image.alt=item.dataset.caption||$('img',item).alt;caption.textContent=image.alt;counter.textContent=`${index+1} / ${items.length}`;}
  for(const button of $$('[data-lightbox-item]'))button.addEventListener('click',()=>{opener=button;const group=button.dataset.gallery||'project';items=$$('[data-lightbox-item]').filter(x=>(x.dataset.gallery||'project')===group);index=items.indexOf(button);show(index);dialog.showModal();animateDialog(dialog);document.documentElement.classList.add('lightbox-open');});
  $('[data-lightbox-close]',dialog).addEventListener('click',()=>dialog.close());
  $('[data-lightbox-prev]',dialog).addEventListener('click',()=>show(index-1));$('[data-lightbox-next]',dialog).addEventListener('click',()=>show(index+1));
  dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();show(index-1)}if(event.key==='ArrowRight'){event.preventDefault();show(index+1)}});
  dialog.addEventListener('close',()=>{document.documentElement.classList.remove('lightbox-open');image.removeAttribute('src');opener?.focus({preventScroll:true});});
  let touchX;image.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].screenX},{passive:true});image.addEventListener('touchend',e=>{if(touchX===undefined)return;const delta=e.changedTouches[0].screenX-touchX;if(Math.abs(delta)>55)show(index+(delta<0?1:-1));touchX=undefined},{passive:true});
}
initializeFilters();
initializeSectionNavigation();
enterPage();
