import './cover-motion.js?v=18';
import {animateDialog,animateImage,enterPage} from './motion.js?v=18';
import {initializeFilters} from './filters.js?v=18';
import {springRailBy} from './spring.js?v=12';
import { initializeSectionNavigation } from './navigation.js?v=18';
const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const $=(selector,root=document)=>root.querySelector(selector);
const siteBase=window.XunSite?.basePath||new URL('.',import.meta.url).pathname;

for(const link of $$('[data-return-works]'))link.addEventListener('click',event=>{try{const s=JSON.parse(sessionStorage.getItem('xun:works'));const url=s?.url&&new URL(s.url,location.origin);if(s?.layout==='one-page-v9'&&url?.origin===location.origin&&url.pathname===siteBase){event.preventDefault();sessionStorage.setItem('xun:restore-works','1');url.hash='';location.href=url.href;}}catch{}});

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
  region.addEventListener('click',event=>{const button=event.target.closest('[data-rail-step]');if(!button)return;const gap=parseFloat(getComputedStyle(rail).gap)||0;springRailBy(rail,Number(button.dataset.railStep)*(items[0].clientWidth+gap));});rail.addEventListener('scroll',update,{passive:true});update();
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
