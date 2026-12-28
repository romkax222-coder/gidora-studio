'use strict';
const $ = id => document.getElementById(id);
const icon = name => '<svg class="'+name+'" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const price = value => value.toLocaleString('ru-RU')+' ₽';
function escapeHTML(s) {
  const div=document.createElement('div');
  div.textContent=s;
  return div.innerHTML.replaceAll('"','&quot;').replaceAll("'","&#39;");
}
const items = studio.data.bouquets.filter(p=>p.visible);
const settings = studio.data;
function deliveryText(){
  return settings.fee && settings.threshold ? 'Доставка '+price(settings.fee)+', бесплатно от '+price(settings.threshold)+'.' : 'Бесплатная доставка.';
}
const item = id=>items.find(p=>p.id===+id);
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('fleur.'+key))??fallback}catch{return fallback}
}
const saved = new Set(read('likes',[]).filter(id=>item(id)));
const cart = new Map(read('bag',[]).filter(([id,n])=>item(id)&&Number.isInteger(n)&&n>0));
const sum = ()=>[...cart].reduce((total,[id,n])=>total+n*item(id).cost,0);
let chosenNote='', slide=0, timer, cleanup, showingAll=false;
const actions={};
function update(){
  for(const [id,n] of [['amount',[...cart.values()].reduce((a,b)=>a+b,0)],['likes',saved.size]]){
    $(id).hidden=!n;$(id).textContent=n;
  }
  document.querySelectorAll('.save').forEach(b=>{
    b.setAttribute('aria-pressed',saved.has(+b.dataset.id));
    b.setAttribute('aria-label',(saved.has(+b.dataset.id)?'Убрать из избранного — ':'В избранное — ')+item(b.dataset.id).name);
  });
  try{
    localStorage.setItem('fleur.likes',JSON.stringify([...saved]));
    localStorage.setItem('fleur.bag',JSON.stringify([...cart]));
  }catch{}
}
function panel(title,html){
  cleanup?.();cleanup=null;
  $('inside').innerHTML='<h2 id="heading" tabindex="-1">'+escapeHTML(title)+'</h2>'+html;
  if(!$('panel').open)$('panel').showModal();
  $('panel').scrollTop=0;
  $('heading').focus({preventScroll:true});
  update();
}
$('panel').addEventListener('close',()=>{if(!$('panel').open){cleanup?.();cleanup=null}});
$('panel').onclick=e=>{if(e.detail&&e.clientX<$('panel').getBoundingClientRect().left&&e.target===$('panel'))actions.close()};
actions.close=()=>$('panel').close();
function toast(message){
  clearTimeout(timer);$('toast').textContent=message;$('toast').className='show';
  timer=setTimeout(()=>$('toast').className='',1900);
}
function saveButton(id){
  return '<button class="save" data-action="like" data-id="'+id+'">'+icon('heart')+'</button>';
}
const fields=['query','type','occasion','shade','budget'];
const flowers=['Розы','Пионы','Тюльпаны','Гвоздики','Эустомы','Гипсофила'];
for(const [key,values] of [['type',flowers],['occasion',occasions],['shade',new Set(items.map(p=>p.color))]]){
  for(const text of values)$(key).add(new Option(text,text));
}
const normalize = s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim();
function matches(p,q){
  const source=normalize(p.name+' '+p.composition+' '+p.color+' '+p.moments.map(i=>occasions[i]).join(' '));
  return normalize(q).split(' ').every(word=>{
    if(['розы','роза','розу','роз'].includes(word))return /(^| )роз(ы|а|у| )/.test(source);
    return source.includes(word)||word.length>3&&source.includes(word.replace(/(ые|ая|ый|ие|ы|и|а|у|я|ов)$/,''));
  });
}
function render(){
  const [q,t,o,s,b]=fields.map(k=>$(k).value);
  const list=showingAll?items.filter(p=>matches(p,q)&&(!t||normalize(p.composition).split(' ').includes(normalize(t)))&&(!s||s===p.color)&&(!o||p.moments.includes(occasions.indexOf(o)))&&(!b||(b==='-1'?p.cost>=6000:p.cost<=+b))):items.filter(p=>p.featured);
  if(!showingAll&&!list.length)list.push(...items.slice(0,4));
  $('filters').hidden=showingAll===false;
  $('showAll').hidden=showingAll;
  $('collection').textContent=showingAll||!items.some(p=>p.featured)?'Каталог букетов':'Бестселлеры';
  $('products').innerHTML=list.map(p=>`<article class="card">
    <button class="picture" data-action="view" data-id="${p.id}" aria-label="Открыть букет ${escapeHTML(p.name)}"><img src="${p.photo}" alt="${escapeHTML(p.composition)}" loading="lazy"></button>
    ${saveButton(p.id)}
    <div class="row"><div><h3><button data-action="view" data-id="${p.id}">${escapeHTML(p.name)}</button></h3><p>${price(p.cost)}</p></div>
    <button class="round" data-action="add" data-id="${p.id}" aria-label="В корзину — ${escapeHTML(p.name)}">${icon('bag')}</button></div>
    </article>`).join('')||'<div class="empty"><p>Таких букетов пока нет. Попробуйте другой запрос или измените фильтры.</p><button class="chip" data-action="reset">Показать все букеты</button></div>';
  if(!items.length){
    $('products').innerHTML='<p class="empty">Скоро здесь появятся новые букеты.</p>';
    $('showAll').hidden=true;
  }
  update();
}
fields.forEach(key=>$(key).addEventListener('input',render));
function catalog(key,value){
  actions.close();showingAll=true;
  fields.forEach(k=>$(k).value=k===key?value:'');
  render();
  $('catalog').scrollIntoView();
  if(key==='query')$('query').focus({preventScroll:true});
}
actions.all=actions.reset=()=>catalog();
actions.search=()=>catalog('query','');
actions.type=i=>catalog('type',flowers[i]);
actions.moment=i=>catalog('occasion',occasions[i]);
actions.note=i=>{chosenNote=notes[i];delete draft.message;actions.moment(i);toast('Текст добавлен в открытку')};
$('notes').innerHTML=notes.map((n,i)=>`<button class="chip" data-action="note" data-id="${i}">${n}</button>`).join('');
const option=(action,title,id='')=>`<button class="option" data-action="${action}" data-id="${id}">${title}${icon('arrow')}</button>`;
actions.catalog=()=>panel('Каталог',option('all','Все букеты')+flowers.map((f,i)=>option('type',f,i)).join(''));
actions.mood=()=>panel('По поводу',occasions.map((o,i)=>option('moment',o,i)).join('')+option('words','Подобрать по словам'));
actions.menu=()=>panel('Меню',option('location','Город доставки')+option('catalog','Каталог')+option('mood','По поводу')+option('delivery','Доставка')+option('about','О нас')+option('manage','Управление магазином'));
actions.manage=()=>{actions.close();location.hash='admin'};
actions.about=()=>{actions.close();$('about').scrollIntoView()};
actions.words=()=>{actions.close();$('notes').parentElement.scrollIntoView()};
actions.view=id=>{
  const p=item(id);
  panel(p.name,`<img class="detail" src="${p.photo}" alt="${escapeHTML(p.composition)}"><p>${escapeHTML(p.composition)}.</p>
  <p class="hint">К букету можно добавить бесплатную открытку при оформлении.</p>
  <div class="row"><h3>${price(p.cost)}</h3>${saveButton(id)}</div>
  <button class="primary" data-action="add" data-id="${id}">В корзину ${icon('bag')}</button>`);
};
actions.like=id=>{
  if(saved.has(id))saved.delete(id);else saved.add(id);
  if($('panel').open&&$('savedList'))actions.saved();else update();
};
const empty=text=>`<div class="empty"><p>${text}</p><button data-action="all" class="chip">Выбрать букет</button></div>`;
actions.saved=()=>panel('Избранное','<div id="savedList">'+([...saved].map(id=>{
  const p=item(id);return `<div class="line">
  <button data-action="view" data-id="${id}"><img src="${p.photo}" alt="${escapeHTML(p.name)}"></button>
  <div><h3>${escapeHTML(p.name)}</h3><strong>${price(p.cost)}</strong><button class="link" data-action="add" data-id="${id}">В корзину</button></div>
  ${saveButton(id)}</div>`;
}).join('')||empty('Нажмите на сердце у букета, чтобы сохранить его здесь.'))+'</div>');
actions.add=id=>{cart.set(id,(cart.get(id)||0)+1);actions.cart()};
actions.less=id=>{if(cart.get(id)===1)cart.delete(id);else cart.set(id,cart.get(id)-1);actions.cart()};
actions.remove=id=>{cart.delete(id);actions.cart()};
actions.cart=()=>panel('Корзина',cart.size?[...cart].map(([id,n])=>{
  const p=item(id);return `<div class="line"><img src="${p.photo}" alt="">
  <div><h3>${escapeHTML(p.name)}</h3><strong>${price(p.cost*n)}</strong>
  <div class="stepper"><button data-action="less" data-id="${id}" aria-label="Уменьшить количество">−</button>${n}<button data-action="add" data-id="${id}" aria-label="Увеличить количество">+</button></div></div>
  <button data-action="remove" data-id="${id}" aria-label="Удалить ${escapeHTML(p.name)}">${icon('close')}</button></div>`;
}).join('')+`<div class="row total"><span>Букеты</span><b>${price(sum())}</b></div>
<p class="hint">${deliveryText()} Демо без оплаты.</p>
<button class="primary" data-action="order">Оформить заказ ${icon('arrow')}</button>
<button class="link" data-action="close">Продолжить покупки</button>`:empty('Ваша корзина пока пуста.'));
const slides=settings.banners.filter(([id])=>item(id));
if(!slides.length){
  slides.push([items[0]?.id,...settings.banners[0].slice(1,4),'Выбрать букет','all']);
}
document.querySelector('.pager').hidden=slides.length<2;
document.querySelector('.pager span:last-of-type').textContent='0'+slides.length;
document.querySelector('.seal').hidden=!items.length;
function changeSlide(delta){
  slide=(slide+delta+slides.length)%slides.length;
  const [id,a,b,c,d,action]=slides[slide];
  const image=document.querySelector('.art img');
  image.src=item(id)?.photo||'54.jpg';
  image.alt=item(id)?.composition||'Мастерская Fleur';
  document.querySelector('.copy').innerHTML=`<h1>${escapeHTML(a)}<br><em>${escapeHTML(b)}</em></h1><p>${escapeHTML(c).replaceAll('\n','<br>')}</p><button data-action="${action}" class="primary">${escapeHTML(d)} ${icon('arrow')}</button>`;
  $('slideNo').textContent='0'+(slide+1);
  document.querySelector('.track i').style.width=(slide+1)*100/slides.length+'%';
}
actions.next=()=>changeSlide(1);actions.prev=()=>changeSlide(-1);
actions.featured=()=>actions.view(slides[slide][0]);
document.addEventListener('click',event=>{
  const b=event.target.closest('button[data-action]');
  if(b&&actions[b.dataset.action])actions[b.dataset.action](Number(b.dataset.id));
});
if(!studio.admin){
  changeSlide(0);
  render();
}
