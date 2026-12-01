(()=>{
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const nav=$('toolsNav'),mk=id=>{const s=el('section','');s.id=id;s.hidden=true;$('rations').after(s);return s},H=mk('health'),G=mk('guide');
scenePaths[7]='images/protein.jpg';scenePaths[8]='images/dish.jpg';
const tabs=[[7,'Здоровье',H,'Калькуляторы здоровья','Вода, идеальный вес, процент жира, пульс и расход калорий.'],[8,'Подборки',G,'Подборки и справочники','Белок, клетчатка, гликемический индекс, витамины и меры.']];
const prev=switchTool;
switchTool=function(i){tabs.forEach(t=>t[2].hidden=i!==t[0]);const t=tabs.find(t=>t[0]===i);if(!t){prev(i);return}
active=i;[$('dishPanel'),panel,$('journal'),$('weight'),$('rations')].forEach(x=>x.hidden=true);nav.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
document.querySelector('.hero h1').textContent=t[3];document.querySelector('.hero p').textContent=t[4];drawScene(i);scrollTo({top:0,behavior:'smooth'})};
tabs.forEach(t=>{const b=el('button','',t[1]);b.setAttribute('aria-pressed','false');b.onclick=()=>switchTool(t[0]);nav.append(b)});

/* ---- Калькуляторы здоровья ---- */
const SEX=['s','Пол',[['Мужчина',1],['Женщина',0]]],W=['w','Вес, кг',70],HT=['h','Рост, см',175],r1=x=>fmt(Math.round(x*10)/10);
const calcs=[
['💧','Норма воды',[W,['a','Тренировка, часов в день',.5],['t','Жаркая погода',[['Нет',0],['Да',500]]]],v=>[r1((v.w*32+v.a*600+v.t)/1000)+' л в день','Ориентир: 30–35 мл на кг веса плюс добавка за тренировку и жару. Вода из супов и напитков тоже считается.']],
['⚖️','Идеальный вес',[SEX,HT],v=>{const d=(v.s?50:45.5)+2.3*Math.max(0,v.h/2.54-60),q=(v.h/100)**2;return[r1(d)+' кг (формула Девина)','Здоровый диапазон по ИМТ 18,5–24,9 для вашего роста: '+r1(18.5*q)+'–'+r1(24.9*q)+' кг. Это ориентиры, а не цель для каждого.']}],
['📏','Процент жира',[SEX,HT,['neck','Шея, см',38],['waist','Талия, см',85],['hip','Бёдра, см (для женщин)',100]],v=>{const L=Math.log10;if(v.waist<=v.neck||(!v.s&&v.waist+v.hip<=v.neck))return['—','Талия должна быть больше шеи, проверьте замеры.'];
const b=v.s?495/(1.0324-.19077*L(v.waist-v.neck)+.15456*L(v.h))-450:495/(1.29579-.35004*L(v.waist+v.hip-v.neck)+.221*L(v.h))-450,c=(v.s?[[6,'очень низкий'],[14,'спортивный'],[18,'подтянутый'],[25,'средний']]:[[14,'очень низкий'],[21,'спортивный'],[25,'подтянутый'],[32,'средний']]).find(x=>b<x[0]);
return[r1(b)+' % жира','Категория: '+(c?c[1]:'повышенный')+'. Метод US Navy даёт погрешность в несколько процентов.']}],
['🎯','Талия к росту',[HT,['waist','Талия, см',85]],v=>{const r=v.waist/v.h;return[r.toFixed(2).replace('.',','),r<.5?'Ниже 0,5: обычно считается благоприятным показателем.':r<.6?'От 0,5 до 0,6: повышенный риск, стоит обратить внимание на талию.':'Выше 0,6: высокий риск, обсудите с врачом.']}],
['🔥','Расход калорий',[W,['act','Активность',[['Ходьба 5 км/ч',3.5],['Быстрая ходьба',4.3],['Бег 10 км/ч',9.8],['Велосипед',7.5],['Плавание',6],['Силовая',5],['Йога',2.5],['Танцы',5],['Уборка',3.3]]],['m','Минут',30]],v=>[fmt(Math.round(v.act*v.w*v.m/60))+' ккал','Расчёт по метаболическим эквивалентам (MET). Реальный расход зависит от интенсивности и техники.']],
['👟','Шаги',[W,['steps','Шагов за день',8000]],v=>{const km=v.steps*.0007;return[r1(km)+' км','Около '+fmt(Math.round(.53*v.w*km))+' ккал при длине шага 70 см. Ориентир на день: 7–10 тысяч шагов.']}],
['❤️','Пульсовые зоны',[['age','Возраст',30]],v=>{const m=Math.round(208-.7*v.age);return[m+' уд/мин максимум','Формула Танаки. Зоны от максимального пульса:',[['Лёгкая 50–60%',Math.round(m*.5)+'–'+Math.round(m*.6)],['Жиросжигание 60–70%',Math.round(m*.6)+'–'+Math.round(m*.7)],['Аэробная 70–80%',Math.round(m*.7)+'–'+Math.round(m*.8)],['Анаэробная 80–90%',Math.round(m*.8)+'–'+Math.round(m*.9)]]]}]];
H.innerHTML='<div class="grid"><section class="card"><div class="head"><h2 id="hT"></h2></div><div class="pills" id="hPills"></div><div class="hform" id="hForm"></div></section><section class="result"><h2>Результат</h2><div class="big" id="hMain"></div><p class="note" id="hNote"></p><div id="hRows"></div></section></div>';
let cur=0;const vals=Object.assign({w:Number($('bodyMass').value)||70},LS('porciya.health.v1',{})),dv=f=>Array.isArray(f[2])?Number(f[2][0][1]):f[2];
function run(){const c=calcs[cur],v={};c[2].forEach(f=>v[f[0]]=vals[f[0]]??dv(f));
const r=Object.values(v).some(x=>!Number.isFinite(x)||x<0)?['—','Заполните все поля числами.']:c[3](v);
$('hMain').textContent=r[0];$('hNote').textContent=r[1]||'';$('hRows').replaceChildren(...(r[2]||[]).map(x=>{const d=el('div','dayEntry');d.append(el('span','',x[0]),el('b','',x[1]));return d}))}
function paint(){const c=calcs[cur];$('hT').textContent=c[0]+' '+c[1];
$('hPills').replaceChildren(...calcs.map((x,i)=>{const b=el('button','pill',x[0]+' '+x[1]);b.type='button';b.setAttribute('aria-pressed',i===cur);b.onclick=()=>{cur=i;paint()};return b}));
$('hForm').replaceChildren(...c[2].map(f=>{const l=el('label','',f[1]);let i;if(Array.isArray(f[2])){i=el('select','');f[2].forEach(o=>i.append(new Option(o[0],o[1])))}else{i=el('input','');i.type='number';i.step='any';i.inputMode='decimal'}
i.value=vals[f[0]]??dv(f);i.oninput=()=>{vals[f[0]]=Number(i.value);SV('porciya.health.v1',vals);run()};l.append(i);return l}));run()}
paint();

/* ---- Подборки и справочники ---- */
const S=(u,s)=>[u,s.split(';').map(x=>x.split('|'))];
const sets=[['🥩','Белок',...S('г белка на 100 г','Куриная грудка|23;Индейка, филе|22;Тунец в собственном соку|24;Говядина постная|21;Лосось|20;Креветки|20;Сыр твёрдый|25;Творог 5%|17;Яйцо куриное|13;Греческий йогурт|9;Тофу|8;Чечевица варёная|9;Нут варёный|9;Миндаль|21;Арахис|26'),'bar'],
['🥑','Полезные жиры',...S('г жиров на 100 г','Оливковое масло|100;Грецкие орехи|65;Миндаль|50;Семена льна|42;Семена чиа|31;Авокадо|15;Лосось|13;Скумбрия|14;Тёмный шоколад 70%|42'),'bar'],
['🌾','Клетчатка',...S('г клетчатки на 100 г','Семена льна|27;Семена чиа|34;Фасоль сухая|15;Нут сухой|12;Овсяные хлопья|10;Гречка сухая|10;Малина|6.5;Груша|3.1;Морковь|2.8;Брокколи|2.6;Яблоко|2.4'),'bar'],
['📉','Гликемический индекс',...S('ГИ, ориентир','Белый хлеб|75;Цельнозерновой хлеб|50;Белый рис|73;Бурый рис|55;Гречка|50;Овсянка на воде|55;Макароны al dente|45;Картофель варёный|78;Батат|63;Морковь сырая|35;Яблоко|36;Банан|51;Апельсин|43;Арбуз|72;Мёд|61;Сахар|65;Молоко|30;Йогурт натуральный|35;Чечевица|30;Нут|28;Тёмный шоколад|25;Кукурузные хлопья|81;Помидор|15;Брокколи|15'),'gi'],
['💊','Витамины и минералы',...S('где искать','Витамин A|печень, морковь, тыква, яйца;Витамин B12|мясо, рыба, молочные продукты, яйца;Витамин C|шиповник, перец, цитрусы, киви, капуста;Витамин D|жирная рыба, яйца, солнечный свет;Витамин E|орехи, семена, растительные масла;Витамин K|зелень, капуста, брокколи;Фолаты (B9)|зелень, бобовые, печень;Кальций|молочные продукты, сардины, брокколи;Железо|печень, говядина, чечевица;Магний|орехи, гречка, шпинат;Калий|бананы, картофель, бобовые;Цинк|мясо, тыквенные семечки;Йод|морская рыба, морская капуста;Омега-3|жирная рыба, семена льна, грецкие орехи'),'text'],
['🥄','Меры',...S('','Вода|18|5|250;Молоко|20|6|250;Сахар|25|8|200;Мука|25|8|160;Соль|30|10|325;Мёд|30|10|325;Растительное масло|17|6|220;Сметана|25|8|250;Гречка|25|8|210;Рис|25|8|230;Овсяные хлопья|12|4|90'),'conv']];
G.innerHTML='<section class="card"><div class="pills" id="gPills"></div><div id="gBody"></div></section><p class="foot">Значения округлены и могут отличаться в зависимости от сорта, способа приготовления и источника. Это справочные ориентиры.</p>';
let gi=0;
function gPaint(){const s=sets[gi],b=$('gBody');$('gPills').replaceChildren(...sets.map((x,i)=>{const p=el('button','pill',x[0]+' '+x[1]);p.type='button';p.setAttribute('aria-pressed',i===gi);p.onclick=()=>{gi=i;gPaint()};return p}));b.replaceChildren();
if(s[4]==='conv'){const f=el('div','hform');f.innerHTML='<label>Продукт<select id="cP">'+s[3].map((x,i)=>'<option value="'+i+'">'+x[0]+'</option>').join('')+'</select></label><label>Количество<input id="cN" type="number" value="1" step="any" min="0"></label><label>Мера<select id="cU"><option value="1">ст. ложка</option><option value="2">ч. ложка</option><option value="3">стакан 250 мл</option></select></label>';
const o=el('div','big');o.id='cO';b.append(f,o);const u=()=>{o.textContent='≈ '+fmt(Math.round(Number($('cN').value)*s[3][$('cP').value][$('cU').value]))+' г'};f.oninput=u;u();return}
const mx=Math.max(...s[3].map(x=>parseFloat(x[1])||0));
s[3].forEach((x,i)=>{const r=el('div','dayEntry grow');r.style.animationDelay=i*25+'ms';const n=el('span','',x[0]);r.append(n);
if(s[4]==='text'){const t=el('small','',x[1]);n.after(t)}else{const v=parseFloat(x[1]),bar=el('div','mbar'),i2=el('i','');i2.style.width=v/mx*100+'%';if(s[4]==='gi')i2.className=v<=55?'lo':v<70?'mid':'hi';bar.append(i2);r.append(bar,el('b','',x[1]))}b.append(r)});
if(s[4]==='gi')b.append(Object.assign(el('p','note'),{textContent:'Зелёный: низкий ГИ (до 55), жёлтый: средний (56–69), красный: высокий (70 и выше). ГИ зависит от сорта и приготовления.'}));else if(s[2])b.prepend(Object.assign(el('p','note'),{textContent:s[2]}))}
gPaint();

/* ---- Баннеры «полезные продукты» ---- */
const T=[['🥑','Авокадо','Полезные жиры и калий','#2f5d3a','#7aa341'],['🐟','Лосось','Омега-3 и белок','#6b3b3b','#d98a6c'],['🫐','Черника','Антиоксиданты','#2c2f66','#6a57b5'],['🥦','Брокколи','Клетчатка и витамин C','#1f4d3a','#58a864'],['🥚','Яйца','Полноценный белок','#6a5326','#e0b24a'],['🌾','Гречка','Медленные углеводы','#4a3a2a','#aa8a52'],['🥜','Орехи','Жиры, магний, белок','#5a3a22','#b87a3e'],['🍋','Цитрусы','Витамин C','#6a5f1f','#d3c443']];
const strip=el('section','strip');strip.setAttribute('aria-label','Полезные продукты');strip.innerHTML=T.map(t=>'<article style="--a:'+t[3]+';--b:'+t[4]+'"><span>'+t[0]+'</span><h3>'+t[1]+'</h3><p>'+t[2]+'</p></article>').join('');
document.querySelector('.hero').after(strip);
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){let hold=0;['pointerenter','touchstart'].forEach(e=>strip.addEventListener(e,()=>hold=1));['pointerleave','touchend'].forEach(e=>strip.addEventListener(e,()=>hold=0));
setInterval(()=>{if(hold)return;const w=strip.firstElementChild.offsetWidth+14;strip.scrollLeft+w*2>strip.scrollWidth-strip.clientWidth+2?strip.scrollTo({left:0,behavior:'smooth'}):strip.scrollBy({left:w,behavior:'smooth'})},3800)}

/* ---- Иконки вкладок и справка ---- */
const IC={'блюд':'🍽️','имт':'⚖️','план':'🎯','белок':'💪','дневник':'📓','вес':'📈','рацион':'🥗','здоров':'❤️','подбор':'📚'};
nav.querySelectorAll('button').forEach(b=>{const t=b.textContent.toLowerCase(),k=Object.keys(IC).find(k=>t.includes(k));if(k&&!/^\p{Extended_Pictographic}/u.test(b.textContent))b.textContent=IC[k]+' '+b.textContent;b.title=b.textContent.replace(/^\S+\s/,'')});
const hd=document.createElement('dialog');hd.id='help';hd.innerHTML='<form method="dialog"><h2>Как пользоваться</h2><ol class="steps"><li><b>Выберите задачу</b> во вкладках сверху: блюдо, ИМТ, план, белок, дневник, вес, рационы, здоровье, подборки.</li><li><b>Введите данные</b> в поля. Результат считается сразу, кнопку «рассчитать» нажимать не нужно.</li><li><b>Не нашли продукт?</b> Нажмите «Искать в интернете» или добавьте свой.</li><li><b>Записывайте в дневник</b> и следите за остатком калорий на день. Данные хранятся только на вашем устройстве.</li><li><b>Установите как приложение</b> кнопкой «Установить», если она есть в шапке.</li></ol><p class="help">Все расчёты ориентировочные и не заменяют консультацию врача или диетолога.</p><button class="add wide">Понятно</button></form>';document.body.append(hd);
const hb=el('button','pill helpBtn','?');hb.type='button';hb.title='Как пользоваться';hb.setAttribute('aria-label','Справка: как пользоваться');hb.onclick=()=>hd.showModal();document.querySelector('header').append(hb);
if(!LS('porciya.helped',0)){setTimeout(()=>{try{hd.showModal()}catch{}},900);SV('porciya.helped',1)}
})();
