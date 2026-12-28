(() => {
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const native=location.protocol!=='file:' && window.CSS && CSS.supports('view-transition-name','root');
  if (native) {
    const rule=document.createElement('style');
    rule.textContent='@media (prefers-reduced-motion: no-preference){@view-transition{navigation:auto}}';
    document.head.append(rule);
    return;
  }
  if (reduced.matches) return;
  let leaving=false;
  window.addEventListener('pageshow',()=>{leaving=false;document.documentElement.classList.remove('page-leaving');});
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');
    if(!a || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || a.target || a.hasAttribute('download'))return;
    const url=new URL(a.href,location.href);
    const sameFolder=url.protocol==='file:' && location.protocol==='file:' &&
      url.pathname.slice(0,url.pathname.lastIndexOf('/'))===location.pathname.slice(0,location.pathname.lastIndexOf('/'));
    const sameWeb=/^https?:$/.test(url.protocol) && url.origin===location.origin;
    if((!sameFolder&&!sameWeb)||url.pathname===location.pathname||leaving)return;
    event.preventDefault();leaving=true;
    document.documentElement.classList.add('page-leaving');
    window.setTimeout(()=>{location.href=url.href;},180);
  });
})();
