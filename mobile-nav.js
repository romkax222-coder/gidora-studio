(() => {
 document.querySelectorAll('.top .nav-menu').forEach(menu=>{
  menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>menu.open=false));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false;});
 });
})();
