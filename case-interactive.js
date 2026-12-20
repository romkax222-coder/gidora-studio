(() => {
 const dialog=document.querySelector('.cover-dialog');
 document.querySelector('.cover-open').addEventListener('click',()=>dialog.showModal());
 dialog.querySelector('.cover-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 const descriptions=['Крупный заголовок помогает сразу узнать товар.','Кружка занимает центральное место, чтобы хорошо читалась её форма.','Короткие подписи рядом с товаром показывают его основные преимущества.'];
 const buttons=[...document.querySelectorAll('[data-detail]')];
 function select(i){
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.detail)===i)));
  document.getElementById('detail-text').textContent=buttons.find(b=>Number(b.dataset.detail)===i && b.dataset.description)?.dataset.description || descriptions[i];
 }
 buttons.forEach(b=>{b.addEventListener('click',()=>select(Number(b.dataset.detail)));b.addEventListener('mouseenter',()=>select(Number(b.dataset.detail)));});
 select(0);
})();
