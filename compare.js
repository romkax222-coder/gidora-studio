(() => {
 const projects={
  mug:{name:'Термокружка',reference:'reference-mug.jpeg',result:'mug.jpeg'},
  shirt:{name:'Рубашка',reference:'reference-shirt.jpeg',result:'shirt.jpeg'}
 };
 document.querySelectorAll('.comparison').forEach(comparison=>{
  const range=comparison.querySelector('.compare-range');
  const frame=comparison.querySelector('.compare-frame');
  const update=()=>frame.style.setProperty('--split',range.value+'%');
  range.addEventListener('input',update);update();
  const buttons=[...comparison.querySelectorAll('[data-compare]')];
  buttons.forEach(button=>button.addEventListener('click',()=>{
   const project=projects[button.dataset.compare];
   const before=frame.querySelector('.compare-before'),after=frame.querySelector('.compare-after');
   before.src=project.reference;before.alt='Референс: '+project.name;
   after.src=project.result;after.alt='Готовая карточка: '+project.name;
   comparison.querySelector('.compare-caption').textContent=project.name+' · Референс и оформление';
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   range.value=45;update();
  }));
 });
})();
