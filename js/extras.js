(()=>{
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const nav=$('toolsNav'),WK='porciya.water.v1';

/* ---- Сравнение продуктов (вкладка) ---- */
const C=el('section','');C.id='compare';C.hidden=true;$('guide').after(C);scenePaths[9]='images/dish.jpg';
const prev=switchTool;
switchTool=function(i){C.hidden=i!==9;if(i!==9){prev(i);return}
active=9;['dishPanel','personal','journal','weight','rations','health','guide'].forEach(id=>{const x=$(id);if(x)x.hidden=true});nav.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===9));
document.querySelector('.hero h1').textContent='Сравнение продуктов';document.querySelector('.hero p').textContent='Выберите два продукта и сравните калории и БЖУ на 100 г.';drawScene(9);scrollTo({top:0,behavior:'smooth'})};
const cb=el('button','','🆚 Сравнение');cb.setAttribute('aria-pressed','false');cb.title='Сравнение';cb.onclick=()=>switchTool(9);nav.append(cb);
C.innerHTML='<section class="card"><div class="cmpSlots"><div><label>Продукт 1<input id="cq0" type="search" placeholder="Начните вводить название" autocomplete="off"></label><div class="searchList" id="cl0"></div></div><div><label>Продукт 2<input id="cq1" type="search" placeholder="Начните вводить название" autocomplete="off"></label><div class="searchList" id="cl1"></div></div></div><div id="cmpOut"></div></section>';
const sel=[null,null],rows=[['Калории, ккал',2,1],['Белки, г',3,0],['Жиры, г',4,1],['Углеводы, г',5,1]];
function cmp(){const o=$('cmpOut');if(!sel[0]||!sel[1]){o.innerHTML='<p class="note">Выберите оба продукта.</p>';return}
o.innerHTML='<div class="cmpHead"><b>'+sel[0][1]+' '+sel[0][0]+'</b><b>'+sel[1][1]+' '+sel[1][0]+'</b></div>'+rows.map(r=>{const a=sel[0][r[1]],b=sel[1][r[1]],m=Math.max(a,b,.1),w=a===b?-1:(a<b)===!!r[2]?0:1;
return '<div class="cmpRow"><small>'+r[0]+'</small><div class="cmpBars">'+[a,b].map((v,i)=>'<span class="'+(w===i?'win':'')+'"><i style="width:'+Math.max(4,v/m*100)+'%"></i><em>'+fmt(v)+'</em></span>').join('')+'</div></div>'}).join('')+'<p class="note">Зелёным отмечено лучшее значение: меньше калорий, жиров и углеводов, больше белка. «Лучше» зависит от вашей цели.</p>'}
[0,1].forEach(n=>{const q=$('cq'+n),l=$('cl'+n);q.oninput=()=>{const t=q.value.trim().toLowerCase();l.replaceChildren();if(t.length<2)return;
const hit=db.filter(x=>x[2]!=null&&x[0].toLowerCase().includes(t)).sort((a,b)=>b[0].toLowerCase().startsWith(t)-a[0].toLowerCase().startsWith(t)||a[0].length-b[0].length).slice(0,6);
hit.forEach(f=>{const b=el('button','',f[1]+' '+f[0]+' · '+fmt(f[2])+' ккал');b.type='button';b.onclick=()=>{sel[n]=f;q.value=f[0];l.replaceChildren();cmp()};l.append(b)})};});
cmp();

