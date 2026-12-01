/* Поиск по Open Food Facts (открытая база, лицензия ODbL). Найденный продукт сохраняется в «мой справочник». */
(()=>{
const web=el('button','pill','Искать в интернете');web.type='button';web.id='web';
const note=el('small','hint');note.id='webNote';const list=el('div','searchList');list.id='webList';
$('manual').after(web);$('matches').after(note,list);
const num=v=>{v=Number(v);return Number.isFinite(v)&&v>=0?Math.round(v*10)/10:null};
function show(items){list.replaceChildren();items.forEach(f=>{const b=el('button','',f[0]+' · '+fmt(f[2])+' ккал');b.type='button';b.onclick=()=>{let i=db.findIndex(x=>x[6]==='OFF'&&x[0]===f[0]&&x[2]===f[2]);if(i<0){remember(f);i=db.length-1}pick(i);list.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};list.append(b)})}
web.onclick=async()=>{const q=$('query').value.trim();list.replaceChildren();
if(q.length<2){note.textContent='Введите в поиск хотя бы 2 буквы.';return}
if(!navigator.onLine){note.textContent='Нет интернета. Поиск по справочнику на устройстве работает без сети.';return}
web.disabled=true;note.textContent='Ищем в Open Food Facts…';const ac=new AbortController(),t=setTimeout(()=>ac.abort(),12000);
try{const u='https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=30&lc=ru&fields=product_name,brands,nutriments&search_terms='+encodeURIComponent(q);
const r=await fetch(u,{signal:ac.signal});if(!r.ok)throw 0;const j=await r.json(),seen=new Set(),out=[];
for(const p of j.products||[]){const n=p.nutriments||{},name=(p.product_name||'').trim();if(!name)continue;
const pr=num(n.proteins_100g),fa=num(n.fat_100g),ca=num(n.carbohydrates_100g);let k=num(n['energy-kcal_100g']);if(k===null&&pr!==null&&fa!==null&&ca!==null)k=Math.round(4*pr+9*fa+4*ca);
if(k===null||k>950||pr===null||fa===null||ca===null)continue;const full=(p.brands?name+' · '+p.brands.split(',')[0].trim():name).slice(0,90),key=full.toLowerCase()+k;if(seen.has(key))continue;seen.add(key);out.push([full,'🏷️',k,pr,fa,ca,'OFF'])}
note.textContent=out.length?'Найдено в интернете: '+out.length+'. Данные заполняют пользователи, сверяйте с упаковкой.':'В интернете ничего не нашлось. Попробуйте другое слово или добавьте продукт вручную.';show(out)}
catch(e){note.textContent='Не удалось связаться с Open Food Facts. Проверьте интернет и повторите.'}
finally{clearTimeout(t);web.disabled=false}};
$('query').addEventListener('input',()=>{list.replaceChildren();note.textContent=''});
$('open').addEventListener('click',()=>{list.replaceChildren();note.textContent=''});
document.querySelector('.foot').append(' Поиск в интернете: ',Object.assign(el('a',''),{href:'https://world.openfoodfacts.org',textContent:'Open Food Facts',target:'_blank',rel:'noopener'}),' (ODbL).');
})();
