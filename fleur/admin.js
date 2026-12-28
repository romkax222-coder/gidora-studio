'use strict';
if(studio.admin) startAdmin();

function startAdmin(){
  document.title='Управление магазином — Fleur';
  const root=$('workspace'), esc=escapeHTML;
  const icons={
    sales:'<path d="M3 3v18h18M7 16l4-6 4 3 6-9M16 4h5v5"/>',
    orders:'<path d="M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3M9 14l2 2 4-4"/>',
    clients:'<circle cx="10" cy="8" r="4"/><path d="M2 21a8 8 0 0 1 16 0M16 4a4 4 0 0 1 0 8M18 14q4 2 4 7"/>',
    promos:'<path d="M3 3h10l9 9-10 10-9-9Z"/><circle cx="8" cy="8" r="1.5"/>',
    catalog:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    store:'<path d="M3 4h18l1 6a3.3 3.3 0 0 1-6.6 0 3.4 3.4 0 0 1-6.8 0 3.3 3.3 0 0 1-6.6 0L3 4ZM4 14v7h16v-7M9 21v-5h6v5"/>',
    van:'<path d="M3 17V5h12v12H9m6-9h4l3 5v4h-1M4 17H2"/><circle cx="6.5" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/>',
    copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H3V3h13v2"/>',
    edit:'<path d="m4 16-1 5 5-1L21 7l-4-4L4 16Zm10-10 4 4"/>',
    star:'<path d="m12 2 3.1 6.5 7 .9-5.1 5 1.3 7.1L12 18l-6.3 3.5L7 14.4l-5.1-5 7-.9Z"/>',
    out:'<path d="M5 19 19 5M6 5h13v13"/>',
    plus:'<path d="M4 12h16M12 4v16"/>',
    disk:'<path d="M4 4h16v12H4zM2 20h20"/>'
  };
  const glyph=key=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`;
  const tabs=[['sales','Обзор'],['orders','Заказы'],['catalog','Букеты'],['clients','Клиенты'],['promos','Промокоды'],['store','Витрина'],['van','Доставка'],['copy','Копии']];
  root.hidden=false;
  root.innerHTML=`<aside>
    <div class="identity"><a class="logo" href="./index.html"><img src="bloom.svg" alt="">Fleur</a><span>Управление магазином</span></div>
    <div class="sideTabs">${tabs.map(([id,label])=>`<button data-tab="${id}">${glyph(id)}${label}</button>`).join('')}</div>
    <div class="local">${glyph('disk')}<div>Деморежим<small>Изменения видны только в этом браузере.</small></div></div>
    </aside>
    <main class="desk"><div class="deskTop"><span>Панель управления</span><a href="./index.html" class="visit">Открыть магазин ${glyph('out')}</a></div>
    <p role="alert" id="issue"></p><div id="section"></div></main>
    <dialog id="editor"><button class="close" id="dismiss" aria-label="Закрыть редактор">${icon('close')}</button>
    <div id="editorBody"></div></dialog>`;
  const editor=$('editor'),target=$('section');
  let tab='catalog',filter='all',query='',selectedBanner=0,dirty=false;
  $('issue').textContent=studio.error;
  const sections={...sales.sections(target,showTab),catalog:catalogTab,store:storeTab,van:deliveryTab,copy:backupTab};
  const title=(text,action='')=>`<div class="adminTitle"><h1>${text}</h1>${action}</div>`;
  function showTab(key){
    if(dirty&&!confirm('Выйти без сохранения правок?'))return;
    dirty=false;tab=key;
    root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
    sections[tab]();window.scrollTo(0,0);
  }
  root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
  function commit(changes,notice){
    try{
      studio.save({...studio.data,...changes});
    }catch(e){
      if(editor.open)$('editorError').textContent=e.message;
      else{$('issue').textContent=e.message;$('issue').scrollIntoView()}
      return false;
    }
    dirty=false;
    $('issue').textContent='';
    toast(notice);
    return true;
  }
  function list(){
    const products=studio.data.bouquets;
    const filters=[
      ['all','Все',()=>true],['featured','Бестселлеры',p=>p.featured],['hidden','Скрытые',p=>!p.visible]
    ];
    $('states').innerHTML=filters.map(([id,label,fn])=>`<button data-filter="${id}" aria-pressed="${id===filter}">${label} <small>${products.filter(fn).length}</small></button>`).join('');
    const matchesFilter=filters.find(([id])=>id===filter)[2];
    const shown=products.filter(p=>matchesFilter(p)&&normalize(p.name+' '+p.composition+' '+p.color).includes(normalize(query)));
    $('results').innerHTML=shown.length?`<div class="product labels"><span>Букет</span><span>Цена</span><span>В каталоге</span><span>Бестселлер</span><span></span></div>`+shown.map(p=>`
    <div class="product" data-row="${p.id}">
      <button class="desc" data-do="edit"><img alt="" src="${p.photo}"><span>${esc(p.name)}<small>${esc(p.composition)}</small></span></button>
      <span class="cost">${price(p.cost)}</span>
      <button data-do="visible" class="vis" role="switch" aria-checked="${p.visible}" aria-label="Видимость — ${esc(p.name)}"><i></i><span>${p.visible?'Виден':'Скрыт'}</span></button>
      <button data-do="featured" class="fav" aria-label="Бестселлер — ${esc(p.name)}" aria-pressed="${p.featured}">${glyph('star')}</button>
      <button data-do="edit" class="pencil" aria-label="Изменить — ${esc(p.name)}">${glyph('edit')}</button>
    </div>`).join(''):'<div class="noItems">Нет букетов для показа</div>';
  }
  function catalogTab(){
    target.innerHTML=title('Каталог букетов',`<button class="primary" id="newProduct">${glyph('plus')}Добавить букет</button>`)+`
      <div class="toolRow"><div id="states"></div><label class="searchBox">${icon('search')}<input id="adminQuery" type="search" placeholder="Найти букет" aria-label="Найти букет"></label></div>
      <div id="results"></div>`;
    $('newProduct').onclick=()=>editProduct();
    $('adminQuery').value=query;
    $('adminQuery').oninput=e=>{query=e.target.value;list()};
    $('states').onclick=e=>{
      const button=e.target.closest('[data-filter]');
      if(button){filter=button.dataset.filter;list();$('states').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
    };
    $('results').onclick=e=>{
      const button=e.target.closest('[data-do]');
      if(!button)return;
      const id=Number(button.closest('[data-row]').dataset.row);
      const product=studio.data.bouquets.find(p=>p.id===id), key=button.dataset.do;
      if(key==='edit'){editProduct(product);return}
      const bouquets=studio.data.bouquets.map(p=>p.id===id?{...p,[key]:!p[key]}:p);
      const message=key==='visible'?(product.visible?'Букет скрыт':'Букет в каталоге'):(product.featured?'Убран из бестселлеров':'Добавлен в бестселлеры');
      if(commit({bouquets},message)){
        list();
        target.querySelector(`[data-row="${id}"] [data-do="${key}"]`)?.focus({preventScroll:true});
      }
    };
    list();
  }
  function dismiss(){
    if(dirty&&!confirm('Закрыть без сохранения правок?'))return;
    dirty=false;editor.close();
  }
  editor.oncancel=e=>{e.preventDefault();dismiss()};
  $('dismiss').onclick=dismiss;
  async function readPhoto(file){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024)throw Error();
    const url=URL.createObjectURL(file);
    try{
      const image=new Image();image.src=url;await image.decode();
      const canvas=document.createElement('canvas');
      const scale=Math.min(1,1200/Math.max(image.width,image.height));
      canvas.width=Math.max(1,Math.round(image.width*scale));
      canvas.height=Math.max(1,Math.round(image.height*scale));
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/jpeg',.83);
    }finally{URL.revokeObjectURL(url)}
  }
  function editProduct(current){
    const p=current||{name:'',cost:'',color:'',composition:'',moments:[],visible:true,featured:false,photo:''};
    let photo=p.photo;
    $('editorBody').innerHTML=`<h2 id="editTitle">${current?'Изменить букет':'Новый букет'}</h2>
    <form id="bouquetForm">
    <div class="upload"><img id="pic" src="${photo||'bloom.svg'}" alt="Предпросмотр">
      <div><button id="choosePhoto" type="button" class="chip">${photo?'Заменить фото':'Загрузить фото'}</button>
      <input id="upload" type="file" hidden accept="image/jpeg,image/png,image/webp"><small>JPG, PNG или WebP до 15 МБ</small></div></div>
    <label>Название<input required name="name" maxlength="60" placeholder="Например, Сиреневый сад" value="${esc(p.name)}"></label>
    <div class="duo">
      <label>Цена, ₽<input required type="number" name="cost" min="1" max="9999999" value="${p.cost}" placeholder="3500"></label>
      <label>Оттенок<input name="color" list="colors" maxlength="30" required value="${esc(p.color)}" placeholder="Сиреневый"></label>
    </div>
    <datalist id="colors">${[...new Set(studio.data.bouquets.map(p=>p.color))].map(c=>`<option value="${esc(c)}"></option>`).join('')}</datalist>
    <label>Состав и описание<textarea name="composition" rows="3" maxlength="300" required placeholder="Какие цветы входят в букет?">${esc(p.composition)}</textarea></label>
    <fieldset><legend>Повод</legend>${occasions.map((o,i)=>`<label><input type="checkbox" name="moments" value="${i}" ${p.moments.includes(i)?'checked':''}>${o}</label>`).join('')}</fieldset>
    <div class="checks"><label><input type="checkbox" name="visible" ${p.visible?'checked':''}>Показывать в магазине</label>
    <label><input type="checkbox" name="featured" ${p.featured?'checked':''}>В бестселлеры</label></div>
    <p role="alert" id="editorError"></p>
    <div class="editorBottom"><button type="submit" class="primary">Сохранить</button><button type="button" id="discard">Отмена</button>${current?'<button type="button" id="delete" class="danger">Удалить</button>':''}</div>
    </form>`;
    const form=$('bouquetForm'),error=$('editorError'),file=$('upload');
    const submit=form.querySelector('[type=submit]');
    const problem=message=>{error.textContent=message;error.scrollIntoView({block:'nearest'})};
    form.oninput=()=>{dirty=true;error.textContent=''};
    $('discard').onclick=dismiss;
    $('choosePhoto').onclick=()=>file.click();
    file.onchange=async()=>{
      if(!file.files.length)return;
      submit.disabled=true;
      const choose=$('choosePhoto'), preview=$('pic');
      choose.disabled=true;
      try{
        photo=await readPhoto(file.files[0]);
        preview.src=photo;choose.textContent='Заменить фото';error.textContent='';
      }catch{problem('Не удалось открыть фото. Выберите JPG, PNG или WebP до 15 МБ.')}
      finally{submit.disabled=false;choose.disabled=false;file.value=''}
    };
    if(current)$('delete').onclick=()=>{
      if(!confirm('Удалить букет «'+p.name+'» из каталога и убрать его с витрины?'))return;
      const bouquets=studio.data.bouquets.filter(b=>b.id!==p.id);
      const banners=studio.data.banners.map(b=>b[0]===p.id?[null,...b.slice(1)]:b);
      if(commit({bouquets,banners},'Букет удалён')){editor.close();list()}
    };
    form.onsubmit=e=>{
      e.preventDefault();
      if(submit.disabled)return;
      if(!photo){problem('Загрузите фотографию букета.');return}
      const fields=new FormData(form);
      const product={id:current?.id||Date.now(),photo,cost:Number(fields.get('cost')),
        name:fields.get('name').trim(),composition:fields.get('composition').trim(),color:fields.get('color').trim(),
        moments:fields.getAll('moments').map(Number),visible:fields.has('visible'),featured:fields.has('featured')};
      const bouquets=current?studio.data.bouquets.map(b=>b.id===p.id?product:b):[product,...studio.data.bouquets];
      if(commit({bouquets},current?'Изменения сохранены':'Букет добавлен')){
        editor.close();
        if(!current){filter='all';query='';$('adminQuery').value=''}
        list();
      }else error.scrollIntoView({block:'nearest'});
    };
    editor.setAttribute('aria-labelledby','editTitle');
    editor.showModal();editor.scrollTop=0;
  }
  function storeTab(){
    const [id,a,b,c,d,action]=studio.data.banners[selectedBanner];
    target.innerHTML=title('Витрина')+`
    <div class="tabs">${studio.data.banners.map((_,i)=>`<button data-slide="${i}" aria-pressed="${i===selectedBanner}">Слайд ${i+1}</button>`).join('')}</div>
    <div class="settingGrid"><form class="paper" id="bannerForm">
    <h3>Главный экран</h3>
    <label>Букет на фото<select name="bouquet"><option value="">Не показывать слайд</option>
    ${studio.data.bouquets.map(p=>`<option value="${p.id}" ${p.id===id?'selected':''}>${esc(p.name)}${!p.visible?' (скрыт)':''}</option>`).join('')}</select></label>
    <div class="duo"><label>Заголовок<input name="first" required maxlength="32" value="${esc(a)}"></label>
    <label>Курсив<input name="second" required maxlength="32" value="${esc(b)}"></label></div>
    <label>Описание<textarea name="description" required rows="3" maxlength="180">${esc(c)}</textarea></label>
    <label>Текст кнопки<input name="label" maxlength="32" required value="${esc(d)}"></label>
    <label>При нажатии<select name="action"><option value="all">Открыть каталог</option><option value="featured">Открыть букет</option><option value="words">Подобрать по словам</option></select></label>
    <button class="primary">Сохранить</button></form>
    <div><div class="sample"><img id="samplePhoto" alt=""><div><h3><span id="firstLine"></span><br><em id="secondLine"></em></h3>
    <p id="sampleCopy"></p><span id="sampleButton"></span></div></div>
    <p class="hint" id="bannerHint"></p></div></div>`;
    const form=$('bannerForm');
    form.elements.action.value=action;
    function preview(){
      const f=form.elements;
      const product=studio.data.bouquets.find(p=>p.id===+f.bouquet.value);
      $('samplePhoto').src=product?.photo||'54.jpg';
      $('firstLine').textContent=f.first.value;$('secondLine').textContent=f.second.value;
      $('sampleCopy').textContent=f.description.value;$('sampleButton').textContent=f.label.value;
      $('bannerHint').textContent=product?.visible?'Предпросмотр слайда. Фотографию можно изменить в карточке букета.':'Этот слайд скрыт. Если скрыты все три, магазин покажет первую доступную фотографию с текстом первого слайда.';
    }
    preview();
    form.oninput=()=>{dirty=true;preview()};
    target.querySelectorAll('[data-slide]').forEach(btn=>btn.onclick=()=>{
      if(dirty&&!confirm('Перейти к другому слайду без сохранения?'))return;
      dirty=false;selectedBanner=+btn.dataset.slide;storeTab();
    });
    form.onsubmit=e=>{
      e.preventDefault();
      const f=new FormData(form);
      const banners=studio.data.banners.slice();
      banners[selectedBanner]=[+f.get('bouquet')||null,...['first','second','description','label','action'].map(k=>f.get(k).trim())];
      commit({banners},'Витрина обновлена');
    };
  }
  function deliveryTab(){
    target.innerHTML=title('Доставка')+`<form id="feeForm" class="paper narrow">
      <h3>Стоимость доставки</h3>
      <label>Тариф, ₽<input name="fee" type="number" min="0" max="9999999" required value="${studio.data.fee}"></label>
      <label>Бесплатно при заказе от, ₽<input name="threshold" type="number" min="1" max="9999999" required value="${studio.data.threshold}"></label>
      <p class="hint">Укажите тариф 0 ₽ для бесплатной доставки всех заказов. Сумма пересчитается в корзине и при оформлении.</p>
      <button class="primary">Сохранить</button></form>`;
    const form=$('feeForm');
    form.oninput=()=>dirty=true;
    form.onsubmit=e=>{
      e.preventDefault();commit({fee:+form.elements.fee.value,threshold:+form.elements.threshold.value},'Доставка обновлена');
    };
  }
  function backupTab(){
    target.innerHTML=title('Резервные копии')+`<div class="paper narrow"><h3>Сохранить магазин</h3>
      <p>Скачайте каталог с фотографиями, настройки витрины и доставки. Корзина и избранное в копию не входят.</p>
      <button class="primary" id="backup">Скачать копию</button>
      <hr><h3>Восстановить из файла</h3>
      <p>Откройте копию Fleur в этом браузере или на другом устройстве, где установлен тот же демомагазин.</p>
      <input type="file" id="restore" accept=".json,application/json" hidden><button class="chip" id="openBackup">Выбрать файл</button>
      <hr><button class="danger" id="resetShop">Вернуть исходный магазин</button></div>`;
    $('backup').onclick=()=>{
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([JSON.stringify(studio.data)],{type:'application/json'}));
      link.download='Fleur-'+new Date().toISOString().slice(0,10)+'.json';
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
    };
    const file=$('restore');
    $('openBackup').onclick=()=>file.click();
    file.onchange=async()=>{
      if(!file.files.length)return;
      try{
        if(file.files[0].size>8*1024*1024)throw Error();
        const data=studio.validate(JSON.parse(await file.files[0].text()));
        if(tab==='copy'&&confirm('Заменить каталог, витрину и тариф данными из выбранной копии?')){
          commit(data,'Копия восстановлена');
        }
      }catch{$('issue').textContent='Не удалось прочитать копию Fleur. Проверьте файл.';$('issue').scrollIntoView()}
      file.value='';
    };
    $('resetShop').onclick=()=>{
      if(confirm('Удалить все местные правки и восстановить исходные букеты, витрину и доставку?'))commit(studio.defaults,'Исходный магазин восстановлен');
    };
  }
  window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue=''}});
  let firstTab=tab;
  try{
    if(sessionStorage.getItem('fleur.start')==='orders')firstTab='orders';
    sessionStorage.removeItem('fleur.start');
  }catch{}
  showTab(firstTab);
}
