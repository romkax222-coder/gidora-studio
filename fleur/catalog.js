'use strict';
const occasions = ['День рождения','Признание в любви','Благодарность','Без повода'];
const notes = ['С днём рождения!','Я тебя люблю','Спасибо тебе','Скучаю по тебе'];
const studio=(()=>{
const bouquets = [
 [108,'Розовый шёлк',3900,'Розы, эустомы и гвоздики в пудровой бумаге','Розовый',[0,2]],
 [94,'Первый снег',4200,'Белые розы с зеленью в крафтовой упаковке','Белый',[1,2,3]],
 [96,'Гранат',5600,'Красные и кремовые розы с веточками эвкалипта','Красный',[0,1]],
 [99,'Ваниль',3400,'Персиковые розы, гвоздики и эвкалипт','Кремовый',[2,3]],
 [103,'Невесомость',6800,'Пионы, розы и гвоздики пастельных оттенков','Розовый',[0,1]],
 [6,'Пионовый сад',5900,'Розовые пионы с крупными бутонами. Ваза в комплект не входит','Розовый',[1,3]],
 [61,'Алый закат',2700,'Красные тюльпаны в крафтовой бумаге','Красный',[1,3]],
 [91,'Дымка',3700,'Розовые розы и гипсофила в светлой упаковке','Розовый',[0,2]],
 [95,'Апрель',2900,'Белые тюльпаны в розовой бумаге','Белый',[0,3]],
 [93,'Крем-брюле',4800,'Кремовые розы и эустомы с атласной лентой','Кремовый',[2,3]],
 [107,'Румянец',5200,'Розовые гвоздики с ягодами и зеленью','Розовый',[0,2]]
].map(([id,name,cost,composition,color,moments],i)=>({id,name,cost,composition,color,moments,photo:id+".jpg",visible:true,featured:i<4}));
const banners=[
 [103,'Цветы вместо','тысячи слов','Авторские букеты с доставкой по России.\nСоберём вручную и подпишем открытку за вас.','Выбрать букет','all'],
 [6,'Сезон','пионов','Пышные розовые пионы для тех, кто\nждёт их каждую весну.','Открыть букет','featured'],
 [107,'Пару слов','от сердца','Скажите, что чувствуете, и мы подберём\nбукет к вашему посланию.','Подобрать по словам','words']
];
const defaults={version:1,bouquets,banners,fee:390,threshold:5000};
const key='fleur.catalog.v1';
const admin=location.hash==='#admin';
document.documentElement.classList.toggle('managing',admin);
// Keep the editor on the storefront URL so local file previews share the same storage.
window.addEventListener('hashchange',()=>{
  if(admin!==(location.hash==='#admin')) location.reload();
});
const validText=(s,max)=>typeof s==='string' && !!s.trim() && s.length<=max;
const amount=n=>Number.isInteger(n)&&n>=0&&n<=9999999;
const photoOK=src=>typeof src==='string'&&(bouquets.some(p=>src===p.photo)||/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(src));
function validate(v){
  const ids=new Set();
  const valid=v?.version===1 && amount(v.fee) && amount(v.threshold) && v.threshold>0 &&
    Array.isArray(v.bouquets)&&v.bouquets.every(p=>{
      if(!p||ids.has(p.id)||!Number.isSafeInteger(p.id)||p.id<=0)return false;
      ids.add(p.id);
      return validText(p.name,60)&&validText(p.composition,300)&&validText(p.color,30)&&
        amount(p.cost)&&p.cost>0&&photoOK(p.photo)&&typeof p.visible==='boolean'&&typeof p.featured==='boolean'&&
        Array.isArray(p.moments)&&p.moments.every(m=>Number.isInteger(m)&&m>=0&&m<occasions.length);
    })&&Array.isArray(v.banners)&&v.banners.length===3&&v.banners.every(b=>
      Array.isArray(b)&&b.length===6&&(b[0]===null||ids.has(b[0]))&&
      validText(b[1],32)&&validText(b[2],32)&&validText(b[3],180)&&validText(b[4],32)&&['all','featured','words'].includes(b[5]));
  if(!valid)throw Error('Проверьте данные магазина. Названия и описания не могут быть пустыми.');
  return v;
}
let raw=null,data=defaults,error='';
try{
  raw=localStorage.getItem(key);
  if(raw!==null)data=validate(JSON.parse(raw));
}catch{error='Не удалось загрузить сохранённые данные. Показана исходная версия магазина.'}
function save(next){
  const value=JSON.stringify(validate(next));
  try{
    if(localStorage.getItem(key)!==raw)throw Error('conflict');
    localStorage.setItem(key,value);
  }catch(e){
    if(e.message==='conflict')throw Error('Магазин изменён в другой вкладке. Обновите страницу перед редактированием.');
    throw Error('Не удалось сохранить. Проверьте доступ к хранилищу браузера и свободное место.');
  }
  raw=value;data=next;
}
function changed(){
  try{return localStorage.getItem(key)!==raw}catch{return false}
}
if(!admin){
  window.addEventListener('pageshow',()=>{if(changed())location.reload()});
  window.addEventListener('storage',event=>{if(event.key===key&&changed())location.reload()});
}
return {defaults,get data(){return data},save,validate,error,admin};
})();
