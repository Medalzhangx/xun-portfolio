export const filterParents=Object.freeze({craft:'graphic',vi:'graphic',ui:'graphic',documentary:'video',aigc:'video'});
export const filterKeys=Object.freeze(['all','graphic','video','craft','vi','ui','documentary','aigc']);
export function normalizeFilter(value){return filterKeys.includes(value)?value:'all';}
export function matchesFilter(project,key){return key==='all'||project.parent===key||project.category===key;}
export function filterState(selected,key){return {selected:selected===key,containsCurrent:filterParents[selected]===key};}
