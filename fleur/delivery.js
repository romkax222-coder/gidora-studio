'use strict';
const cities={
  'Москва':[55.7558,37.6173],'Санкт-Петербург':[59.9343,30.3351],'Казань':[55.7961,49.1064],
  'Новосибирск':[55.03,82.92],'Екатеринбург':[56.839,60.605],'Краснодар':[45.035,38.975],
  'Красноярск':[56.01,92.87],'Владивосток':[43.115,131.885]
};
let address={city:'Москва',street:'',house:'',coords:null};
const deliveryCost=()=>sum()>=settings.threshold?0:settings.fee;
actions.delivery=()=>panel('Доставка',`
<h3>По всей России</h3>
<p>Выберите город получателя и укажите дом на карте или введите адрес вручную.</p>
<h3>Стоимость</h3>
<p>${deliveryText()}</p>
<h3>Когда привезём</h3>
<p>С завтрашнего дня, с 9 до 21 часа по местному времени. Выберите удобный интервал при оформлении.</p>
<p class="hint">Это демонстрация магазина. Реальной доставки и списания денег нет.</p>
<button class="primary" data-action="location">Выбрать адрес ${icon('pin')}</button>`);
actions.order=()=>openLocation(true);
actions.location=()=>openLocation(false);
function openLocation(ordering){
  panel(ordering?'Адрес получателя':'Город доставки',`
    <form id="addressForm">
      <label>Город или посёлок<input id="cityName" autocomplete="off" maxlength="80" required pattern=".*[A-Za-zА-Яа-яЁё].*" placeholder="Например, Казань"></label>
      <div class="chips">${Object.keys(cities).slice(0,4).map(c=>`<button type="button" class="chip" data-city="${c}">${c}</button>`).join('')}</div>
      <div class="split">
        <label>Улица<input id="street" maxlength="100" autocomplete="off" placeholder="Улица" ${ordering?'required':''}></label>
        <label style="max-width:26%">Дом<input id="house" maxlength="24" autocomplete="off" placeholder="12А" ${ordering?'required':''}></label>
        <button id="locate" type="button" aria-label="Найти на карте">${icon('search')}</button>
      </div>
      <div id="matches"></div>
      <div id="map" aria-label="Карта доставки"></div>
      <div role="status" id="mapInfo">Нажмите на дом на карте или найдите адрес через лупу.</div>
      <p class="hint">Для поиска город, улица и дом передаются сервису Photon. Для демо используйте вымышленный адрес. Можно заполнить поля и продолжить без поиска.</p>
      <button class="primary" type="submit">${ordering?'Далее':'Сохранить'} ${icon('arrow')}</button>
    </form>${ordering?'<button class="link" data-action="cart">Вернуться в корзину</button>':''}`);
  const city=$('cityName'),street=$('street'),house=$('house'),info=$('mapInfo'),matches=$('matches');
  let map,marker,coords=address.coords,controller;
  city.value=address.city;street.value=address.street;house.value=address.house;
  function pin(point){
    if(!map)return;
    if(marker)marker.remove();
    marker=L.marker(point,{icon:L.divIcon({className:'drop',html:'<div class="marker"></div>',iconSize:[24,24],iconAnchor:[12,27]}),interactive:false}).addTo(map);
  }
  function cancel(){
    controller?.abort();
    matches.replaceChildren();
    coords=null;marker?.remove();info.textContent='';
  }
  function setCity(name){
    cancel();city.value=name;street.value=house.value='';
    map?.setView(cities[name],12,{animate:false});
    info.textContent='Укажите улицу и дом или выберите точку на карте.';
  }
  if(window.L){
    map=L.map('map',{scrollWheelZoom:true,zoomAnimation:false,fadeAnimation:false}).setView(coords||cities[city.value]||[60,90],coords?17:cities[city.value]?12:3);
    const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);
    tiles.once('tileerror',()=>{if(map&&!map.getContainer().querySelector('.leaflet-tile-loaded'))info.textContent='Не удалось загрузить карту. Адрес можно указать вручную.'});
    if(coords)pin(coords);
    map.on('click',e=>lookup([e.latlng.lat,e.latlng.lng]));
  }else{
    $('map').hidden=true;info.textContent='Карта недоступна. Введите адрес вручную.';
  }
  cleanup=()=>{controller?.abort();map?.remove();map=null};
  document.querySelectorAll('[data-city]').forEach(b=>b.onclick=()=>setCity(b.dataset.city));
  city.oninput=()=>{cancel();street.value=house.value=''};
  street.oninput=house.oninput=cancel;
  function pick(row){
    cancel();
    city.value=row.city;street.value=row.street;house.value=row.house;
    coords=row.coords;
    map?.setView(coords,row.house?18:row.street?16:12,{animate:false});
    pin(coords);
    info.textContent=row.house?'Проверьте адрес и номер дома.':row.street?'Уточните номер дома.':'Выберите дом или уточните улицу.';
  }
  async function lookup(point){
    cancel();
    if(!point&&!city.value.trim()){city.focus();info.textContent='Введите населённый пункт.';return}
    if(point){pin(point);street.value=house.value=''}
    const query=point?{lat:point[0],lon:point[1],limit:5}:{q:[city.value,street.value,house.value].map(s=>s.trim()).filter(Boolean).join(', '),limit:12};
    const url='https://photon.komoot.io/'+(point?'reverse':'api')+'/?'+new URLSearchParams({...query,lang:'default'});
    info.textContent='Ищем адрес…';
    controller=new AbortController();
    const signal=controller.signal;
    try{
      const response=await fetch(url,{signal});
      if(!response.ok)throw Error();
      const result=await response.json();
      if(signal.aborted)return;
      const found=[];
      for(const feature of result.features){
        const p=feature.properties;
        if(p.countrycode!=='RU')continue;
        const locality=p.city||(['city','locality','town','village'].includes(p.type)?p.name:'')||p.district;
        if(!locality)continue;
        const road=p.street||(p.type==='street'?p.name:'');
        const num=p.housenumber||'';
        const label=[locality,road,num,p.state!==locality?p.state:''].filter(Boolean).join(', ');
        if(!found.some(row=>row.label===label))found.push({city:locality,street:road,house:num,label,coords:feature.geometry.coordinates.slice().reverse()});
      }
      if(!found.length){
        info.textContent='Адрес в России не найден. Уточните запрос или заполните поля вручную.';return
      }
      if(point){
        pick(found.find(row=>row.house&&row.street)||found[0]);
        return;
      }
      const num=normalize(house.value);
      if(num)found.sort((a,b)=>Number(normalize(b.house)===num)-Number(normalize(a.house)===num));
      info.textContent='Выберите подходящий адрес из списка.';
      map?.setView(found[0].coords,street.value?16:12,{animate:false});
      found.slice(0,5).forEach(row=>{
        const b=document.createElement('button');b.type='button';b.textContent=row.label;b.onclick=()=>pick(row);matches.append(b);
      });
    }catch(e){
      if(!signal.aborted)info.textContent='Поиск временно недоступен. Можно ввести адрес вручную.';
    }
  }
  $('locate').onclick=()=>lookup();
  $('addressForm').onkeydown=e=>{
    if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();lookup()}
  };
  $('addressForm').onsubmit=e=>{
    e.preventDefault();
    if(!city.value.trim()||(ordering&&(!street.value.trim()||!house.value.trim()))){
      info.textContent='Заполните адрес получателя.';return
    }
    address={city:city.value.trim(),street:street.value.trim(),house:house.value.trim(),coords};
    $('currentCity').textContent=address.city;
    if(ordering)checkout();
    else{actions.close();toast('Город доставки сохранён')}
  };
}
function tomorrow(){
  const d=new Date();d.setDate(d.getDate()+1);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
let draft={};
function checkout(){
  const day=tomorrow();
  const summary=escapeHTML([address.city,address.street,address.house].join(', '));
  panel('Оформление',`
  <p>${summary}</p><button class="link" data-action="order">Изменить адрес</button>
  <form id="checkout">
    <div class="duo"><label>Квартира / офис<input name="flat" maxlength="15" placeholder="Если есть"></label>
    <label>Подъезд<input name="entry" maxlength="10"></label></div>
    <label>Имя получателя<input name="recipient" maxlength="60" autocomplete="off" required pattern=".*[^ ].*" placeholder="Например, Анна"></label>
    <label>Дата доставки<input name="date" type="date" min="${day}" value="${day}" required></label>
    <label>Время в городе получателя<select name="slot"><option>09:00 – 12:00</option><option>12:00 – 15:00</option><option>15:00 – 18:00</option><option>18:00 – 21:00</option></select></label>
    <label>Открытка в подарок<textarea name="message" maxlength="280" rows="3" placeholder="Ваши слова или оставьте поле пустым"></textarea></label>
    <label>Промокод<input name="coupon" maxlength="24" placeholder="Если есть" autocomplete="off"></label>
    <div id="promoHint" class="hint" role="status"></div>
    <div class="row"><span>Букеты</span><span>${price(sum())}</span></div>
    <div class="row"><span>Доставка</span><span>${deliveryCost()?price(deliveryCost()):'Бесплатно'}</span></div>
    <div id="promoRow" class="row" hidden><span>Скидка на букеты</span><span></span></div><div class="row total"><b>Итого</b><b id="finalCost">${price(sum()+deliveryCost())}</b></div>
    <p class="hint">Укажите вымышленные данные. Имя, город и состав демозаказа останутся в этом браузере. Оплаты нет.</p>
    <button type="submit" class="primary">Оформить демозаказ ${icon('arrow')}</button>
  </form>`);
  const form=$('checkout');
  form.elements.message.value=chosenNote;
  for(const [key,value] of Object.entries(draft))form.elements[key].value=value;
  function quote(){
    const code=form.elements.coupon.value.trim().toUpperCase();
    const {off,percent}=sales.discount(code,sum());
    $('promoHint').textContent=code?(percent?'Скидка '+percent+'% на букеты.':'Промокод не действует. Проверьте его или очистите поле.'):'';
    $('promoRow').hidden=!off;
    $('promoRow').lastElementChild.textContent='−'+price(off);
    const total=sum()+deliveryCost()-off;
    $('finalCost').textContent=price(total);
    return {total,off,code,valid:!code||percent>0};
  }
  quote();
  form.oninput=()=>{draft=Object.fromEntries(new FormData(form));quote()};
  form.onsubmit=e=>{
    e.preventDefault();
    const data=Object.fromEntries(new FormData(form));
    const {total,off,code,valid}=quote();
    if(!valid){form.elements.coupon.focus();return}
    const itemsText=[...cart].map(([id,n])=>item(id).name+' × '+n).join(', ');
    const number=sales.place({name:data.recipient.trim(),city:address.city,items:itemsText,slot:data.slot,date:data.date,total,off,code,delivery:deliveryCost()});
    if(!number){$('promoHint').textContent='Не удалось сохранить заказ. Проверьте свободное место в браузере.';$('promoHint').scrollIntoView();return}
    cart.clear();draft={};chosenNote='';
    address={city:address.city,street:'',house:'',coords:null};
    panel('Демозаказ №'+number,`<h3>${price(total)}</h3><p>${escapeHTML(itemsText)}</p>
      <p>${escapeHTML(data.recipient)} · ${summary}${data.flat?', кв. '+escapeHTML(data.flat):''}${data.entry?', подъезд '+escapeHTML(data.entry):''}</p>
      <p>${data.date.split('-').reverse().join('.')} · ${data.slot}</p>
      ${data.message?'<p>«'+escapeHTML(data.message)+'»</p>':''}
      <p class="hint">Это демонстрация. Заказ не отправлен, деньги не списаны.</p>
      <button class="primary" data-action="close">Готово</button><button class="link" data-action="orders">Открыть заказы в админке</button>`);
  };
}
