/* Помощник по питанию: встроенные правила и справочник (не нейросеть). */
(()=>{
const {esc,all,same,find,nutri,shop,shopAdd,SUB,GLOS,ctx,LS,r1,addTab}=PZ,P=PZ.mk('assistant');
P.innerHTML='<section class="card chat"><p class="warn">Помощник работает на встроенном справочнике и правилах: это не нейросеть и не врач. Он отвечает на типичные вопросы о рецептах, составе продуктов и замене ингредиентов.</p><div id="chLog" class="chLog" aria-live="polite"></div><div class="chips" id="chEx"></div><form id="chF" class="chForm"><input id="chI" autocomplete="off" maxlength="200" placeholder="Спросите о питании или рецептах" aria-label="Ваш вопрос"><button class="pill primary">Отправить</button></form></section>';
const EX=['Что можно приготовить из курицы и риса?','Сколько белка содержится в этом блюде?','Чем можно заменить молоко в рецепте?','Составь список продуктов для этих рецептов','Объясни, чем отличаются сложные и простые углеводы'];
const stem=w=>{w=w.replace(/[^а-яёa-z0-9]/gi,'').toLowerCase();return w.length>4?w.slice(0,4):w.slice(0,3)};
function msg(t,who,acts){const m=el('div','msg '+who);m.append(el('p','',t));(acts||[]).forEach(a=>{const b=el('button','pill',a[0]);b.type='button';b.onclick=a[1];m.append(b)});$('chLog').append(m);$('chLog').scrollTop=$('chLog').scrollHeight}
const nutText=(n,v,per)=>n+' ('+per+'): '+Math.round(v[0])+' ккал, белки '+r1(v[1])+' г, жиры '+r1(v[2])+' г, углеводы '+r1(v[3])+' г'+(v[4]?', клетчатка '+r1(v[4])+' г':'');
function recipes(q){let part=(q.match(/(?:из|с)\s+(.+?)[?!.]*$/)||[])[1]||'';let w=part.split(/,|\s+и\s+|\s+с\s+/).map(x=>x.trim()).filter(x=>x.length>2);
if(!w.length&&/дом|имеет|холодильник/.test(q))w=LS('porciya.fridge.v1',[]).map(x=>x.n);
if(!w.length)return{t:'Назовите продукты, например: «что приготовить из курицы и риса».'};
const L=all().map(r=>({r,h:w.filter(x=>r.ing.some(i=>same(i.n,x))).length})).filter(x=>x.h>0).sort((a,b)=>b.h-a.h||a.r.time-b.r.time).slice(0,3);
if(!L.length)return{t:'В базе нет рецептов с такими продуктами. Попробуйте другие продукты или добавьте свой рецепт во вкладке «Рецепты».'};ctx.lastRecipes=L.map(x=>x.r);ctx.recipe=L[0].r;
return{t:'Подойдут рецепты:\n'+L.map(x=>'• '+x.r.name+' — '+x.r.time+' мин, '+Math.round(nutri(x.r)[0])+' ккал на порцию (совпало продуктов: '+x.h+')').join('\n'),a:L.map(x=>['Как готовить: '+x.r.name,()=>PZ.openRecipe(x.r.id)])}}
function nutrient(q){let src=null,label='';if(/(этом|этого|этот|данн|выше)/.test(q)){if(ctx.plate){return{t:nutText('Блюдо по фото',[ctx.plate.k,ctx.plate.p,ctx.plate.f,ctx.plate.c,0],'всё блюдо')+'. Это приблизительная оценка.'}}if(ctx.recipe){const r=ctx.recipe;return{t:nutText(r.name,nutri(r),'на 1 порцию')}}return{t:'Сначала откройте рецепт или оцените блюдо по фото, тогда я отвечу про «это блюдо».'}}
const p=(q.match(/(?:^|\s)в\s+(.+?)[?!.]*$/)||[])[1];if(!p)return{t:'Уточните продукт, например: «сколько белка в курином филе».'};const s=stem(p.split(' ')[0]);
const fk=Object.keys(PZ.FOODS).filter(k=>k.includes(s));if(fk.length)return{t:fk.slice(0,3).map(k=>nutText(k,PZ.FOODS[k],'на 100 г')).join('\n')};
const r=all().find(x=>x.name.toLowerCase().includes(s));if(r)return{t:nutText(r.name,nutri(r),'на 1 порцию'),a:[['Открыть рецепт',()=>PZ.openRecipe(r.id)]]};
const f=find(s,3);if(f.length)return{t:f.map(x=>nutText(x.name,x.v,'на 100 г')).join('\n')};return{t:'Не нашёл «'+p+'» в справочнике. Попробуйте поиск во вкладке «КБЖУ блюда».'}}
function answer(raw){const q=raw.toLowerCase().trim();
let m=q.match(/замен(?:ить|ять|а|у)\s+(.+?)(?:\s+в\s+|[?!.]|$)/);if(m){const k=Object.keys(SUB).find(k=>m[1].includes(k));return k?{t:'Вместо «'+m[1]+'»: '+SUB[k]+' Подбор зависит от блюда: проверьте консистенцию и вкус.'}:{t:'Универсальной замены для «'+m[1]+'» у меня нет. Напишите, для какого блюда, или посмотрите подборку замен: молоко, яйцо, сметана, масло, сахар, мука, рис, макароны.'}}
if(/список (продуктов|покупок)|что купить/.test(q)){let rs=all().filter(r=>q.includes(r.name.toLowerCase().split(' ')[0].slice(0,5)));if(!rs.length)rs=ctx.lastRecipes||(ctx.recipe?[ctx.recipe]:[]);if(!rs.length)return{t:'Сначала откройте рецепт или спросите «что приготовить из …», и я составлю список.'};
const o={};rs.forEach(r=>r.ing.forEach(i=>{if(['вода','соль'].includes(i.n))return;const g=i.g/r.serv*2;o[i.n]=(o[i.n]||0)+g}));const it=Object.entries(o).map(([n,g])=>({n,g:Math.round(g/5)*5}));
return{t:'Список на 2 порции каждого рецепта ('+rs.map(r=>r.name).join(', ')+'):\n'+it.map(x=>'• '+x.n+' — '+x.g+' г').join('\n'),a:[['Добавить в список покупок',()=>shopAdd(it)]]}}
if(/испорт|срок(и)? годн/.test(q)){const f=LS('porciya.fridge.v1',[]).filter(x=>x.e).sort((a,b)=>a.e.localeCompare(b.e)).slice(0,5);return f.length?{t:'Ближайшие сроки:\n'+f.map(x=>'• '+x.n+' — до '+x.e).join('\n')}:{t:'В холодильнике нет продуктов со сроками. Добавьте их во вкладке «Холодильник».'}}
const g=GLOS.find(g=>new RegExp(g[0]).test(q));if(g&&/объясни|что такое|чем отлич|разниц|расскажи/.test(q))return{t:g[1]};
if(/(приготов|рецепт|блюдо|сделать|съесть|поесть)/.test(q))return recipes(q);
if(/(белк|жир|углевод|калор|клетчат|бжу)/.test(q)&&/(сколько|в\s|содерж|калорийн)/.test(q))return nutrient(q);
if(g)return{t:g[1]};
if(/привет|здравств|помощ|что умеешь/.test(q))return{t:'Я могу: подобрать рецепты из ваших продуктов, назвать БЖУ продукта или блюда, подсказать замену ингредиента, составить список покупок и объяснить термины о питании.'};
return{t:'Пока не понял вопрос. Попробуйте: «что приготовить из яиц и сыра», «сколько белка в твороге», «чем заменить яйцо», «объясни, что такое клетчатка».'}}
function ask(t){t=t.trim();if(!t)return;msg(t,'me');const r=answer(t);setTimeout(()=>msg(r.t,'bot',r.a),150)}
$('chF').onsubmit=e=>{e.preventDefault();ask($('chI').value);$('chI').value=''};
$('chEx').replaceChildren(...EX.map(x=>{const c=el('span','chip'),b=el('button','',x);b.type='button';b.onclick=()=>ask(x);c.append(b);return c}));
msg('Здравствуйте! Спросите о рецептах, составе продуктов или заменах. Например: «что можно приготовить из курицы и риса?»','bot');
addTab(14,'💬','Помощник','Помощник по питанию','Вопросы о рецептах, составе продуктов, заменах и терминах.',P,()=>setTimeout(()=>$('chI').focus(),300),'images/protein.jpg');
})();
