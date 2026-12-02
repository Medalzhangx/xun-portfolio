import {normalizeFilter,matchesFilter,filterState} from './filter-model.js?v=12';
import {animateLayout} from './motion.js?v=18';
import {stopScrollSpring} from './spring.js?v=12';
export function initializeFilters(){
 const filters=document.querySelector('[data-work-filters]');if(!filters)return;
 const cards=[...document.querySelectorAll('[data-project]')],buttons=[...filters.querySelectorAll('[data-filter]')];
 const read=()=>normalizeFilter(new URL(location.href).searchParams.get('category'));let selected=read();
 function render(updateUrl=false){for(const card of cards)card.hidden=!matchesFilter(card.dataset,selected);for(const section of document.querySelectorAll('[data-project-section],[data-project-subgroup]'))section.hidden=!section.querySelector('[data-project]:not([hidden])');for(const button of buttons){const state=filterState(selected,button.dataset.filter);button.setAttribute('aria-pressed',String(state.selected));button.dataset.containsCurrent=String(state.containsCurrent);}filters.dataset.filterCurrent=selected;const count=cards.filter(card=>!card.hidden).length;document.querySelector('[data-filter-status]').textContent='正在显示 '+count+' 个项目';if(updateUrl){const url=new URL(location.href);if(selected==='all')url.searchParams.delete('category');else url.searchParams.set('category',selected);url.hash='works';history.replaceState(null,'',url);}}
 filters.addEventListener('click',event=>{const button=event.target.closest('[data-filter]');if(!button)return;const next=normalizeFilter(button.dataset.filter);if(next===selected)return;stopScrollSpring();const before=filters.getBoundingClientRect();selected=next;animateLayout(cards,()=>{render(true);const shift=filters.getBoundingClientRect().top-before.top;if(before.top<innerHeight&&before.bottom>0&&Math.abs(shift)>.5)scrollBy({top:shift,behavior:'instant'});});});
 addEventListener('popstate',()=>{selected=read();cards.forEach(card=>card.getAnimations().forEach(animation=>animation.cancel()));render();cards.filter(card=>!card.hidden).forEach(card=>card.classList.add('is-revealed'));});

 cards.forEach(card=>card.addEventListener('click',()=>{
   const saved={url:location.pathname+location.search+'#works',scrollY,layout:'one-page-v9'};
   sessionStorage.setItem('xun:works',JSON.stringify(saved));history.replaceState({...history.state,xunWorks:saved},'');
 }));render();
 const restore=async saved=>{
   if(!saved||!Number.isFinite(saved.scrollY))return;
   await document.fonts?.ready;
   stopScrollSpring();
   document.querySelectorAll('.motion-section').forEach(section=>{section.classList.add('is-revealed');section.getAnimations().forEach(a=>a.cancel());});
   requestAnimationFrame(()=>{scrollTo({top:saved.scrollY,behavior:'instant'});requestAnimationFrame(()=>window.XunReturn?.finish());});
 };
 if(window.XunReturn?.saved)restore(window.XunReturn.saved);
 addEventListener('pageshow',event=>{if(event.persisted&&history.state?.xunWorks)restore(history.state.xunWorks);});
}
