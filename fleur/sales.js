'use strict';
actions.orders=()=>{try{sessionStorage.setItem('fleur.start','orders')}catch{}actions.manage()};
const sales=(()=>{
 const key='fleur.sales.v1',esc=escapeHTML;
 const statuses=['Новый','В сборке','У курьера','Доставлен','Отменён'];
 function dayKey(offset=0){
   const d=new Date();d.setDate(d.getDate()-offset);
   return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 }
 const short=d=>d.slice(5).split('-').reverse().join('.');
 function initial(){
   const orders=[];
   for(const [i,n] of [2,3,1,4,2,3,1].entries()){
     for(let j=0;j<n;j++){
       const p=studio.defaults.bouquets[(i+j*2)%11], name=['Алина','Лера','Олег','Мария','Анна','Софья'][(i+j)%6];
       orders.unshift({number:1001+orders.length,name,city:['Москва','Казань','Санкт-Петербург'][name.length%3],items:p.name+' × 1',total:p.cost+(p.cost<5000?390:0),delivery:p.cost<5000?390:0,date:dayKey(6-i),slot:'12:00 – 15:00',status:3,day:dayKey(6-i),sample:true});
     }
   }
   return {orders,codes:[{code:'FLEUR10',percent:10,active:true}],last:1016};
 }
 const load=()=>read('sales.v1',null)||initial();
 function write(data){
   try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}
 }
 function discount(code,subtotal){
   const percent=load().codes.find(c=>c.active&&c.code===code)?.percent||0;
   return {percent,off:Math.round(subtotal*percent/100)};
 }
 function place(order){
   const data=load(),number=++data.last;
   data.orders.unshift({...order,number,day:dayKey(),status:0});
   return write(data)?number:null;
 }
 function sections(root,go){
   let status='',query='',period=7,person='';
   const head=(name,extra='')=>`<div class="adminTitle"><h1>${name}</h1>${extra}</div>`;
   function feedback(data,notice){
     if(!write(data)){$('issue').textContent='Не хватает места для сохранения.';return false}
     toast(notice);return true;
   }
   function rows(orders){
     return orders.map(o=>`<details class="orderLine">
       <summary><span>№ ${o.number}<small>${short(o.day)}${o.sample?' · пример':''}</small></span>
       <span>${esc(o.name)}<small>${esc(o.city)}</small></span><strong>${price(o.total)}</strong>
       <span class="status s${o.status}">${statuses[o.status]}</span></summary>
       <div class="more"><div><b>${esc(o.items)}</b><p>Доставка ${short(o.date)} · ${esc(o.slot)} · ${price(o.delivery)}</p>
       ${o.off?'<p>'+esc(o.code)+' · −'+price(o.off)+'</p>':''}</div>
       <label>Статус<select data-order="${o.number}">${statuses.map((s,i)=>`<option value="${i}" ${i===o.status?'selected':''}>${s}</option>`).join('')}</select></label></div>
       </details>`).join('')||'<p class="noItems">Заказов пока нет</p>';
   }
   function table(){
     const shown=load().orders.filter(o=>(status===''||o.status===+status)&&(!person||o.name+' · '+o.city===person)&&normalize(o.name+' '+o.city+' '+o.number+' '+o.items).includes(normalize(query)));
     $('ordersList').innerHTML=rows(shown);
   }
   function orders(){
     root.innerHTML=head('Заказы')+`<div class="salesTools"><input type="search" id="findOrder" placeholder="Имя, город, букет или номер" aria-label="Поиск заказов" value="${esc(query)}">
     <select id="statusFilter" aria-label="Статус заказа"><option value="">Все статусы</option>${statuses.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></div>
     ${person?'<button class="chip" id="clearPerson">'+esc(person)+' ×</button>':''}<div id="ordersList" class="ledger"></div>
     <p class="hint">В деможурнале остаются имя, город и детали покупки. Улица, дом и текст открытки не сохраняются.</p>
     <button class="link" id="clearOrders">Очистить журнал заказов</button>`;
     $('findOrder').oninput=e=>{query=e.target.value;table()};
     $('statusFilter').value=status;$('statusFilter').onchange=e=>{status=e.target.value;table()};
     if(person)$('clearPerson').onclick=()=>{person='';orders()};
     $('clearOrders').onclick=()=>{
       if(!confirm('Удалить из этого браузера все примеры и демозаказы вместе со статистикой и списком получателей?'))return;
       const data=load();data.orders=[];
       if(feedback(data,'Журнал очищен')){person=query=status='';orders()}
     };
     table();
   }
   function overview(){
     const data=load();
     const days=Array.from({length:period},(_,i)=>dayKey(period-1-i));
     const all=data.orders.filter(o=>days.includes(o.day));
     const done=all.filter(o=>o.status===3);
     const revenue=done.reduce((acc,o)=>acc+o.total,0);
     const points=days.map(day=>done.reduce((s,o)=>s+(o.day===day?o.total:0),0));
     const max=Math.max(1,...points);
     root.innerHTML=head('Обзор магазина',`<select id="timeRange" aria-label="Период"><option value="7">За 7 дней</option><option value="30">За 30 дней</option></select>`)+`
       <div class="metrics">${[['Выручка',price(revenue)],['Заказов',all.length],['Средний чек',price(done.length?Math.round(revenue/done.length):0)]].map(([label,n])=>`<div>${label}<strong>${n}</strong></div>`).join('')}</div>
       <div class="paper report"><h3>Продажи по дням</h3>
       <div class="bars">${days.map((day,i)=>`<button data-day="${i}" aria-label="${short(day)}, ${price(points[i])}" title="${short(day)} · ${price(points[i])}"><i style="height:${Math.max(1,points[i]/max*100)}%"></i><small>${period===7||i%6===0?short(day):''}</small></button>`).join('')}</div>
       <div id="daily" role="status">Сегодня · ${price(points.at(-1))}</div>
       <p class="hint">Выручка и средний чек — по доставленным заказам, по дате оформления. ${all.some(o=>o.sample)?'Включены демонстрационные примеры.':''}</p></div>
       <div class="row recent"><h3>Последние заказы</h3><button class="link" id="allOrders">Все заказы →</button></div>
       <div class="ledger">${rows(data.orders.slice(0,4))}</div>`;
     $('timeRange').value=period;$('timeRange').onchange=e=>{period=Number(e.target.value);overview()};
     $('allOrders').onclick=()=>{person=query=status='';go('orders')};
     root.querySelectorAll('[data-day]').forEach(b=>b.onfocus=b.onclick=b.onmouseenter=()=>{
       const i=+b.dataset.day;$('daily').textContent=short(days[i])+' · '+price(points[i]);
     });
   }
   root.addEventListener('change',e=>{
     if(!e.target.matches('select[data-order]'))return;
     const data=load(),o=data.orders.find(o=>o.number===+e.target.dataset.order);
     if(o){o.status=+e.target.value;feedback(data,'Статус обновлён')}
     if($('ordersList'))table();else overview();
   });
   function clients(){
     const groups=new Map();
     for(const o of load().orders){
       const label=o.name+' · '+o.city;
       if(!groups.has(label))groups.set(label,{count:0,sum:0});
       const g=groups.get(label);g.count++;if(o.status===3)g.sum+=o.total;
     }
     root.innerHTML=head('Клиенты')+'<p class="hint">Получатели сгруппированы по имени и городу. Сумма включает только доставленные заказы.</p><div class="ledger">'+
       ([...groups].map(([label,g],i)=>`<button class="buyer" data-person="${i}"><b>${esc(label)}</b><span>Заказов · ${g.count}</span><strong>${price(g.sum)} ↗</strong></button>`).join('')||'<p class="noItems">Получателей пока нет</p>')+'</div>';
     root.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>{person=[...groups.keys()][+b.dataset.person];query=status='';go('orders')});
   }
   function promos(){
     root.innerHTML=head('Промокоды')+`<form id="newCode" class="paper narrow"><h3>Скидка на букеты</h3>
       <div class="duo"><label>Код<input required name="code" placeholder="FLEUR10" maxlength="24" pattern="[a-zA-Zа-яА-ЯёЁ0-9_]{2,24}"></label>
       <label>Скидка, %<input type="number" required name="rate" min="1" max="100" value="10"></label></div>
       <p class="hint">Можно применить один код. Порог бесплатной доставки считается до скидки.</p>
       <button class="primary">Добавить код</button></form>
       <div class="ledger">${load().codes.map(c=>`<div class="buyer"><b>${esc(c.code)}</b><span>−${c.percent}%</span><button data-code="${esc(c.code)}" class="chip">${c.active?'Выключить':'Включить'}</button></div>`).join('')}</div>`;
     $('newCode').onsubmit=e=>{
       e.preventDefault();const f=new FormData(e.target),code=f.get('code').toUpperCase(),data=load();
       if(data.codes.some(c=>c.code===code)){toast('Такой код уже есть');return}
       data.codes.unshift({code,percent:+f.get('rate'),active:true});
       if(feedback(data,'Код добавлен'))promos();
     };
     root.querySelectorAll('[data-code]').forEach(b=>b.onclick=()=>{
       const data=load(),c=data.codes.find(c=>c.code===b.dataset.code);
       if(c){c.active=!c.active;if(feedback(data,'Промокод обновлён'))promos()}
     });
   }
   return {sales:overview,orders,clients,promos};
 }
 return {discount,place,sections};
})();
