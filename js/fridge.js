/* Умный холодильник: продукты и сроки годности, «что скоро испортится», рецепты из имеющегося, список покупок. */
(()=>{
const {LS,SV,esc,all,same,find,addTab,toast,shop,shopAdd,SK,ctx}=PZ,FK='porciya.fridge.v1',P=PZ.mk('fridge'),fr=()=>LS(FK,[]);
const iso=d=>localDay(d),plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
P.innerHTML='<div class="grid"><section class="card"><div class="head"><h2>Мой холодильник</h2><span class="count" id="frC"></span></div><form id="frF" class="hform"><label>Продукт<input id="frN" autocomplete="off" required maxlength="60" placeholder="Например, молоко"></label><label>Количество<input id="frQ" maxlength="20" placeholder="1 л, 300 г"></label><label>Годен до<input id="frE" type="date"></label></form><div class="searchList" id="frS"></div><div class="pills" id="frP"></div><button type="button" class="pill primary" id="frA">＋ Добавить в холодильник</button><div id="frL"></div></section><section class="result"><h2>Скоро испортится</h2><div id="frSoon"></div><h2>Что приготовить из имеющегося</h2><div id="frR"></div></section></div><section class="card"><div class="head"><h2>🛒 Список покупок</h2><span class="count" id="shC"></span></div><div class="hform"><label>Добавить<input id="shN" maxlength="60" placeholder="Например, творог 500 г"></label></div><div class="scBtns"><button type="button" class="pill primary" id="shA">Добавить</button><button type="button" class="pill" id="shBuy">Купил отмеченное: в холодильник</button><button type="button" class="pill" id="shClr">Убрать отмеченное</button><button type="button" class="pill" id="shCp">Скопировать</button></div><div id="shL"></div></section>';
let exp='';const days=e=>Math.round((new Date(e+'T12:00')-new Date(iso(new Date())+'T12:00'))/864e5);
function badge(e){if(!e)return['','без срока'];const n=days(e);return n<0?['bad','просрочено на '+(-n)+' дн.']:n===0?['bad','сегодня последний день']:n<=3?['warn','осталось '+n+' дн.']:['ok','ещё '+n+' дн.']}
$('frP').replaceChildren(...[['+3 дня',3],['+7 дней',7],['+14 дней',14],['+30 дней',30]].map(p=>{const b=el('button','pill',p[0]);b.type='button';b.onclick=()=>{$('frE').value=plus(p[1])};return b}));
$('frN').oninput=()=>{const l=$('frS');l.replaceChildren();find($('frN').value,5).forEach(f=>{const b=el('button','',f.name);b.type='button';b.onclick=()=>{$('frN').value=f.name;l.replaceChildren()};l.append(b)})};
function addItem(n,q,e){SV(FK,fr().concat({id:Date.now()+Math.random().toString(36).slice(2),n:n.trim(),q:(q||'').trim(),e:e||''}))}
$('frA').onclick=()=>{const n=$('frN').value.trim();if(n.length<2){toast('Введите название продукта');return}addItem(n,$('frQ').value,$('frE').value);$('frN').value=$('frQ').value=$('frE').value='';$('frS').replaceChildren();paint()};
$('frF').addEventListener('submit',e=>{e.preventDefault();$('frA').click()});
function missing(r,have){const ing=r.ing.filter(x=>!['вода','соль'].includes(x.n)),hit=ing.filter(x=>have.some(h=>same(h,x.n)));return{hit,miss:ing.filter(x=>!hit.includes(x)),total:ing.length}}
function paint(){const f=fr().sort((a,b)=>(a.e||'9999').localeCompare(b.e||'9999'));$('frC').textContent=f.length+' шт.';
$('frL').replaceChildren(...f.map(it=>{const[c,t]=badge(it.e),r=el('div','dayEntry'),i=el('div',''),u=el('button','pill','Использовано');u.type='button';u.onclick=()=>{SV(FK,fr().filter(x=>x.id!==it.id));paint()};
const s=el('span','',it.n+(it.q?' · '+it.q:''));i.append(s,el('small','frB '+c,t));r.append(i,u);return r}));
if(!f.length)$('frL').textContent='Пока пусто. Добавьте продукты, и я подскажу рецепты и напомню о сроках.';
const soon=f.filter(x=>x.e&&days(x.e)<=3);$('frSoon').replaceChildren(...(soon.length?soon.map(x=>{const[c,t]=badge(x.e),d=el('div','dayEntry'),i=el('div','');i.append(el('span','',x.n),el('small','frB '+c,t));d.append(i);return d}):[el('p','note','Ничего не портится в ближайшие 3 дня.')]));
if(soon.length){const b=el('button','pill','Рецепты из этих продуктов');b.type='button';b.onclick=()=>{rec(soon.map(x=>x.n),true)};$('frSoon').append(b)}
rec(f.map(x=>x.n),false);shopPaint()}
function rec(have,urgent){const box=$('frR');box.replaceChildren();if(!have.length){box.append(el('p','note','Добавьте продукты, чтобы увидеть подходящие рецепты.'));return}
const L=all().map(r=>({r,...missing(r,have)})).filter(x=>x.hit.length>0).sort((a,b)=>(a.miss.length-b.miss.length)||b.hit.length-a.hit.length).slice(0,6);
if(!L.length){box.append(el('p','note','Подходящих рецептов не нашлось. Попробуйте добавить базовые продукты: яйца, крупы, овощи.'));return}
if(urgent)box.append(el('p','note','Приоритет — продукты с близким сроком.'));ctx.lastRecipes=L.map(x=>x.r);
L.forEach(x=>{const d=el('div','dayEntry'),i=el('div',''),b=el('button','pill','Как готовить');b.type='button';b.onclick=()=>PZ.openRecipe(x.r.id);
i.append(el('span','',x.r.emoji+' '+x.r.name),el('small','','Есть '+x.hit.length+' из '+x.total+(x.miss.length?'. Не хватает: '+x.miss.map(m=>m.n).join(', '):'. Всё есть!')));d.append(i,b);box.append(d);
if(x.miss.length){const a=el('button','pill','Не хватает → в покупки');a.type='button';a.onclick=()=>shopAdd(x.miss.map(m=>({n:m.n,g:m.g})));d.append(a)}})}
/* список покупок */
function shopPaint(){const s=shop();$('shC').textContent=s.filter(x=>!x.done).length+' осталось';$('shL').replaceChildren(...s.map((it,i)=>{const r=el('label','shRow'),c=el('input','');c.type='checkbox';c.checked=!!it.done;c.onchange=()=>{const a=shop();a[i].done=c.checked;SV(SK,a);shopPaint()};
const t=el('span',it.done?'done':'',it.n+(it.g?' — '+it.g+' г':''));r.append(c,t);return r}));if(!s.length)$('shL').textContent='Список пуст. Добавьте продукты вручную или из рецепта.'}
$('shA').onclick=()=>{const v=$('shN').value.trim();if(v.length<2)return;SV(SK,shop().concat({n:v,g:0,done:false}));$('shN').value='';shopPaint()};
$('shN').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('shA').click()}};
$('shClr').onclick=()=>{SV(SK,shop().filter(x=>!x.done));shopPaint()};
$('shBuy').onclick=()=>{const s=shop(),b=s.filter(x=>x.done);if(!b.length){toast('Отметьте купленное');return}b.forEach(x=>addItem(x.n,x.g?x.g+' г':'',plus(7)));SV(SK,s.filter(x=>!x.done));paint();toast('Перенесено в холодильник (срок +7 дней, поправьте при необходимости)')};
$('shCp').onclick=async()=>{const t=shop().filter(x=>!x.done).map(x=>'• '+x.n+(x.g?' — '+x.g+' г':'')).join('\n');try{await navigator.clipboard.writeText(t||'Список пуст');toast('Список скопирован')}catch{toast('Не удалось скопировать')}};
document.addEventListener('pz-shop',shopPaint);
paint();addTab(12,'🧊','Холодильник','Умный холодильник','Продукты, сроки годности, рецепты из имеющегося и список покупок.',P,paint,'images/kitchen.jpg');
})();
