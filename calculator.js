(() => {
 const data = {
  marketplace:[['Упрощённый стиль',350],['Детализированный стиль',600]],
  web:[['Сайт-визитка',4000],['Лендинг',6000],['Сайт-портфолио',5000],['Корпоративный сайт',10000]],
  bot:[['Простой бот-визитка',1500],['Бот для заявок',2500],['Бот с несколькими сценариями',4000],['Настройка существующего бота',1000]],
  design:[['Логотип',800],['Аватарка',300],['Баннер',500],['Оформление Telegram-канала',1000],['Презентация',800]]
 };
 const names={marketplace:'GIDORA MARKETPLACE',web:'GIDORA WEB',bot:'GIDORA BOT',design:'GIDORA DESIGN'};
 const $=id=>document.getElementById(id);
 const type=$('calc-type'), qty=$('calc-quantity'), seo=$('calc-seo');
 const format=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
 let service='marketplace';
 const counter=$('calc-total');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let displayed=1050, target=1050, frame=0, prefix='', pulse=null;
 function animatePrice(value,from){
  const nextPrefix=from?'от ':'';
  if(value===target && prefix===nextPrefix)return;
  cancelAnimationFrame(frame);
  target=value;prefix=nextPrefix;
  $('calc-price-status').textContent=prefix+format(value);
  if(pulse)pulse.cancel();
  if(reduced.matches){displayed=value;counter.textContent=prefix+format(value);return;}
  const start=displayed, began=performance.now();
  if(counter.animate) pulse=counter.animate([
   {transform:'translateY(0) scale(1)',textShadow:'0 0 0 transparent'},
   {transform:'translateY(-2px) scale(1.035)',textShadow:'0 0 20px #b596ff88',offset:.35},
   {transform:'translateY(0) scale(1)',textShadow:'0 0 0 transparent'}
  ],{duration:480,easing:'ease-out'});
  function tick(now){
   const t=Math.min(1,(now-began)/480);
   const eased=1-Math.pow(1-t,3);
   displayed=Math.round(start+(value-start)*eased);
   counter.textContent=prefix+format(displayed);
   if(t<1)frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 reduced.addEventListener('change',()=>{
  if(reduced.matches){cancelAnimationFrame(frame);if(pulse)pulse.cancel();displayed=target;counter.textContent=prefix+format(target);}
 });
 function quantity(){return Math.max(1,Math.min(10,Math.round(Number(qty.value)||1)));}
 function update(){
  const item=data[service][Number(type.value)||0];
  const count=service==='marketplace'?quantity():1;
  const extra=service==='marketplace'&&seo.checked?500:0;
  const total=item[1]*count+extra;
  const from=service!=='marketplace'||extra>0;
  const price=(from?'от ':'')+format(total);
  const detail=item[0]+(service==='marketplace'?' · слайдов: '+count:'')+(extra?' · SEO-описание':'');
  animatePrice(total,from);
  $('calc-breakdown').textContent=names[service]+' · '+detail;
  const message=['Здравствуйте! Хочу обсудить проект в GIDORA.','Направление — '+names[service],'Услуга — '+detail,'Оценка — '+price,
   $('calc-name').value.trim()?'Имя — '+$('calc-name').value.trim():'',$('calc-details').value.trim()?'О проекте — '+$('calc-details').value.trim():''].filter(Boolean).join('\n');
  $('calc-telegram').href='https://t.me/gggidora_manager?text='+encodeURIComponent(message);
 }
 function selectService(key){
  service=key;
  document.querySelectorAll('[data-service]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.service===key)));
  type.replaceChildren(...data[key].map(([label],i)=>new Option(label,String(i))));
  $('quantity-field').hidden=$('seo-field').hidden=key!=='marketplace';
  update();
 }
 document.querySelectorAll('[data-service]').forEach(b=>b.addEventListener('click',()=>selectService(b.dataset.service)));
 $('qty-minus').addEventListener('click',()=>{qty.value=Math.max(1,quantity()-1);update();});
 $('qty-plus').addEventListener('click',()=>{qty.value=Math.min(10,quantity()+1);update();});
 qty.addEventListener('change',()=>{qty.value=quantity();update();});
 $('calc-form').addEventListener('input',update);
 $('calc-form').addEventListener('change',update);
 $('calc-form').addEventListener('submit',e=>e.preventDefault());
 const requested=new URLSearchParams(location.search).get('service');
 selectService(Object.hasOwn(data,requested)?requested:'marketplace');
})();
