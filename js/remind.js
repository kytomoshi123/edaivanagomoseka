/* Напоминания: уведомления приходят, пока приложение открыто или браузер держит его в фоне. */
(()=>{
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},K='porciya.remind.v1';
const S=Object.assign({on:false,water:true,wEvery:2,meal:true,times:['09:00','14:00','19:30'],fired:{}},LS(K,{}));
const d=document.createElement('dialog');d.id='remind';
d.innerHTML='<form method="dialog"><h2>Напоминания</h2><label class="chk"><input type="checkbox" id="rOn"> Включить напоминания</label><label class="chk"><input type="checkbox" id="rW"> Пить воду каждые <input type="number" id="rWE" min="1" max="6" step="1"> ч, с 9:00 до 21:00</label><label class="chk"><input type="checkbox" id="rM"> Записывать еду в дневник</label><div class="hform"><label>Завтрак<input type="time" id="rT0"></label><label>Обед<input type="time" id="rT1"></label><label>Ужин<input type="time" id="rT2"></label></div><p class="help" id="rNote"></p><div class="scBtns"><button type="button" class="pill" id="rTest">Проверить уведомление</button><button class="pill">Готово</button></div><p class="help">Напоминания работают, пока приложение открыто или работает в фоне. На iPhone они доступны только в приложении, добавленном на экран «Домой» (iOS 16.4 и новее), и могут приходить с задержкой.</p></form>';document.body.append(d);
const ok=()=>'Notification' in window&&Notification.permission==='granted';
function notify(t,b,tag){const o={body:b,icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag},fb=()=>{try{new Notification(t,o)}catch{}};
if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(r=>r.showNotification(t,o)).catch(fb);else fb()}
function fill(){$('rOn').checked=S.on;$('rW').checked=S.water;$('rWE').value=S.wEvery;$('rM').checked=S.meal;S.times.forEach((t,i)=>$('rT'+i).value=t)}
function save(){S.water=$('rW').checked;S.wEvery=Math.min(6,Math.max(1,Math.round(Number($('rWE').value))||2));S.meal=$('rM').checked;S.times=[0,1,2].map(i=>$('rT'+i).value||S.times[i]);SV(K,S)}
d.addEventListener('change',async e=>{if(e.target.id==='rOn'){if(e.target.checked){let p='denied';try{p='Notification' in window?(Notification.permission==='default'?await Notification.requestPermission():Notification.permission):'denied'}catch{}
if(p!=='granted'){e.target.checked=false;S.on=false;$('rNote').textContent='Уведомления не разрешены. Разрешите их для этого сайта в настройках браузера или в настройках приложения.'}else{S.on=true;$('rNote').textContent='Напоминания включены.'}}else{S.on=false;$('rNote').textContent='Напоминания выключены.'}}save()});
d.addEventListener('input',save);
$('rTest').onclick=async()=>{if(!ok()&&'Notification' in window&&Notification.permission==='default'){try{await Notification.requestPermission()}catch{}}
if(ok()){notify('🔔 Порция','Так будут выглядеть напоминания.','test');$('rNote').textContent='Тестовое уведомление отправлено.'}else $('rNote').textContent='Сначала разрешите уведомления для этого сайта в настройках браузера.'};
function tick(){if(!S.on||!ok())return;const n=new Date(),day=localDay(n),m=n.getHours()*60+n.getMinutes();if(S.fired.day!==day)S.fired={day};const it=[];
if(S.water)for(let h=9;h<=21;h+=S.wEvery)it.push(['w'+h,h*60,'💧 Пора выпить воды','Стакан воды поддерживает энергию. Отметьте его в дневнике.']);
if(S.meal)S.times.forEach((t,i)=>{const[a,b]=t.split(':').map(Number);if(Number.isFinite(a)&&Number.isFinite(b))it.push(['m'+i,a*60+b,'📓 Запишите приём пищи','Добавьте '+['завтрак','обед','ужин'][i]+' в дневник.'])});
it.forEach(([id,at,t,b])=>{if(!S.fired[id]&&m>=at&&m-at<20){S.fired[id]=1;SV(K,S);notify(t,b,id)}})}
window.__remindTick=tick;setInterval(tick,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});tick();
const b=el('button','pill helpBtn','🔔');b.type='button';b.title='Напоминания';b.setAttribute('aria-label','Напоминания');b.onclick=()=>{fill();$('rNote').textContent=S.on&&!ok()?'Разрешение на уведомления снято в браузере.':'';d.showModal()};document.querySelector('header').append(b);
})();
