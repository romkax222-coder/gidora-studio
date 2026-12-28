const $ = selector => document.querySelector(selector);
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const money = n => n.toLocaleString('ru')+' ₽';
const pointsLabel = n => ({one:'балл',few:'балла',many:'баллов'})[new Intl.PluralRules('ru').select(n)] || 'балла';
const menu = [
  ['Капучино',61,260,'Эспрессо и плотная молочная пена','Кофе',250],
  ['Айс-латте',48,320,'Двойной эспрессо, молоко и лёд','Холодные Кофе',350],
  ['Айс-матча',82,360,'Матча, молоко и кубики льда','Холодные Матча',350],
  ['Круассан',20,190,'Слоёное тесто на сливочном масле','Выпечка'],
  ['Латте',64,290,'Мягкий кофе с тонким слоем пены','Кофе',300],
  ['Флэт уайт',39,280,'Двойной эспрессо и немного молока','Кофе',200],
  ['Матча-латте',77,330,'Японский зелёный чай с молоком','Матча',300],
  ['Американо',37,190,'Эспрессо и горячая вода','Кофе',250]
];
const shops=[['На Покровке','Покровка, 12'],['У Чистых прудов','Чистопрудный бульвар, 5'],['На Тверской','Тверская, 18']];
const slides=[
 ['Кофе в твоём','ритме.',67,'Выбери напиток и время самовывоза.<br>Мы приготовим кофе к твоему приходу.','Смотреть меню',null],
 ['Лёд и','эспрессо.',51,'Попробуй айс-латте на овсяном молоке<br>или добавь немного карамели.','Собрать айс-латте',1],
 ['Время для','матчи.',83,'Взбиваем чай до лёгкой пены,<br>добавляем молоко и лёд.','Выбрать матчу',2]
];
let slide=0;
function poster(n){
 slide=(n+slides.length)%slides.length;
 const [lead,end,photo,copy,cta,id]=slides[slide];
 const img=$('#poster').cloneNode();
 img.src=photo+'.jpg'; img.dataset.slide=slide; img.alt='';
 $('#poster').replaceWith(img);
 $('#count').textContent='0'+(slide+1);
 $('.carousel i').style.setProperty('--progress',100*(slide+1)/slides.length+'%');
 $('#heroCopy').innerHTML=`<h1>${lead}<br><span>${end}<svg viewBox="0 0 300 25" preserveAspectRatio="none"><path d="M4 19Q125 0 295 9Q178 5 76 21"/></svg></span></h1><p>${copy}</p>${id===null?'<a class="gold" href="#menu">'+cta+icon('arrow')+'</a>':'<button class="gold" data-do="build" data-i="'+id+'">'+cta+icon('arrow')+'</button>'}`;
}
const categories=['Все','Кофе','Холодные','Матча','Выпечка'];
$('#filters').innerHTML=categories.map((name,i)=>`<button data-do="filter" data-i="${i}">${name}</button>`).join('');
function products(active){
 $('#filters').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===active));
 $('#products').innerHTML=menu.map(([name,pic,price,desc,cat],i)=>active&&!cat.includes(categories[active])?'':`<article class="food">
 <button data-do="build" data-i="${i}" class="photo" aria-label="Выбрать — ${name}"><img src="${pic}.jpg" alt=""><span>${icon('plus')}</span></button>
 <div class="row"><h3><button data-do="build" data-i="${i}">${name}</button></h3><b>${money(price)}</b></div><p>${desc}</p></article>`).join('');
}
const key='tempo.demo.1', drawer=$('#drawer');
let state={cart:[],branch:0,points:0,history:[]}, durable=true;
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{durable=false}
function branches(){
 return shops.map(([title,address],i)=>`<button data-do="choose" class="branch" data-i="${i}"><span>${title}<small>${address}</small></span><b>${i===state.branch?'Выбрано ✓':'Выбрать'}</b></button>`).join('');
}
function sync(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{durable=false}
 $('#qty').textContent=state.cart.reduce((n,item)=>n+item.n,0);
 $('#where').textContent=shops[state.branch][0];
 $('#shops').innerHTML=branches();
}
function panel(title,body,stay=false){
 const y=drawer.scrollTop;
 $('#inner').innerHTML='<h2 id="title" tabindex="-1">'+title+'</h2>'+body+(durable?'':'<p>Сохранение недоступно. Данные останутся до перезагрузки.</p>');
 if(!drawer.open)drawer.showModal();
 if(!stay)$('#title').focus({preventScroll:true});
 drawer.scrollTop=stay?y:0;
}
function stepper(n,i=-1){
 return `<div class="stepper"><button data-do="minus" aria-label="Уменьшить" data-i="${i}" ${n===1?'disabled':''}>−</button>${n}<button data-do="plus" aria-label="Увеличить" data-i="${i}" ${n>=30?'disabled':''}>+</button></div>`
}
let config, groups;
function build(id){
 const [name,pic,price,desc,,ml]=menu[id];
 groups=[];
 if(ml)groups.push(['Объём',[ml+' мл',0],[ml+100+' мл',60]]);
 if(ml&&name!=='Американо')groups.push(['Молоко',['Обычное',0],['Овсяное',50],['Кокосовое',50]]);
 if(ml)groups.push(['Сироп',['Без сиропа',0],['Карамель',30],['Ваниль',30]]);
 config={id,n:1,choices:groups.map(()=>0)};
 panel(name,`<div class="drink"><img src="${pic}.jpg" alt=""><p>${desc}</p></div>`+groups.map(([title,...opts],j)=>`<div class="group"><strong>${title}</strong><div class="options">${opts.map(([label,extra],i)=>`<button data-do="option" data-j="${j}" data-i="${i}">${label}${extra?' +'+money(extra):''}</button>`).join('')}</div></div>`).join('')+'<div class="bottom row" id="add"></div>');
 update();
}
function update(){
 const selection=groups.map((g,j)=>g[config.choices[j]+1]);
 config.price=selection.reduce((p,o)=>p+o[1],menu[config.id][2]);
 config.desc=selection.map(o=>o[0]).join(' · ');
 drawer.querySelectorAll('.options button').forEach(b=>b.setAttribute('aria-pressed',config.choices[b.dataset.j]===+b.dataset.i));
 $('#add').innerHTML=stepper(config.n)+`<button data-do="add" class="gold">В корзину · ${money(config.price*config.n)}</button>`;
}
function pickup(){
 const now=Date.now(), moscow=new Date(now+3*3600000);
 const midnight=Date.UTC(moscow.getUTCFullYear(),moscow.getUTCMonth(),moscow.getUTCDate())-3*3600000;
 const times=[];
 for(let day=0;day<2;day++){
  for(let minute=480;minute<=1245;minute+=15){
   const time=midnight+(day*1440+minute)*60000;
   if(time>=now+15*60000)times.push([time,(day?'Завтра':'Сегодня')+', '+String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0')]);
  }
 }
 return times;
}
let spend=false, slot=0;
function bill(){
 const total=state.cart.reduce((s,item)=>s+item.n*item.price,0);
 const limit=Math.min(state.points,Math.floor(total/2)), used=spend?limit:0;
 return {total,limit,used,due:total-used,bonus:Math.floor((total-used)/20)};
}
function basket(stay=false){
 if(!state.cart.length){panel('Корзина','<p>Здесь пока пусто. Выбери что-нибудь из меню.</p><a href="#menu" class="gold">К напиткам '+icon('arrow')+'</a>');return}
 const {total,limit,used,due,bonus}=bill();
 const times=pickup();
 const expired=slot&&!times.some(t=>t[0]===slot);
 if(!slot||expired)slot=times[0][0];
 panel('Корзина',state.cart.map(({id,desc,price,n},i)=>`<div class="item"><img src="${menu[id][1]}.jpg" alt=""><div><h3>${menu[id][0]}</h3><small>${desc}</small><div class="row">${stepper(n,i)}<b>${money(n*price)}</b></div></div><button data-do="remove" class="remove" data-i="${i}" aria-label="Удалить">${icon('close')}</button></div>`).join('')+
 `<a href="#menu" class="textLink">Добавить ещё</a>
 <label>Кофейня<select id="branch">${shops.map(([name,address],i)=>`<option value="${i}" ${state.branch===i?'selected':''}>${name} · ${address}</option>`).join('')}</select></label>
 <label>Забрать в Москве<select id="time">${times.map(([v,t])=>`<option value="${v}" ${v===slot?'selected':''}>${t}</option>`).join('')}</select></label>
 ${limit?`<label><input type="checkbox" id="use" ${spend?'checked':''}> Списать баллы (−${money(limit)})</label>`:''}
 <div class="total row">Итого <b>${money(due)}</b></div>
 <p class="hint">За этот заказ начислим ${bonus} ${pointsLabel(bonus)}.<br>Демо без оплаты и отправки в кофейню.</p>
 ${expired?'<p id="error" role="alert">Время изменилось. Проверь новый интервал.</p>':''}
 <div class="bottom"><button class="gold" data-do="confirm">Оформить демозаказ ${icon('arrow')}</button></div>`,stay);
}
function confirmOrder(){
 const when=pickup().find(t=>t[0]===slot);
 if(!when||!state.cart.length)return basket();
 const {due,bonus,used}=bill();
 const order={number:(state.history[0]?.number||100)+1,branch:state.branch,date:new Date(slot).toLocaleString('ru',{timeZone:'Europe/Moscow',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}),due,bonus,used,items:state.cart.map(c=>menu[c.id][0]+' × '+c.n).join(', ')};
 state.history=[order,...state.history.slice(0,19)];
 state.points+=bonus-used; state.cart=[];spend=false;slot=0;sync();
 panel('Заказ №'+order.number,`<div class="points">Самовывоз · ${order.date}<p><b>${shops[order.branch][1]}</b></p>${order.items}</div><p>Итого ${money(due)} · +${bonus} ${pointsLabel(bonus)}</p><p class="hint">Демонстрация завершена. Заказ останется в этом браузере. Оплата и приготовление не требуются.</p><button class="dark" data-do="points">Мои бонусы ${icon('arrow')}</button>`);
}
function points(){
 panel('Мои бонусы',`<div class="points"><strong>${state.points}</strong>${pointsLabel(state.points)} на счёте</div><p>Копи 5% от суммы заказа и оплачивай баллами до половины следующего. Один балл равен рублю.</p><a href="#menu" class="dark">Открыть меню ${icon('arrow')}</a><p><b>Последние заказы</b></p>`+(state.history.map(o=>`<div class="group"><div class="row"><b>№${o.number} · ${money(o.due)}</b><span>${o.used?'−'+o.used+' / ':''}+${o.bonus} ${pointsLabel(o.bonus)}</span></div><p>${o.items}</p><small>${shops[o.branch][0]} · ${o.date}</small></div>`).join('')||'<p>Пока заказов нет.</p>'));
}
document.addEventListener('click',e=>{
 if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left||e.target.closest('dialog a'))drawer.close();
 const b=e.target.closest('[data-do]'); if(!b)return;
 const {do:action,i:raw,j}=b.dataset,i=Number(raw);
 switch(action){
 case 'close':drawer.close();break;
 case 'more':panel('ТЕМП','<a href="#menu" class="branch">Меню</a><button class="branch" data-do="points">Мои бонусы</button><a href="#places" class="branch">Кофейни</a><button class="branch" data-do="place">Сменить кофейню · '+shops[state.branch][0]+'</button>');break;
 case 'next':case 'prev':poster(slide+(action==='next'?1:-1));break;
 case 'filter':products(i);break;
 case 'place':panel('Кофейни','<p>Москва · ежедневно с 08:00 до 21:00</p>'+branches());break;
 case 'choose':state.branch=i;sync();drawer.close();break;
 case 'points':points();break;
 case 'build':build(i);break;
 case 'option':config.choices[j]=i;update();break;
 case 'plus':case 'minus':{
  const line=i===-1?config:state.cart[i];
  line.n=Math.max(1,Math.min(30,line.n+(action==='plus'?1:-1)));
  if(i===-1)update();else{sync();basket(true)}
  break;
 }
 case 'add':state.cart.push({...config});sync();basket();break;
 case 'cart':basket();break;
 case 'remove':state.cart.splice(i,1);sync();basket(true);break;
 case 'confirm':confirmOrder();break;
 }
});
drawer.addEventListener('change',e=>{
 if(e.target.id==='time')slot=Number(e.target.value);
 if(e.target.id==='branch'){state.branch=Number(e.target.value);sync()}
 if(e.target.id==='use'){spend=e.target.checked;basket(true);$('#use').focus({preventScroll:true})}
});
poster(0);products(0);sync();