/* ---- Дневник: вода, серия дней, копирование итога ---- */
const box=el('div','extraBox');box.innerHTML='<div class="streak" id="streak"></div><div class="waterRow"><div><b>💧 Вода за день</b><small id="wText"></small></div><div class="wBtns"><button type="button" class="pill" id="wMinus" aria-label="Убрать стакан">−</button><button type="button" class="pill" id="wPlus">+ 250 мл</button></div></div><div class="pbar water"><i id="wFill"></i></div><button type="button" class="pill journalButton" id="copyDay">Скопировать итог дня</button>';
document.querySelector('.normBox').after(box);
const goalL=()=>{const w=Number((LS('porciya.health.v1',{})).w)||Number($('bodyMass').value)||70;return Math.round(w*32/100)/10};
const wd=()=>LS(WK,{});
function paintX(){const ml=wd()[chosenDay]||0,g=goalL()*1000;$('wText').textContent=fmt(Math.round(ml/100)/10)+' из '+fmt(g/1000)+' л';$('wFill').style.width=Math.min(100,ml/g*100)+'%';
const days=new Set(diaryRecords().map(r=>r.date)),d=new Date();let s=0;if(!days.has(localDay(d)))d.setDate(d.getDate()-1);while(days.has(localDay(d))){s++;d.setDate(d.getDate()-1)}
$('streak').textContent=s?'🔥 Серия записей: '+s+' '+(s%10===1&&s%100!==11?'день':s%10>1&&s%10<5&&(s<10||s>20)?'дня':'дней')+' подряд':'Запишите приём пищи, чтобы начать серию.'}
const addW=d=>{const m=wd();m[chosenDay]=Math.max(0,(m[chosenDay]||0)+d);SV(WK,m);paintX()};
$('wPlus').onclick=()=>addW(250);$('wMinus').onclick=()=>addW(-250);
$('copyDay').onclick=async e=>{const b=e.currentTarget,rs=diaryRecords().filter(r=>r.date===chosenDay),k=rs.reduce((s,r)=>s+r.kcal,0),n=Number($('normIn').value),S=['p','f','c'].map(q=>rs.reduce((s,r)=>s+(Number(r[q])||0),0));
const t='Порция, '+asDate(chosenDay).toLocaleDateString('ru-RU')+'\n'+rs.map(r=>'• '+r.name+': '+fmt(Math.round(r.kcal))+' ккал').join('\n')+'\nИтого: '+fmt(Math.round(k))+' ккал'+(n>0?' из '+fmt(n):'')+'\nБЖУ: белки '+fmt(Math.round(S[0]))+' г, жиры '+fmt(Math.round(S[1]))+' г, углеводы '+fmt(Math.round(S[2]))+' г\nВода: '+$('wText').textContent;
try{await navigator.clipboard.writeText(t);b.textContent='Скопировано'}catch{b.textContent='Не удалось скопировать'}setTimeout(()=>b.textContent='Скопировать итог дня',2200)};
/* БЖУ в окне записи */
const oe=openEntry;openEntry=function(key,date,name,kcal,hint){oe(key,date,name,kcal,hint);const m=(key&&diaryRecords().find(x=>x.key===key))||window.pendingMacro||{};window.pendingMacro=null;$('mealP').value=m.p??'';$('mealF').value=m.f??'';$('mealC').value=m.c??'';$('mealFi').value=m.fi??''};
/* Частое: сохранить и добавить одним нажатием */
const FK='porciya.fav.v1',fv=()=>LS(FK,[]),fb=el('div','favs');fb.innerHTML='<b>⭐ Частое</b><div class="chips" id="chips"></div><small id="favHint"></small>';box.insertBefore(fb,$('copyDay'));
function paintF(){const f=fv();$('chips').replaceChildren(...f.map((x,i)=>{const w=el('span','chip'),b=el('button','',x.name+' · '+fmt(Math.round(x.kcal)));b.type='button';b.title='Добавить в выбранный день';
b.onclick=()=>{try{localStorage.setItem(storePrefix+Date.now()+'-'+Math.random().toString(36).slice(2),JSON.stringify({date:chosenDay,name:x.name,kcal:x.kcal,p:x.p,f:x.f,c:x.c}))}catch{}paintJournal()};
const d=el('button','x','×');d.type='button';d.setAttribute('aria-label','Убрать из частого');d.onclick=()=>{SV(FK,fv().filter((_,j)=>j!==i));paintF()};w.append(b,d);return w}));
$('favHint').textContent=f.length?'Нажмите на карточку, чтобы добавить блюдо в выбранный день.':'Нажмите ⭐ у записи дневника, чтобы сохранить её как частое блюдо.'}
function stars(){const rs=diaryRecords().filter(r=>r.date===chosenDay);document.querySelectorAll('#dayLog .dayEntry').forEach((row,i)=>{const r=rs[i],a=row.querySelector('.entryActions');if(!r||!a)return;const b=el('button','pill','⭐');b.type='button';b.title='Сохранить как частое';b.setAttribute('aria-label','Сохранить как частое блюдо');
b.onclick=()=>{SV(FK,[{name:r.name,kcal:r.kcal,p:r.p,f:r.f,c:r.c}].concat(fv().filter(x=>!(x.name===r.name&&x.kcal===r.kcal))).slice(0,20));paintF();b.textContent='✓'};a.prepend(b)})}
const pj=paintJournal;paintJournal=function(){pj();paintX();stars()};paintF();paintJournal();
})();
