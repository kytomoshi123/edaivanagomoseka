(()=>{
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const nav=$('toolsNav'),WK='porciya.weight.v1',NK='porciya.norm.v1',GK='porciya.goalkind.v1';
const mk=id=>{const s=el('section','');s.id=id;s.hidden=true;$('journal').after(s);return s},W=mk('weight'),R=mk('rations');
scenePaths[5]='images/plan.jpg';scenePaths[6]='images/kitchen.jpg';
const tabs=[[5,'Вес',W,'История веса','Записывайте вес и сравнивайте его с плановой линией.'],[6,'Рационы',R,'Готовые рационы','Примеры дневного меню. Это справочный материал, а не назначение.']];
const prev=switchTool;
switchTool=function(i){tabs.forEach(t=>t[2].hidden=i!==t[0]);const t=tabs.find(t=>t[0]===i);if(!t){prev(i);return}
active=i;[$('dishPanel'),panel,$('journal')].forEach(x=>x.hidden=true);nav.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
document.querySelector('.hero h1').textContent=t[3];document.querySelector('.hero p').textContent=t[4];drawScene(i);if(i===5)paintW();scrollTo({top:0,behavior:'smooth'})};
tabs.forEach(t=>{const b=el('button','',t[1]);b.setAttribute('aria-pressed','false');b.onclick=()=>switchTool(t[0]);nav.append(b)});

/* ---- Вес ---- */
W.innerHTML='<div class="grid"><section class="card"><div class="head"><h2>Записи веса</h2><span class="count" id="wCount"></span></div><form id="wForm" class="personalFields"><label>Дата<input type="date" id="wDate" required></label><label>Вес, кг<input type="number" id="wKg" step="0.1" min="25" max="400" required></label><button class="add wide" type="submit">＋ Записать вес</button></form><div id="wList"></div></section><section class="result"><h2>Динамика</h2><div id="wChart"></div><p class="note" id="wNote"></p></section></div>';
const wr=()=>LS(WK,[]).sort((a,b)=>a.d<b.d?-1:1),tm=d=>new Date(d+'T12:00').getTime();
function paintW(){const r=wr();$('wCount').textContent=r.length+' зап.';
$('wList').replaceChildren(...r.slice().reverse().map(x=>{const row=el('div','dayEntry'),i=el('div','');i.append(el('span','',fmt(x.kg)+' кг'),el('small','',new Date(x.d+'T12:00').toLocaleDateString('ru-RU',{dateStyle:'long'})));const d=el('button','pill','Удалить');d.onclick=()=>{SV(WK,wr().filter(y=>y.d!==x.d));paintW()};row.append(i,d);return row}));
const c=$('wChart');if(!r.length){c.textContent='Добавьте первую запись, и здесь появится график.';$('wNote').textContent='';return}
const t0=tm(r[0].d),g=Number($('goal').value),wk=Number($('weeks').value),plan=g&&wk?[[t0,r[0].kg],[t0+wk*6048e5,g]]:[],pts=r.map(x=>[tm(x.d),x.kg]),all=pts.concat(plan),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
const x0=Math.min(...xs),x1=Math.max(...xs,x0+864e5),y0=Math.min(...ys)-1,y1=Math.max(...ys)+1,X=v=>34+(v-x0)/(x1-x0)*350,Y=v=>190-(v-y0)/(y1-y0)*165,P=a=>a.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ');
c.innerHTML='<svg viewBox="0 0 400 210" class="wsvg" role="img" aria-label="График веса"><line x1="34" y1="190" x2="390" y2="190" class="ax"/><polyline points="'+P(plan)+'" class="plan"/><polyline pathLength="1" points="'+P(pts)+'" class="fact"/>'+pts.map(p=>'<circle cx="'+X(p[0]).toFixed(1)+'" cy="'+Y(p[1]).toFixed(1)+'" r="4"/>').join('')+'<text x="2" y="30">'+fmt(Math.round(y1))+'</text><text x="2" y="190">'+fmt(Math.round(y0))+'</text></svg><p class="legend"><i class="l1"></i>факт <i class="l2"></i>план до цели '+fmt(g)+' кг</p>';
const dl=r.at(-1).kg-r[0].kg;$('wNote').textContent='С первой записи: '+(dl>0?'+':'')+fmt(Math.round(dl*10)/10)+' кг. Осталось до цели: '+fmt(Math.round((r.at(-1).kg-g)*10)/10)+' кг.'}
$('wDate').value=localDay(new Date());$('wKg').value=$('bodyMass').value;
$('wForm').onsubmit=e=>{e.preventDefault();const kg=Number($('wKg').value);if(!($('wDate').value&&kg>=25))return;SV(WK,wr().filter(y=>y.d!==$('wDate').value).concat({d:$('wDate').value,kg}));paintW()};

/* ---- Рационы ---- */
const plans=[[1500,'Умеренный дефицит для небольшой нагрузки',[['Завтрак','Овсянка на молоке 200 г, яблоко, чай без сахара',330],['Перекус','Творог 5% 100 г с ягодами',150],['Обед','Куриная грудка 120 г, гречка 150 г, салат с маслом',450],['Полдник','Кефир 1% 250 мл и хлебец',130],['Ужин','Запечённая рыба 150 г, овощи на пару 250 г',320],['Перекус','Миндаль 20 г',120]]],
[1800,'Поддержание при умеренной активности',[['Завтрак','Омлет из двух яиц с овощами, тост с сыром',400],['Перекус','Греческий йогурт 150 г с мёдом и ягодами',180],['Обед','Индейка 150 г, варёный рис 180 г, овощи',560],['Полдник','Яблоко и грецкие орехи 15 г',170],['Ужин','Лосось 130 г, печёный картофель 200 г, салат',490]]],
[2000,'Поддержание или набор при высокой активности',[['Завтрак','Гречка с яйцом и сыром, овощи, кофе с молоком',450],['Перекус','Творожная запеканка 150 г',200],['Обед','Говядина 150 г, макароны 200 г варёных, салат с маслом',620],['Полдник','Банан и горсть орехов',250],['Ужин','Курица 150 г, картофель 250 г, овощи на гриле',480]]]];
R.innerHTML='<div class="rGrid">'+plans.map((p,n)=>'<section class="card ration" style="--i:'+n+'"><div class="head"><h2>'+fmt(p[0])+' ккал</h2><span class="count">'+p[1]+'</span></div>'+p[2].map(m=>'<div class="dayEntry"><div><span>'+m[0]+'</span><small>'+m[1]+'</small></div><b>'+m[2]+'</b></div>').join('')+'<p class="help">Сумма: '+p[2].reduce((s,m)=>s+m[2],0)+' ккал. Ориентир по БЖУ: белки 25%, жиры 30%, углеводы 45%.</p><button class="pill journalButton" data-p="'+n+'">Записать в дневник на выбранный день</button></section>').join('')+'</div><p class="foot">Рационы — примеры для знакомства с порциями. Индивидуальную потребность и ограничения по здоровью обсуждайте со специалистом.</p>';
R.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{try{plans[b.dataset.p][2].forEach((m,i)=>localStorage.setItem(storePrefix+Date.now()+'-'+i+'-'+Math.random().toString(36).slice(2),JSON.stringify({date:chosenDay,name:m[0]+': '+m[1],kcal:m[2],p:Math.round(m[2]*.25/4*10)/10,f:Math.round(m[2]*.3/9*10)/10,c:Math.round(m[2]*.45/4*10)/10})));b.textContent='Записано на '+asDate(chosenDay).toLocaleDateString('ru-RU')}catch{b.textContent='Не удалось сохранить'}setTimeout(()=>b.textContent='Записать в дневник на выбранный день',2600)});

/* ---- Дневник: норма, остаток, БЖУ, экспорт ---- */
const nb=el('div','normBox');nb.innerHTML='<label>Дневная норма, ккал<input id="normIn" type="number" min="500" max="9000" step="10" inputmode="numeric" placeholder="Например, 1800"></label><label>Цель<select id="goalSel"><option value="lose">Похудение</option><option value="keep">Поддержание</option><option value="gain">Набор массы</option></select></label><div class="pbar"><i id="pfill"></i></div><p class="note" id="pText"></p><div class="macroBars" id="macroBars"></div><p class="note" id="pMacro"></p>';
$('quickEntry').before(nb);
const ex=el('button','pill journalButton','Скачать дневник (CSV)');$('quickEntry').after(ex);
$('normIn').value=LS(NK,'');$('goalSel').value=LS(GK,'lose');
const RT={lose:[.30,.30,.40],keep:[.25,.30,.45],gain:[.25,.25,.50]};
function upd(){const n=Number($('normIn').value),k=diaryRecords().filter(r=>r.date===chosenDay).reduce((s,r)=>s+r.kcal,0),f=$('pfill');
f.style.width=n>0?Math.min(100,k/n*100)+'%':'0';f.classList.toggle('over',n>0&&k>n);
$('pText').textContent=n>0?(k<=n?'Осталось '+fmt(Math.round(n-k))+' ккал из '+fmt(n):'Выше нормы на '+fmt(Math.round(k-n))+' ккал'):'Введите норму или рассчитайте её во вкладке «План похудения».';
const r=RT[$('goalSel').value],T=[n*r[0]/4,n*r[1]/9,n*r[2]/4],rs=diaryRecords().filter(x=>x.date===chosenDay),S=['p','f','c'].map(q=>rs.reduce((s,x)=>s+(Number(x[q])||0),0)),miss=rs.filter(x=>x.p==null).length;
$('macroBars').replaceChildren(...['Белки','Жиры','Углеводы'].map((nm,i)=>{const d=el('div','mb'),b=el('div','mbar'),f=el('i','m'+i);f.style.width=T[i]>0?Math.min(100,S[i]/T[i]*100)+'%':'0';b.append(f);d.append(el('span','',nm),b,el('b','',fmt(Math.round(S[i]))+(T[i]>0?' / '+fmt(Math.round(T[i])):'')+' г'));return d}));$('pMacro').textContent=miss?'В записях без БЖУ ('+miss+') граммы не учтены. Добавьте их при записи или изменении.':''}
$('normIn').oninput=()=>{SV(NK,$('normIn').value);upd()};$('goalSel').onchange=()=>{SV(GK,$('goalSel').value);upd()};
const pj=paintJournal;paintJournal=function(){pj();upd()};
new MutationObserver(()=>{if($('resUnit').textContent==='ккал/день'){const v=Number($('resNum').textContent.replace(/\D/g,''));if(v){$('normIn').value=v;SV(NK,v);upd()}}}).observe($('resNum'),{childList:true});
ex.onclick=()=>{const rows=diaryRecords().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0).map(r=>[r.date,'"'+r.name.replaceAll('"','""')+'"',String(r.kcal).replace('.',',')].concat([r.p,r.f,r.c].map(x=>x==null?'':String(x).replace('.',','))).join(';'));
const a=el('a','');a.href=URL.createObjectURL(new Blob(['\ufeffДата;Запись;Ккал;Белки;Жиры;Углеводы\n'+rows.join('\n')],{type:'text/csv;charset=utf-8'}));a.download='porciya-diary.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
paintJournal();

/* ---- Плавный счётчик чисел ---- */
['k','dayKcal'].forEach(id=>{const e=$(id);let busy=0,last=0;new MutationObserver(()=>{if(busy||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const txt=e.textContent,to=Number(txt.replace(/[^\d,]/g,'').replace(',','.'));if(!Number.isFinite(to)||!/\d/.test(txt))return;busy=1;const from=last,t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/450);e.textContent=p<1?fmt(Math.round(from+(to-from)*(1-Math.pow(1-p,3)))):txt;if(p<1)requestAnimationFrame(f);else{last=to;setTimeout(()=>busy=0)}})(t0)}).observe(e,{childList:true})});

/* ---- PWA ---- */
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
let dp;const ib=el('button','pill','Установить');ib.hidden=true;document.querySelector('header').append(ib);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;ib.hidden=false});ib.onclick=async()=>{if(!dp)return;dp.prompt();await dp.userChoice;dp=null;ib.hidden=true};
})();
