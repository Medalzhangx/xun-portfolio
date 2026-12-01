/* Keep previously shared primary-page URLs working after the long-page move. */
(() => {
  const link=document.querySelector('[data-section-redirect]');
  if(!link)return;
  const target=new URL(link.href,location.href);
  target.search=location.search;
  location.replace(target.href);
})();
