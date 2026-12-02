/* Оценка блюда по фото: ИИ-подсказки в браузере (CLIP, нужен интернет при первом запуске) + ручная корректировка. */
(()=>{
const {SV,LS,esc,find,addTab,toast,addDiary,ctx,r1}=PZ;
const CAND=`chicken breast|Куриная грудка|113|23.6|1.9|.4|0|150
fried chicken|Жареная курица|260|22|17|6|0|150
steak|Стейк говяжий|230|25|14|0|0|150
pork chop|Свиная отбивная|240|20|17|2|0|150
grilled fish|Рыба на гриле|140|22|6|0|0|150
salmon|Лосось|208|20|13|0|0|130
shrimp|Креветки|87|18|1.1|0|0|120
boiled eggs|Варёные яйца|157|12.7|11.5|.7|0|100
omelette|Омлет|184|9.6|15.4|1.9|0|150
white rice|Варёный рис|116|2.2|.5|25.2|.4|180
buckwheat|Гречневая каша|110|4.2|1.1|21.3|2.7|180
pasta|Паста|158|5.8|.9|31|1.8|200
mashed potatoes|Картофельное пюре|106|2|4.2|15|1.5|200
french fries|Картофель фри|312|3.4|15|41|3.8|120
boiled potatoes|Варёный картофель|82|2|.4|16.7|1.8|200
bread|Хлеб|266|7.7|3|50|2.7|50
sandwich|Сэндвич|230|11|8|27|2|180
burger|Бургер|260|13|13|24|1.5|220
pizza|Пицца|250|11|9|31|2|180
sushi|Суши и роллы|165|6|4|25|.8|200
vegetable salad|Овощной салат|70|1.2|5.5|4.5|1.5|200
caesar salad|Салат Цезарь|160|8|11|7|1.2|220
greek salad|Греческий салат|110|3|9|4|1.2|220
soup|Суп|45|2.5|1.8|5|.8|300
borscht|Борщ|49|2|2.2|5.5|1.2|300
dumplings|Пельмени|248|11|11|27|1.5|200
pancakes|Блины|190|6|9|23|.8|150
cottage cheese pancakes|Сырники|220|17|10|15|.5|150
oatmeal porridge|Овсяная каша|88|3|1.7|15|1.7|250
yogurt|Йогурт|60|4.3|2|6|0|200
cottage cheese|Творог|121|17|5|1.8|0|150
cheese|Сыр|364|24|29|.3|0|40
fruit salad|Фруктовый салат|60|.8|.2|14|1.8|200
apple|Яблоко|47|.4|.4|9.8|2.4|180
banana|Банан|89|1.5|.1|21.8|2.6|120
orange|Апельсин|43|.9|.2|8.1|2.2|180
berries|Ягоды|43|.9|.4|8|2.5|100
avocado|Авокадо|160|2|14.7|8.5|6.7|100
broccoli|Брокколи|34|2.8|.4|6.6|2.6|150
tomatoes|Помидоры|20|1.1|.2|3.7|1.2|150
cucumbers|Огурцы|15|.8|.1|2.8|.7|120
carrots|Морковь|32|1.3|.1|6.9|2.4|100
cake|Торт|350|4|18|43|1|120
ice cream|Мороженое|207|3.5|11|24|.5|100
chocolate|Шоколад|540|6|31|56|3|30
cookies|Печенье|450|6.5|18|68|2|40
nuts|Орехи|600|18|52|15|8|30`.split('\n').map(s=>{const a=s.split('|');return{en:a[0],n:a[1],v:a.slice(2,7).map(Number),g:+a[7]}});
const P=PZ.mk('photo');
P.innerHTML='<div class="grid"><section class="card"><p class="warn">⚠ Это приблизительная оценка, а не измерение. Вес порции и состав по фото определяются с большой погрешностью (30% и больше). Проверьте список и поправьте граммы.</p><div class="scBtns"><button type="button" class="pill primary" id="phCam">📷 Снять блюдо</button><button type="button" class="pill" id="phGal">🖼 Выбрать фото</button><input type="file" id="phC" accept="image/*" capture="environment" hidden><input type="file" id="phF" accept="image/*" hidden></div><img id="phImg" class="phImg" alt="Фото блюда" hidden><div id="phAI" hidden><button type="button" class="pill" id="phRun">🤖 Подсказать продукты по фото</button><small id="phSt">При первом запуске скачивается ИИ-модель (около 100 МБ), нужен интернет. Дальше она работает из кэша браузера. Фото не отправляется на сервер: анализ идёт на вашем устройстве.</small><div class="chips" id="phCand"></div></div><label class="phSz">Размер порции<div class="pills" id="phSz"></div></label><label>Добавить продукт вручную<input id="phQ" type="search" autocomplete="off" placeholder="Например, гречка"></label><div class="searchList" id="phR"></div></section><section class="result"><h2>Состав и оценка</h2><div id="phList"></div><div class="big" id="phK"></div><p class="note" id="phM"></p><button type="button" class="pill primary" id="phDiary">Записать в дневник</button></section></div>';
const SZ=[['Маленькая',.7],['Средняя',1],['Большая',1.4]];let F=1,items=[],url='',clf=null;
const rnd=g=>Math.max(5,Math.round(g/5)*5);
$('phSz').replaceChildren(...SZ.map(s=>{const b=el('button','pill',s[0]);b.type='button';b.setAttribute('aria-pressed',s[1]===F);b.onclick=()=>{F=s[1];items.forEach(it=>it.g=rnd(it.b*F));$('phSz').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));paint()};return b}));
function add(n,v,g){if(items.some(x=>x.n===n))return;items.push({n,v,b:g,g:rnd(g*F)});paint()}
function paint(){$('phList').replaceChildren(...items.map((it,i)=>{const r=el('div','phRow'),nm=el('span','',it.n),inp=el('input','');inp.type='number';inp.min=0;inp.step=5;inp.value=it.g;inp.setAttribute('aria-label','Граммы: '+it.n);
inp.oninput=()=>{it.g=Math.max(0,Number(inp.value)||0);it.b=it.g/F;tot()};const u=el('small','','г'),x=el('button','pill','×');x.type='button';x.setAttribute('aria-label','Убрать '+it.n);x.onclick=()=>{items.splice(i,1);paint()};r.append(nm,inp,u,x);return r}));tot()}
function sum(){const t=[0,0,0,0,0];let w=0;items.forEach(it=>{w+=it.g;for(let i=0;i<5;i++)t[i]+=it.g*(it.v[i]||0)/100});return{t,w}}
function tot(){const{t,w}=sum();$('phK').textContent=items.length?'≈ '+fmt(Math.round(t[0]))+' ккал':'Добавьте продукты';$('phM').textContent=items.length?'Белки '+r1(t[1])+' г · Жиры '+r1(t[2])+' г · Углеводы '+r1(t[3])+' г · Клетчатка '+r1(t[4])+' г. Вес ≈ '+Math.round(w)+' г. Это оценка с погрешностью, граммы можно менять.':'Добавьте продукты вручную или попросите подсказку по фото.';ctx.plate=items.length?{items:items.map(x=>x.n),k:t[0],p:t[1],f:t[2],c:t[3]}:null}
$('phDiary').onclick=()=>{if(!items.length){toast('Сначала добавьте продукты');return}const{t}=sum();addDiary({name:'По фото: '+items.map(x=>x.n).join(', ').slice(0,80),kcal:t[0],p:t[1],f:t[2],c:t[3],fi:t[4]})};
$('phQ').oninput=()=>{const l=$('phR');l.replaceChildren();find($('phQ').value,6).forEach(f=>{const b=el('button','',f.name+' · '+fmt(Math.round(f.v[0]))+' ккал/100 г');b.type='button';b.onclick=()=>{add(f.name,f.v,100);$('phQ').value='';l.replaceChildren()};l.append(b)})};
function load(file){if(!file)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(file);const im=$('phImg');im.src=url;im.hidden=false;$('phAI').hidden=false;$('phCand').replaceChildren()}
$('phCam').onclick=()=>$('phC').click();$('phGal').onclick=()=>$('phF').click();[$('phC'),$('phF')].forEach(i=>i.onchange=e=>{load(e.target.files[0]);e.target.value=''});
$('phRun').onclick=async()=>{const st=t=>$('phSt').textContent=t;if(!url)return;$('phRun').disabled=true;
try{if(!clf){st('Загружаем ИИ-модель…');const T=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2');
clf=await T.pipeline('zero-shot-image-classification','Xenova/clip-vit-base-patch32',{progress_callback:p=>{if(p&&p.status==='progress'&&Number.isFinite(p.progress))st('Загрузка модели: '+Math.round(p.progress)+'%')}})}
st('Анализируем фото…');const out=await clf(url,CAND.map(c=>c.en),{hypothesis_template:'A photo of {}, food on a plate.'});
const top=out.slice(0,6).map(o=>({c:CAND.find(c=>c.en===o.label),s:o.score})).filter(x=>x.c);
$('phCand').replaceChildren(...top.map(x=>{const c=el('span','chip'),b=el('button','',x.c.n+' · '+Math.round(x.s*100)+'%');b.type='button';b.title='Добавить в состав';b.onclick=()=>add(x.c.n,x.c.v,x.c.g);c.append(b);return c}));
st(top.length?'Возможные продукты. Нажмите на те, что есть на фото. Проценты — уверенность модели, а не точность.':'Ничего не распознано. Добавьте продукты вручную.')}
catch{st('Не удалось запустить ИИ-подсказки (нужен интернет и современный браузер). Добавьте продукты вручную: список ниже работает без сети.')}
finally{$('phRun').disabled=false}};
tot();addTab(10,'📸','Фото','Оценка блюда по фото','Сфотографируйте тарелку, выберите продукты и поправьте граммы. Результат приблизительный.',P,null,'images/dish.jpg');
})();
