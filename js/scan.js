/* Сканер продуктов: камера (родной детектор или ZXing), фото штрихкода, проверка контрольной цифры,
   подтверждение продукта карточкой, офлайн-кэш и история. Данные: Open Food Facts (ODbL). */
(()=>{
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const CK='porciya.barcodes.v1',HK='porciya.scanhist.v1',WANT=['ean_13','ean_8','upc_a'];
const AL={milk:'молоко',gluten:'глютен',eggs:'яйца',nuts:'орехи',peanuts:'арахис',soybeans:'соя',fish:'рыба',crustaceans:'ракообразные',molluscs:'моллюски',celery:'сельдерей',mustard:'горчица','sesame-seeds':'кунжут','sulphur-dioxide-and-sulphites':'сульфиты',lupin:'люпин'};
const d=document.createElement('dialog');d.id='scan';
d.innerHTML='<form method="dialog"><h2>Сканер продуктов</h2><div class="scView" id="scW" hidden><video id="scV" playsinline muted></video><i class="scFrame"></i><i class="scLine"></i><div class="scTools"><button type="button" class="pill" id="scTorch" hidden aria-label="Фонарик" aria-pressed="false">🔦</button><button type="button" class="pill" id="scSwap" hidden aria-label="Сменить камеру">🔄</button><input type="range" id="scZoom" hidden aria-label="Масштаб камеры"></div></div><p class="help" id="scT" role="status"></p><div id="scCard" class="scCard" hidden></div><div id="scBind" class="scBind" hidden><label>Найти продукт по названию<input id="scQ" type="search" autocomplete="off" placeholder="Например, кефир 2,5%"></label><div class="searchList" id="scR"></div><div class="scBtns"><button type="button" class="pill" id="scQW">🌐 Искать в интернете</button><button type="button" class="pill" id="scNewB">➕ Новый продукт</button></div><div id="scNew" class="hform" hidden><label>Название<input id="nN" maxlength="80"></label><label>Ккал на 100 г<input id="nK" type="number" min="0" step="any" inputmode="decimal"></label><label>Белки, г<input id="nP" type="number" min="0" step="any" inputmode="decimal"></label><label>Жиры, г<input id="nF" type="number" min="0" step="any" inputmode="decimal"></label><label>Углеводы, г<input id="nC" type="number" min="0" step="any" inputmode="decimal"></label><button type="button" class="pill primary" id="nSave">Сохранить и привязать код</button></div></div><label>Цифры штрихкода<input id="scC" inputmode="numeric" maxlength="14" placeholder="Например, 5449000000996"></label><div class="scBtns"><button type="button" class="pill" id="scGo">Найти</button><button type="button" class="pill" id="scCam">📷 Камера</button><button type="button" class="pill" id="scPhoto">🖼 Фото</button><button class="pill">Закрыть</button></div><input type="file" id="scF" accept="image/*" hidden><div id="scHist" class="scHist"></div><div class="scMine"><small id="scCnt"></small><button type="button" class="pill" id="scExp">Скачать мои штрихкоды</button><button type="button" class="pill" id="scImp">Загрузить</button><input type="file" id="scImpF" accept="application/json,.json" hidden></div></form>';document.body.append(d);
const btn=el('button','pill','📷 Штрихкод');btn.type='button';$('web').after(btn);
let st=null,loopOn=false,native=false,bd=null,devs=[],devI=0,wl=null,hintT=0,torch=false,last='',streak=0,busy=0,frame=0,HM=null;
const say=t=>$('scT').textContent=t,num=v=>{v=Number(v);return Number.isFinite(v)&&v>=0?Math.round(v*10)/10:null},clean=t=>String(t||'').replace(/\D/g,'');
const iOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function valid(c){if(!/^\d+$/.test(c)||![8,12,13].includes(c.length))return false;const g=[...c].map(Number);let s=0;for(let i=0;i<g.length-1;i++)s+=g[i]*((g.length-2-i)%2===0?3:1);return(10-s%10)%10===g[g.length-1]}
function stop(){loopOn=false;clearTimeout(hintT);if(wl){try{wl.release()}catch{}wl=null}if(st){st.getTracks().forEach(t=>t.stop());st=null}torch=false;last='';streak=0;$('scV').srcObject=null;$('scW').hidden=true;$('scTorch').hidden=true;$('scTorch').setAttribute('aria-pressed','false');$('scZoom').hidden=true;$('scSwap').hidden=true}
d.addEventListener('close',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
const loadZX=()=>window.ZXing?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
const hm=()=>HM||(HM=(()=>{const Z=window.ZXing,h=new Map();h.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A]);h.set(Z.DecodeHintType.TRY_HARDER,true);return h})());
const zxDecode=c=>{try{const Z=window.ZXing;return new Z.MultiFormatReader().decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c))),hm()).getText()}catch{return null}};
function feedback(){try{navigator.vibrate&&navigator.vibrate(60)}catch{}try{const a=new(window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.value=.08;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.12);setTimeout(()=>a.close(),400)}catch{}}
function camErr(e){const n=e&&e.name;if(n==='NotAllowedError'||n==='SecurityError')return(iOS?'Камера запрещена. Откройте «Настройки → Safari → Камера», выберите «Спрашивать» или «Разрешить» и перезагрузите страницу.':'Камера запрещена. Нажмите на значок замка в адресной строке, затем «Разрешения → Камера → Разрешить».')+' Или снимите фото штрихкода.';
if(n==='NotFoundError'||n==='OverconstrainedError')return'Камера не найдена. Снимите фото штрихкода или введите цифры.';if(n==='NotReadableError'||n==='AbortError')return'Камера занята другим приложением. Закройте его и повторите.';return'Не удалось запустить камеру. Снимите фото штрихкода или введите цифры.'}
/* движок: родной BarcodeDetector (Chrome на Android) или ZXing (iPhone, Firefox) */
async function engine(){if('BarcodeDetector' in window){try{const sup=BarcodeDetector.getSupportedFormats?await BarcodeDetector.getSupportedFormats():WANT,fm=WANT.filter(f=>sup.includes(f));bd=new BarcodeDetector(fm.length?{formats:fm}:undefined);native=true;return}catch{}}native=false;say('Загружаем сканер…');await loadZX()}
async function decode(c){if(native){try{for(const x of await bd.detect(c))if(valid(clean(x.rawValue)))return x.rawValue}catch{}return null}return zxDecode(c)}
/* два одинаковых чтения подряд с верной контрольной цифрой */
function onCode(raw){const c=clean(raw);if(busy||!valid(c))return;if(c===last)streak++;else{last=c;streak=1}if(streak>=2){busy=1;feedback();$('scC').value=c;stop();look(c).finally(()=>busy=0)}}
/* кадр обрезается по рамке, уменьшается и обрабатывается: быстрее и меньше ложных чтений */
const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
async function tick(){if(!loopOn)return;const v=$('scV');
if(v.readyState>=2&&v.videoWidth){frame++;const sw=v.videoWidth*.9,sh=v.videoHeight*.56,k=Math.min(1,(native?1280:960)/sw);cv.width=Math.round(sw*k);cv.height=Math.round(sh*k);
cx.filter=frame%2===0?'grayscale(1) contrast(1.7) brightness(1.05)':'none';cx.drawImage(v,(v.videoWidth-sw)/2,(v.videoHeight-sh)/2,sw,sh,0,0,cv.width,cv.height);const c=await decode(cv);if(c)onCode(c)}
if(loopOn)setTimeout(tick,native?90:140)}
async function openStream(id){const base={width:{ideal:1920},height:{ideal:1080}},tries=[{video:id?{...base,deviceId:{exact:id}}:{...base,facingMode:{ideal:'environment'}}},{video:{facingMode:{ideal:'environment'}}},{video:true}];let e;
for(const t of tries){try{return await navigator.mediaDevices.getUserMedia({audio:false,...t})}catch(x){e=x;if(x.name==='NotAllowedError'||x.name==='SecurityError')break}}throw e}
const backs=ds=>ds.filter(x=>x.kind==='videoinput'&&!/front|user|selfie|facetime/i.test(x.label));
function tools(s){const t=s.getVideoTracks()[0];if(!t)return;const c=t.getCapabilities?t.getCapabilities():{},adv=o=>t.applyConstraints({advanced:[o]}).catch(()=>{});
if(c.focusMode&&c.focusMode.includes('continuous'))adv({focusMode:'continuous'});if(c.exposureMode&&c.exposureMode.includes('continuous'))adv({exposureMode:'continuous'});
const tb=$('scTorch');tb.hidden=!c.torch;tb.onclick=async()=>{torch=!torch;try{await t.applyConstraints({advanced:[{torch}]});tb.setAttribute('aria-pressed',torch)}catch{torch=!torch}};
const z=$('scZoom');if(c.zoom){z.hidden=false;z.min=c.zoom.min;z.max=c.zoom.max;z.step=c.zoom.step||.1;const d0=Math.min(c.zoom.max,Math.max(c.zoom.min,iOS?2:1.5));z.value=d0;adv({zoom:d0});z.oninput=()=>adv({zoom:Number(z.value)})}else z.hidden=true;
$('scV').onclick=e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,ring=el('i','scTap');ring.style.left=x*100+'%';ring.style.top=y*100+'%';$('scW').append(ring);setTimeout(()=>ring.remove(),700);
if(c.focusMode&&c.focusMode.includes('single-shot')){adv({focusMode:'single-shot',pointsOfInterest:[{x,y}]});setTimeout(()=>{if(c.focusMode.includes('continuous'))adv({focusMode:'continuous'})},1500)}}}
async function startCam(id){stop();$('scCard').hidden=true;
if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){say(window.isSecureContext?'Этот браузер не умеет открывать камеру. Снимите фото штрихкода или введите цифры.':'Камера работает только на защищённом адресе https. Снимите фото штрихкода или введите цифры.');return}
try{say('Запускаем камеру…');await engine();st=await openStream(id);
if(!id){try{const ds=backs(await navigator.mediaDevices.enumerateDevices()),cur=st.getVideoTracks()[0].getSettings().deviceId;devs=ds;
const main=ds.find(x=>/back|rear|environment/i.test(x.label)&&!/ultra|tele|0[.,]5|wide angle/i.test(x.label))||ds.find(x=>!/ultra|tele|0[.,]5/i.test(x.label));
if(main&&main.deviceId&&main.deviceId!==cur){st.getTracks().forEach(t=>t.stop());try{st=await openStream(main.deviceId)}catch{st=await openStream()}}}catch{}}
const cur=st.getVideoTracks()[0].getSettings().deviceId;devI=Math.max(0,devs.findIndex(x=>x.deviceId===cur));
const v=$('scV');v.srcObject=st;v.setAttribute('autoplay','');await v.play();$('scW').hidden=false;$('scSwap').hidden=devs.length<2;tools(st);
try{wl=await navigator.wakeLock.request('screen')}catch{}
say('Наведите камеру на штрихкод: он должен быть в рамке.');hintT=setTimeout(()=>say('Не читается? Включите фонарик, отодвиньте телефон на 15–20 см, коснитесь кода на экране для фокуса или нажмите «Фото».'),7000);loopOn=true;tick()}
catch(e){stop();say(camErr(e))}}
$('scCam').onclick=()=>startCam();$('scSwap').onclick=()=>{if(devs.length>1)startCam(devs[(devI+1)%devs.length].deviceId)};
/* фото штрихкода: несколько попыток (контраст, обрезка, повороты) */
async function scanCv(c){if('BarcodeDetector' in window){try{const b=bd||new BarcodeDetector();for(const x of await b.detect(c)){const t=clean(x.rawValue);if(valid(t))return t}}catch{}}if(window.ZXing){const t=clean(zxDecode(c));if(valid(t))return t}return null}
async function fromPhoto(f){const bm=await createImageBitmap(f);await loadZX().catch(()=>{});const k=Math.min(1,1600/Math.max(bm.width,bm.height)),W=Math.round(bm.width*k),H=Math.round(bm.height*k);
const mk=(w,h,draw,fl)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(fl)x.filter=fl;draw(x,w,h);return c},B='grayscale(1) contrast(1.7)',
full=fl=>mk(W,H,g=>g.drawImage(bm,0,0,W,H),fl),crop=fl=>{const sw=bm.width*.8,sh=bm.height*.6,q=Math.min(2,1400/sw);return mk(Math.round(sw*q),Math.round(sh*q),(g,w,h)=>g.drawImage(bm,(bm.width-sw)/2,(bm.height-sh)/2,sw,sh,0,0,w,h),fl)},
rot=(src,a)=>mk(src.height,src.width,(g,w,h)=>{g.translate(w/2,h/2);g.rotate(a);g.drawImage(src,-src.width/2,-src.height/2)}),base=full();
for(const m of [()=>base,()=>full(B),()=>crop(),()=>crop(B),()=>rot(base,Math.PI/2),()=>rot(base,-Math.PI/2)]){const t=await scanCv(m());if(t)return t}return null}
$('scPhoto').onclick=()=>$('scF').click();
$('scF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;stop();$('scCard').hidden=true;say('Читаем фото…');
try{const c=await fromPhoto(f);if(!c){say('Не нашли штрихкод. Снимите ближе при хорошем свете: код должен занимать большую часть кадра, без бликов и складок.');return}feedback();$('scC').value=c;look(c)}catch{say('Не удалось обработать фото. Попробуйте другое или введите цифры.')}};
/* карточка найденного продукта */
const cache=()=>LS(CK,[]),hist=()=>LS(HK,[]);
function paintHist(){const h=hist(),b=$('scHist');b.replaceChildren();if(!h.length)return;b.append(el('small','','Недавно сканировали'));const w=el('div','chips');h.forEach(x=>{const c=el('span','chip'),bt=el('button','',x.name);bt.type='button';bt.onclick=()=>{$('scC').value=x.code;look(x.code)};c.append(bt);w.append(c)});b.append(w)}
function card(f,m,code){$('scBind').hidden=true;const c=$('scCard');c.replaceChildren();c.hidden=false;
const th=el('div','scTh');if(m.img&&/^https:\/\/(images|static)\.openfoodfacts\.org\//.test(m.img)){const im=el('img','');im.src=m.img;im.alt='';im.referrerPolicy='no-referrer';th.append(im)}else th.textContent='🏷️';
const b=el('div','scBody');b.append(el('b','',f[0]));const sub=[m.qty,m.serv&&'порция: '+m.serv].filter(Boolean).join(' · ');if(sub)b.append(el('small','',sub));if(m.own)b.append(el('small','','Из ваших сохранённых штрихкодов'));
const q=v=>fmt(Number.isFinite(v)?v:0);b.append(el('div','scNum',q(f[2])+' ккал · Б '+q(f[3])+' · Ж '+q(f[4])+' · У '+q(f[5])+' на 100 г'));
const bd=el('div','scBadges');if(m.ns&&/^[a-e]$/.test(m.ns)){const s=el('span','nutri '+m.ns.toUpperCase(),m.ns.toUpperCase());s.title='Nutri-Score '+m.ns.toUpperCase()+' (A — лучший)';bd.append(s)}
if(m.nova>=1&&m.nova<=4){const s=el('span','nova','NOVA '+m.nova);s.title='Степень переработки: 1 — минимальная, 4 — ультрапереработанный продукт';bd.append(s)}
if(Array.isArray(m.al)&&m.al.length)bd.append(el('span','allg','⚠ Аллергены: '+m.al.join(', ')));if(bd.childNodes.length)b.append(bd);
if([3,4,5].every(i=>Number.isFinite(f[i]))&&Math.abs(f[2]-(4*f[3]+9*f[4]+4*f[5]))>Math.max(40,f[2]*.25))b.append(el('small','scWarn','Состав в базе выглядит неточным. Сверьте с упаковкой.'));
const a=el('div','scBtns'),ok=el('button','pill primary','Выбрать продукт'),more=el('button','pill','Сканировать ещё');ok.type=more.type='button';
ok.onclick=()=>{let i=db.findIndex(x=>x===f||(x[0]===f[0]&&x[2]===f[2]));if(i<0){remember(f);i=db.length-1}stop();d.close();pick(i)};
more.onclick=()=>{c.hidden=true;$('scC').value='';say('');$('scCam').click()};const wrong=el('button','pill','Не тот продукт');wrong.type='button';wrong.onclick=()=>showBind(code);a.append(ok,more,wrong);b.append(a);c.append(th,b);
const h=hist().filter(x=>x.code!==code);h.unshift({code,name:f[0].slice(0,28)});SV(HK,h.slice(0,8));paintHist();say('Продукт найден. Проверьте данные и нажмите «Выбрать продукт».')}
const MK='porciya.mybarcodes.v1',mine=()=>LS(MK,[]),FIELDS='product_name,product_name_ru,brands,nutriments,nutriscore_grade,nova_group,image_front_small_url,quantity,serving_size,allergens_tags';let curCode='';
const cnt=()=>$('scCnt').textContent='Своих штрихкодов: '+mine().length;
function bind(code,f,m){SV(MK,[[code,f,m||{}]].concat(mine().filter(x=>x[0]!==code)).slice(0,2000));cnt();card(f,Object.assign({},m,{own:1}),code)}
function showBind(code){curCode=code;$('scBind').hidden=false;$('scQ').value='';$('scR').replaceChildren();$('scNew').hidden=true}
function notFound(code,p){const c=$('scCard');c.replaceChildren();c.hidden=false;const b=el('div','scBody');b.append(el('b','',p&&p.product_name?'«'+p.product_name+'»: в базе нет состава':'Кода '+code+' нет ни в одной базе'),el('small','','Привяжите код к продукту из справочника или добавьте новый. В следующий раз он найдётся сразу.'));c.append(el('div','scTh',p?'📋':'🤷'),b);say('');showBind(code)}
function parse(p){const n=p.nutriments||{},name=(p.product_name_ru||p.product_name||'').trim(),pr=num(n.proteins_100g),fa=num(n.fat_100g),ca=num(n.carbohydrates_100g);let k=num(n['energy-kcal_100g']);
if(k===null){const kj=num(n.energy_100g??n['energy-kj_100g']);if(kj!==null)k=Math.round(kj/4.184)}if(k===null&&pr!==null&&fa!==null&&ca!==null)k=Math.round(4*pr+9*fa+4*ca);
if(!name||k===null||pr===null||fa===null||ca===null)return null;
return[[(p.brands?name+' · '+p.brands.split(',')[0].trim():name).slice(0,90),'🏷️',k,pr,fa,ca,'OFF'],{img:p.image_front_small_url||'',qty:p.quantity||'',serv:p.serving_size||'',ns:(p.nutriscore_grade||'').toLowerCase(),nova:Number(p.nova_group)||0,al:(p.allergens_tags||[]).map(t=>AL[t.replace(/^[a-z]{2}:/,'')]).filter(Boolean)}]}
const variants=c=>c.length===12?[c,'0'+c]:c.length===13&&c[0]==='0'?[c,c.slice(1)]:[c];
async function fetchOFF(c){const j=await(await fetch('https://world.openfoodfacts.org/api/v2/product/'+c+'.json?fields='+FIELDS)).json();return j.product&&j.status!==0?j.product:null}
/* вторая база: USDA FoodData Central (много американских и импортных товаров) */
async function usda(code){try{const j=await(await fetch('https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&dataType=Branded&pageSize=5&query='+code)).json(),z=v=>String(v||'').replace(/^0+/,''),p=(j.foods||[]).find(x=>z(x.gtinUpc)===z(code));if(!p)return null;
const g=id=>{const n=(p.foodNutrients||[]).find(x=>x.nutrientId===id);return n?num(n.value):null},pr=g(1003),fa=g(1004),ca=g(1005);let k=g(1008);if(pr===null||fa===null||ca===null)return null;if(k===null)k=Math.round(4*pr+9*fa+4*ca);
const cap=t=>String(t||'').toLowerCase().replace(/(^|[\s(\/-])\S/g,m=>m.toUpperCase()).trim(),nm=cap(p.description);if(!nm)return null;
return[[(nm+(p.brandName||p.brandOwner?' · '+cap(p.brandName||p.brandOwner):'')).slice(0,90),'🏷️',k,pr,fa,ca,'WEB'],{serv:p.householdServingFullText||(p.servingSize?p.servingSize+' '+(p.servingSizeUnit||'').toLowerCase():'')}]}catch{return null}}
async function look(code){code=String(code).replace(/\D/g,'');$('scCard').hidden=true;$('scBind').hidden=true;
if(!valid(code)){say(code.length<8?'Введите от 8 до 13 цифр штрихкода.':code.length>13?'Такие длинные коды не поддерживаются. Нужен штрихкод на 8, 12 или 13 цифр.':'Контрольная цифра не сходится. Проверьте, что код введён верно, или снимите его заново.');return}
const own=mine().find(x=>x[0]===code);if(own){card(own[1],Object.assign({},own[2],{own:1}),code);return}
const hit=cache().find(x=>x[0]===code);if(hit){card(hit[1],hit[2],code);return}
if(!navigator.onLine){say('Нет интернета, а этого штрихкода нет в сохранённых. Подключитесь к сети.');return}say('Ищем в Open Food Facts…');
try{let p=null;for(const c of variants(code)){p=await fetchOFF(c);if(p)break}let x=p?parse(p):null;
if(!x){say('Ищем в других базах…');x=await usda(code)}
if(!x){notFound(code,p);return}
SV(CK,[[code,x[0],x[1]]].concat(cache().filter(y=>y[0]!==code)).slice(0,200));card(x[0],x[1],code)}
catch{say('Не удалось связаться с базами. Проверьте интернет и повторите.')}}
/* привязка кода к продукту: из справочника, из интернета или новый */
$('scQ').oninput=()=>{const t=$('scQ').value.trim().toLowerCase(),l=$('scR');l.replaceChildren();if(t.length<2)return;
db.filter(x=>x[2]!=null&&x[0].toLowerCase().includes(t)).sort((a,b)=>b[0].toLowerCase().startsWith(t)-a[0].toLowerCase().startsWith(t)||a[0].length-b[0].length).slice(0,8).forEach(f=>{const b=el('button','',f[1]+' '+f[0]+' · '+fmt(f[2])+' ккал');b.type='button';b.onclick=()=>bind(curCode,f);l.append(b)})};
$('scQW').onclick=async()=>{const q=$('scQ').value.trim(),l=$('scR');if(q.length<2){say('Введите название хотя бы из 2 букв.');return}if(!navigator.onLine){say('Нет интернета.');return}say('Ищем по названию…');
try{const j=await(await fetch('https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=30&lc=ru&fields='+FIELDS+'&search_terms='+encodeURIComponent(q))).json(),seen=new Set();l.replaceChildren();
(j.products||[]).forEach(p=>{const x=parse(p);if(!x)return;const k=x[0][0].toLowerCase()+x[0][2];if(seen.has(k))return;seen.add(k);const b=el('button','',x[0][0]+' · '+fmt(x[0][2])+' ккал');b.type='button';b.onclick=()=>bind(curCode,x[0],x[1]);l.append(b)});
say(l.children.length?'Выберите продукт из списка.':'В интернете ничего не нашлось. Добавьте новый продукт.')}catch{say('Не удалось связаться с Open Food Facts.')}};
$('scNewB').onclick=()=>{$('scNew').hidden=false;$('nN').focus()};
$('nSave').onclick=()=>{const n=$('nN').value.trim(),k=Number($('nK').value),v=['nP','nF','nC'].map(i=>Number($(i).value||0));
if(!n||$('nK').value===''||!Number.isFinite(k)||k<0||k>950||v.some(x=>!Number.isFinite(x)||x<0)){say('Укажите название, калории на 100 г (до 950) и БЖУ: числа не меньше нуля.');return}bind(curCode,[n.slice(0,80),'🏷️',k,v[0],v[1],v[2]])};
/* свои штрихкоды: скачать и загрузить */
$('scExp').onclick=()=>{const a=el('a','');a.href=URL.createObjectURL(new Blob([JSON.stringify({v:1,items:mine()})],{type:'application/json'}));a.download='porciya-barcodes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
$('scImp').onclick=()=>$('scImpF').click();
$('scImpF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text()),ok=(j.items||[]).filter(x=>Array.isArray(x)&&valid(String(x[0]))&&Array.isArray(x[1])&&typeof x[1][0]==='string'&&x[1].length>=6&&x[1].slice(2,6).every(n=>Number.isFinite(n)&&n>=0)).map(x=>[String(x[0]),x[1].slice(0,7).map((v,i)=>i===0?v.slice(0,90):v),x[2]&&typeof x[2]==='object'?x[2]:{}]),have=new Set(ok.map(x=>x[0]));
SV(MK,ok.concat(mine().filter(x=>!have.has(x[0]))).slice(0,2000));cnt();say('Загружено штрихкодов: '+ok.length+'.')}catch{say('Не удалось прочитать файл. Нужен файл, скачанный из этого сканера.')}};
d.querySelector('form').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.preventDefault()});
$('scGo').onclick=()=>look($('scC').value);$('scC').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();look($('scC').value)}};
btn.onclick=()=>{$('scC').value='';$('scCard').hidden=true;say('Наведите камеру на штрихкод, снимите его на фото или введите цифры.');paintHist();cnt();d.showModal();if(!('BarcodeDetector' in window))loadZX().catch(()=>{})};
window.__scanLook=look;window.__scanValid=valid;
})();
