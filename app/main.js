import {companion} from './companion.js'
import {familyGuide} from './family.js'
import {liveGuide,playStream,weather} from './live.js'
import {refundGuide} from './refund.js'
import {booked} from './trip.js'
import {terminalGuide} from './terminal.js'
import {fieldNotes} from './quick-guide.js'
import {days,extras,resolvePlace,validStay,stays,stopsFor} from './trip.js'
import {TripMap} from './map.js'
import {icon} from './icons.js'

const $=id=>document.getElementById(id)
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const link=(url,label,sub='')=>'<a class="source-link" href="'+escape(url)+'" target="_blank" rel="noopener noreferrer"><span>'+escape(label)+(sub?'<small>'+escape(sub)+'</small>':'')+'</span>'+icon('link',16)+'</a>'
const button=(a,label,cl='quiet')=>'<button type="button" class="'+cl+'" data-action="'+a+'">'+label+'</button>'
const read=async name=>{const r=await fetch('./data/'+name+'.json');if(!r.ok)throw Error(name);return r.json()}
const load=(key,d)=>{try{return JSON.parse(localStorage.getItem('jfn6.'+key))??d}catch{return d}}
function save(key,v){try{localStorage.setItem('jfn6.'+key,JSON.stringify(v))}catch{notify('本機儲存空間不足，這次設定只保留在目前頁面。')}}
let timer
function notify(s){$('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>{$('notice').textContent=''},3800)}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
let map,docs,photos,sources,mapSources,offlineReady=false,worker=null,sceneId,day=0,tab='route',photoIndex=0,objectURL=null,audio=null
const overrides=load('hotels',{})
for(const id of stays)if(!overrides[id]?.name&&!overrides[id]?.address)delete overrides[id]
let hotels={...booked,...overrides},finished=new Set(load('finished',[])),rate=Number(load('rate',1))||1,choice=''
const getScene=()=>docs.get(String(sceneId))
const current=()=>days[day]
const isHotel=id=>stays.includes(id)
const sceneTitle=s=>isHotel(s.id)&&hotels[s.id]?.name?hotels[s.id].name+'・入住':s.name
const keyFor=id=>current().stages.find(i=>String(i)===String(id))
const mapQuery=s=>{const p=resolvePlace(s.place,hotels);if(s.place==='train')return '';if(isHotel(s.place))return hotels[s.place]?.address||hotels[s.place]?.name||'';if(s.place==='shuttle')return 'エンゼルグランディア越後湯沢駅西口駅前案内所';if(s.place==='gyu')return '';return p.coord?.slice().reverse().join(',')||''}
const trip=companion({state:()=>({day,hotels}),load,save,modal,link,close,chooseDay})
const family=familyGuide({trip,state:()=>({day,sceneId,photos,hotels,tab}),modal,escape,link,load,save,stopAudio,close,notify})
function release(){if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}stopAudio()}
function stopAudio(){if(audio){audio.pause();audio=null}window.speechSynthesis?.cancel()}
function modal(title,html){stopAudio();$('dialog-title').textContent=title;$('dialog-body').innerHTML=html;if(!$('dialog').open)$('dialog').showModal();$('dialog').scrollTop=0}
function close(){if($('dialog').open)$('dialog').close()}
$('dialog-close').onclick=close
$('dialog').onclick=e=>{if(e.target===$('dialog')){const b=$('dialog').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}}
$('dialog').addEventListener('close',()=>{if($('dialog-body').querySelector('.family')){
  stopAudio()
  const start=$('pane').querySelector('.family-start')
  if(start)start.outerHTML=family.entry(tab==='scene')
  $('dialog-body').replaceChildren()
 }if($('live-guide')){$('dialog-body').replaceChildren();window.speechSynthesis?.cancel()}if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}})
function status(){const online=navigator.onLine;$('network').classList.toggle('off',!online);$('net-label').textContent=online?(offlineReady?'離線包就緒':'連線中'):(offlineReady?'離線使用中':'已離線');$('map-credit').textContent=map?.kind==='satellite'?'NASA · 地理院タイル · © Axelspace':'© OpenStreetMap · 地理院タイル'}
function daysBar(){
 $('days').innerHTML=days.map((d,i)=>'<button class="day" data-day="'+i+'" aria-pressed="'+(day===i)+'" aria-label="'+d.date+' 星期'+d.weekday+'"><span class="date">'+d.date+'</span><span>'+d.weekday+'</span></button>').join('')
 $('day-chip').textContent='DAY 0'+(day+1);$('map-summary').textContent=current().title
}
function chooseDay(i){release();day=i;sceneId=current().stages[0];photoIndex=0;choice='';tab='route';setExpanded(true);save('day',day);save('scene',sceneId);daysBar();render();map.setScene(day,null,hotels,'day')}
function setExpanded(on){$('sheet').classList.toggle('collapsed',!on);$('collapse').setAttribute('aria-expanded',String(on));$('collapse').setAttribute('aria-label',on?'收合操作面板':'展開操作面板')}
function showTab(t){release();tab=t;setExpanded(true);$('sheet').classList.toggle('extended',t==='scene');render();if(t==='scene')map.setScene(day,getScene().place,hotels,'place')}
function navigate(id,zoom=true){
 const record=docs.get(String(id));if(!record)return
 if(current().date!==record.day){day=days.findIndex(d=>d.date===record.day);save('day',day);daysBar()}
 release();sceneId=record.id;choice='';photoIndex=0;tab='scene';save('scene',sceneId);setExpanded(true);$('sheet').classList.add('extended');close();render();map.setScene(day,record.place,hotels,zoom?'place':'keep')
}
function pickPlace(id){
 if(Array.isArray(id)){modal('選擇附近地標','<div class="panel-list">'+id.map(k=>'<button data-place="'+escape(k)+'">'+icon(resolvePlace(k,hotels).icon)+'<span>'+escape(resolvePlace(k,hotels).name)+'</span></button>').join('')+'</div>');return}
 if((day===4&&id==='stay19')||(day===1&&id==='stay16'))return family.run('go-0')
 if(day===4&&id==='keisei')return family.run('go-1')
 if(day===3&&id==='shuttle')return family.run('go-1')
 if(day===4&&['tawara','metro'].includes(id))return family.run(id==='tawara'?'go-0':'go-1')
 if(day===3&&id==='tawara')return family.run('go-7')
 let list=current().stages.map(i=>docs.get(String(i))).filter(s=>s.place===id)
 if(!list.length)list=[...docs.values()].filter(s=>s.place===id)
 if(id==='asakusa')list=[docs.get('24')]
 if(!list.length){if(isHotel(id))return hotelForm(id);return}
 if(list.length===1)return navigate(list[0].id)
 modal(resolvePlace(id,hotels).name,sceneList(list))
}
function sceneList(list){return '<div class="panel-list">'+list.map(s=>'<button data-go="'+escape(s.id)+'">'+icon(finished.has(String(s.id))?'check':'pin',17)+'<span><strong>'+escape(sceneTitle(s))+'</strong><small class="fine"> '+escape(s.floor)+'</small></span></button>').join('')+'</div>'}
function quickGuide(){
 const cards=fieldNotes[day].map(([id,title,note])=>
  '<button class="field-stop" data-go="'+id+'"><strong>'+escape(title)+icon('next',16)+'</strong>'+escape(note)+'</button>')
 return '<section class="field-guide"><h3 class="section-title">今日隨身指引</h3>'+cards.join('')+'</section>'
}
function routePane(){
 const d=current(),count=d.stages.filter(id=>finished.has(String(id))).length,first=d.stages.find(i=>!finished.has(String(i)))??d.stages[0]
 const p=d.photo&&photos[d.photo]
 return '<div class="hero-route"><div><p class="eyebrow">2027 · 01.'+(16+day)+' / 星期'+d.weekday+'</p><h2>'+d.title+'</h2><p class="subtitle">'+d.sub+'</p></div>'+(p?'<button class="photo-stamp" data-photo="'+d.photo+'" aria-label="檢視照片與出處"><img src="'+p.file+'" alt="'+escape(p.title)+'"></button>':'<span class="stop-icon">'+icon('mountain',26)+'</span>')+'</div>'+
 trip.panel()+family.entry()+'<button class="quiet route-start" data-go="'+first+'"><span>'+icon('compass')+(count?'繼續看詳細場景':'查看詳細場景')+'</span><span>'+count+' / '+d.stages.length+icon('next',15)+'</span></button><p class="small-lead">'+d.lead+'</p>'+(day>=3?button('refund',day===4?'託運前必看 · 成田退稅流程':'購物前必看 · 免稅新制','quiet full'):'')+button('live',icon('photo',17)+' 沿途直播與天氣','quiet full')+hotelInfo(['stay16','stay16',null,'stay19','stay19'][day])+quickGuide()+'<h3 class="section-title">今日停靠</h3><ol class="stop-list">'+stopsFor(d,hotels).map(id=>{const p=resolvePlace(id,hotels);return '<li><button data-place="'+id+'"><span class="stop-icon">'+icon(p.icon,19)+'</span><span><strong>'+escape(p.name)+'</strong><small>'+escape(p.detail)+'</small></span><span class="end">'+icon('next',16)+'</span></button></li>'}).join('')+'</ol><div class="row-actions">'+button('scene-index','所有操作場景')+button('overview','五天總覽')+'</div>'
}
const variants={
 1:[['A 大廳','看 A 區出口上方的 Railway 標誌，依「A → B1」官方照片搭電梯或手扶梯。'],['B 大廳','從 B 區跟 Railway 指標下 B1，再和 A 區動線會合。']],
 3:[['現場買票','確認買的是包含基本車資與指定席的票種。'],['已有兌換券','先看憑證標示的兌換處與條碼，交由窗口配位。']],
 8:[['尚未購票','選購指定席、出發日、起訖站與兩大兩小。'],['已有預約','依購票信使用領票或已綁定的交通 IC 卡。']],
 28:[['使用手機','在 T2 出發 3F 安檢前連接 Customs_WiFi_For_TaxRefund（密碼 jcustoms），再開啟 Visit Japan Web。'],['使用機台','在現場免稅機台依畫面讀取購物者護照，保留全部商品供查驗。']],
 29:[['綠色結果','此購物者的海關確認已完成，接著依店家退款方式辦理。'],['紅色結果','先帶護照及商品到指定海關查驗處，完成後再託運。']],
 30:[['現金退款','先核對退款業者。T2 主樓 3F 安檢前及安檢後的 CASH JAPAN 支援名單不同，請在過安檢前確認領款地點。'],['信用卡等非現金','依商家或業者的購物紀錄完成線上程序，保留憑據。']]
}
function floorGuide(s){
 return s.place==='nrt'?terminalGuide(s.day==='1/20',photos):''
}
function hotelInfo(id){
 const h=hotels[id]
 if(!h)return ''
 return '<aside class="field-note hotel-info"><strong>'+escape(h.name)+'</strong>'+escape(h.address)+
 (h.hours?'<br>'+h.hours+'<p>'+h.access+'</p><a href="tel:'+h.phone+'">撥打飯店 '+h.phone+'</a>'+link(h.url,'飯店官網（需連網）'):'')+'</aside>'
}
function sourceCards(s){return floorGuide(s)+s.refs.map(id=>{const d=sources[id];return '<div>'+link(d.url,d.label,d.publisher+' · '+d.kind)+'<p class="fine">'+escape(d.look)+'</p>'+(d.originals?.length?'<details><summary>官方原圖需連網（'+d.originals.length+'）</summary><div>'+d.originals.map(x=>link(x.url,x.title,x.context)).join('')+'<p class="fine">原站未列攝影時間或轉載授權；請在線上原站查看。</p></div></details>':'')+'</div>'}).join('')}
function gallery(s){
 if(!s.photos.length)return ''
 const key=s.photos[Math.min(photoIndex,s.photos.length-1)],p=photos[key]
 return '<figure class="scene-photo"><button class="photo-btn" data-photo="'+key+'"><img src="'+p.file+'" alt="'+escape(p.title)+'"><span class="zoom-caption">放大與出處</span></button><figcaption>'+escape(p.title)+' · '+p.taken+' · '+escape(p.author.split(' This photo')[0])+'</figcaption></figure>'+(s.photos.length>1?'<div class="photo-tabs">'+s.photos.map((id,i)=>'<button class="pill" data-index="'+i+'" aria-pressed="'+(i===photoIndex)+'">'+(i+1)+' · '+escape(photos[id].title.split('・').at(-1))+'</button>').join('')+'</div>':'')
}
const extraPhrases=await read('extra-phrases')
function phraseButtons(ids){
 const keys=new Set(ids.map(String))
 return extraPhrases.map(([targets,zh,jp],i)=>targets==='all'||targets.split(' ').some(id=>keys.has(id))?
 '<button class="quiet phrase-line" data-extra="'+i+'"><strong>▷ '+escape(zh)+'</strong><span lang="ja">'+escape(jp)+'</span></button>':'').join('')
}
const heightControl=$('map-height')
function applyHeight(value){heightControl.value=value;document.body.dataset.mapHeight=value}
applyHeight(load('mapHeight','small'))
heightControl.onchange=()=>{applyHeight(heightControl.value);save('mapHeight',heightControl.value);setExpanded(true)}
function scenePane(){
 const s=getScene(),d=current(),i=d.stages.indexOf(s.id),opts=variants[s.id],q=mapQuery(s)
 return '<div class="subline"><span class="eyebrow">DAY 0'+(day+1)+' · '+(i+1)+' / '+d.stages.length+'</span>'+button('scene-index','換場景','index-btn')+'</div><h2>'+escape(sceneTitle(s))+'</h2><div class="floor">'+icon('pin',16)+escape(s.floor)+'</div><p class="sign">'+escape(s.sign)+'</p>'+
 family.entry(true)+trip.panel()+(opts?'<div class="choices">'+opts.map(([title],j)=>'<button class="pill" data-choice="'+j+'" aria-pressed="'+(choice===String(j))+'">'+title+'</button>').join('')+'</div>'+(choice!==''?'<p class="tool-copy">'+opts[Number(choice)][1]+'</p>':''):'')+
 fieldNotes[day].filter(([id])=>id===s.id).map(([,title,note])=>'<aside class="field-note"><strong>'+escape(title)+'</strong>'+escape(note)+'</aside>').join('')+
 ([21,25,26,27,28,29,30,31,32].includes(s.id)?button('refund','退稅新制 · 查看完整流程','quiet full'):'')+
 hotelInfo(s.id)+(s.place==='nrt'?button('sources','查看離線樓層動線','quiet full'):'')+
 gallery(s)+(s.photos.length?'':'<div class="row-actions">'+(s.refs.length?button('sources',icon('photo',17)+' 原站圖文（需連網）'):'')+(isHotel(s.id)?button('hotel-'+s.id,'設定當晚住宿'):'')+'</div>')+
 '<ol class="guide-steps">'+s.steps.map((step,n)=>'<li><span class="num">'+(n+1)+'</span><span>'+escape(step)+'</span></li>').join('')+'</ol>'+
 '<div class="jp-card"><p class="jp" lang="ja">'+escape(s.jp)+'</p><p class="fine">'+escape(s.zh)+'</p><div class="row-actions">'+button('speak',icon('sound',17)+' 播放日文')+button('copy','複製日文')+'</div></div>'+
 '<details><summary>更多現場日文</summary>'+phraseButtons([s.id])+'</details>'+
 '<details><summary>走錯、延誤或畫面不同時</summary><p>'+escape(s.recovery)+'</p></details>'+
 '<div class="row-actions">'+button('camera',icon('camera',17)+' 現場拍照')+(s.refs.length?button('sources','來源與樓層圖'):'')+(q?link('https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(q),'開啟地圖導航'):'')+'</div>'+
 '<div class="switches"><button class="quiet" data-action="prev" '+(i===0?'disabled':'')+'>上個場景</button>'+button('next',i===d.stages.length-1?'完成本日':'完成並繼續','cta')+'</div>'
}
function toolsPane(){
 const item=(a,ico,name,note)=>button(a,'<span class="stop-icon">'+icon(ico)+'</span><span><strong>'+name+'</strong><small>'+escape(note)+'</small></span><span class="end">'+icon('next',16)+'</span>','tool-link')
 return '<p class="eyebrow">2027 · 01.16 — 01.20</p><h2>旅途工具</h2>'+
 item('meal','meal','餐廳評價與價格','依所選日期查看用餐建議、候位和外帶')+item('jr','train','JR 購票與班次','去回程用餐時間、接駁與訂票入口')+item('plan','train','今日時間與備案','轉車、午餐、玩雪和回程安排')+item('check','check','行前與每日清單','兩位大人分別準備，可在本機勾選')+item('rest','bed','孩子累了怎麼辦','減少步行、提早休息或先回飯店')+item('live','photo','沿途直播與天氣','依日期查看公開鏡頭、天氣與交通資訊')+
 item('refund','bag','日本退稅新制','購物登記、海關確認與退款 · 離線可讀')+
 item('hotel-stay16','bed','1/16 東京住宿',hotels.stay16?.name||'第一晚・尚待設定')+item('hotel-stay19','bed','1/19 東京住宿',hotels.stay19?.name||'最後一晚・尚待設定')+
 item('offline','offline','離線資料',offlineReady?'已保存地圖、實景與日文音檔':'檢查下載狀態')+item('camera','camera','現場拍照對照','車票、售票機、菜單或站內指標')+item('phrases','sound','日文語音','依今天的場景播放或複製')+item('overview','route','五天路線總覽','顯示全部地標與交通路段')+item('credits','layers','地圖與授權','底圖、衛星影像、鐵路與地形資料')
}
function render(reset=true){
 save('resumeScene',tab==='scene')
 $('sheet').classList.toggle('extended',tab==='scene')
 for(const el of document.querySelectorAll('[data-tab]'))el.setAttribute('aria-pressed',String(el.dataset.tab===tab))
 const pane=$('pane'),scroll=pane.scrollTop;pane.innerHTML=tab==='route'?routePane():tab==='scene'?scenePane():toolsPane();pane.scrollTop=reset?0:scroll
}
function photoModal(key){const p=photos[key];modal(p.title,'<img class="big-photo" src="'+p.file+'" alt="'+escape(p.title)+'"><dl class="credits">'+[['地點',p.place],['樓層',p.floor],['朝向',p.direction],['設備或地標',p.equipment],['拍攝',p.taken+' '+p.clock+' · '+p.timeBasis],['作者',p.author],['說明',p.note],['影像處理',p.change]].map(([k,v])=>'<dt>'+k+'</dt><dd>'+escape(v)+'</dd>').join('')+'</dl>'+link(p.original,'原始照片',p.originalTitle)+link(p.licenseUrl,p.license,'素材授權'))}
function hotelForm(id){const h=hotels[id]||{},v=(k)=>escape(h[k]||'');modal((id==='stay16'?'1/16':'1/19')+' 東京住宿','<form id="hotel-form" data-id="'+id+'"><label class="field">飯店名稱<input name="name" maxlength="100" value="'+v('name')+'"></label><label class="field">訂房地址<input name="address" maxlength="250" value="'+v('address')+'"></label><p class="fine">地址可直接導航。若要加到地圖，再填座標；修改只存於這台裝置。清空所有欄位後儲存可恢復預訂飯店。</p><div class="coords"><label class="field">緯度（選填）<input name="lat" inputmode="decimal" value="'+escape(h.coord?.[1])+'"></label><label class="field">經度（選填）<input name="lon" inputmode="decimal" value="'+escape(h.coord?.[0])+'"></label></div><p class="error" role="status" id="form-error"></p><button class="cta full" type="submit">儲存這晚住宿</button></form>');$('hotel-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);try{const next=validStay(...['name','address','lat','lon'].map(k=>f.get(k)));if(next.address!==h.address&&next.coord&&String(next.coord)===String(h.coord))next.coord=null;if(!next.name&&!next.address||JSON.stringify(next)===JSON.stringify({name:booked[id].name,address:booked[id].address,coord:booked[id].coord}))delete overrides[id];else overrides[id]=next;hotels={...booked,...overrides};save('hotels',overrides);close();render();map.setScene(day,getScene().place,hotels,'day');notify('當晚住宿設定已儲存。')}catch(err){$('form-error').textContent=err.message}}}
async function speak(id=sceneId){const s=docs.get(String(id));stopAudio();audio=new Audio('./assets/audio/'+s.id+'.mp3');audio.playbackRate=rate
 try{await audio.play();notify(rate<1?'正在慢速播放日文。':'正在播放日文。')}catch{if(window.speechSynthesis){const utter=new SpeechSynthesisUtterance(s.jp);utter.lang='ja-JP';utter.rate=rate;utter.onerror=()=>notify('此裝置目前無法播放，可直接出示日文文字。');speechSynthesis.speak(utter)}else notify('無法播放，請出示或複製日文。')}}
async function copy(t){try{await navigator.clipboard.writeText(t);notify('已複製。')}catch{modal('長按複製','<p class="tool-copy">'+escape(t)+'</p>')}}
function camera(){const s=getScene();modal('現場拍照對照','<p class="tool-copy">目前場景：'+escape(sceneTitle(s))+'。對照「'+escape(s.sign)+'」與操作步驟。</p><label class="field">拍照或從相簿選圖<input id="camera-file" type="file" accept="image/*" capture="environment"></label><img id="local-photo" class="helper-photo" alt="本機選取的照片" hidden><p id="camera-status" class="fine">照片留在本機。若需要文字辨識，可自行將照片附到 ChatGPT，請先遮蔽護照及付款資料。</p><div class="row-actions">'+button('prompt','複製辨識問題')+link('https://chatgpt.com/','開啟 ChatGPT')+'</div><p class="warn">'+escape(s.recovery)+'</p>');$('camera-file').onchange=e=>{const file=e.target.files[0];if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}const img=$('local-photo');img.hidden=true;if(!file)return;if(!file.type.startsWith('image/')){$('camera-status').textContent='請選取圖片。';return}objectURL=URL.createObjectURL(file);img.onload=()=>{img.hidden=false;$('camera-status').textContent='照片已在本機開啟，可比對現場標誌。'};img.onerror=()=>{$('camera-status').textContent='這個圖片格式無法顯示，可改選 JPEG 或 PNG。'};img.src=objectURL}}
function offline(){modal('離線資料','<p class="tool-copy">'+(offlineReady?'離線包已儲存在這個瀏覽器。可關閉網路後重新開啟此網址。':'第一次需連網下載。請等此處顯示「離線包就緒」再關閉網路。')+'</p><p>兩位大人各用自己的手機開啟，若要加到 iPhone 主畫面，請從主畫面再開一次。等顯示就緒，開飛航模式重開，試點每日時間表及求助卡，再恢復連線。瀏覽器清除資料後須重新下載。</p><p class="fine">已納入餐廳比較、JR 班次、家庭時間表、行前與每日清單、五天逐步帶路、日文求助卡、接駁時刻、20 張隨身指引、32 個實景場景、15 張照片、60 段日文語音、區域衛星圖與地形。成田 T2 樓層動線可離線查看。官方原站、精細連網圖磚及外部導航需要連線。</p>'+button('retry-offline','檢查離線包','quiet full'))}
function phrases(){modal('今日可播放的日文','<label class="field">播放速度<select id="rate"><option value="1">正常</option><option value="0.75">慢速</option></select></label><div class="panel-list">'+current().stages.map(id=>{const s=docs.get(String(id));return '<button data-sound="'+s.id+'">'+icon('sound',18)+'<span><strong>'+escape(sceneTitle(s))+'</strong><br><span lang="ja">'+escape(s.jp)+'</span></span></button>'}).join('')+phraseButtons(current().stages)+'</div>');$('rate').value=String(rate);$('rate').onchange=e=>{rate=Number(e.target.value);save('rate',rate);if(audio)audio.playbackRate=rate}}
function credits(){modal('圖資與授權',mapSources.map(x=>link(x.url,x.name,x.source)+'<p class="fine">'+escape(x.note)+'</p>').join('')+link('https://open-jtalk.sp.nitech.ac.jp/','日文語音・Open JTalk','HTS Voice “NIT ATR503 M001” · Nagoya Institute of Technology / Tokyo Institute of Technology · CC BY 3.0')+link('https://creativecommons.org/licenses/by/3.0/','語音授權')+'<p class="fine">每張實拍的作者、拍攝日期、授權及原始頁面位於「放大與出處」。</p>')}
async function prepare(){
 if(!('serviceWorker' in navigator)){notify('這個瀏覽器無法安裝離線包。');return}
 try{const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});worker=reg
 const fail=w=>w?.addEventListener('statechange',()=>{if(w.state==='redundant'&&!offlineReady)notify('離線包下載中斷，連網後可重新檢查。')});fail(reg.installing);reg.addEventListener('updatefound',()=>fail(reg.installing))
 navigator.serviceWorker.oncontrollerchange=()=>checkPack(navigator.serviceWorker.controller)
 const ready=await navigator.serviceWorker.ready
 checkPack(ready.active)
 }catch{notify('離線包暫時無法儲存，可連網後重試。')}
}
function checkPack(active){
 const ch=new MessageChannel();ch.port1.onmessage=e=>{offlineReady=e.data?.ready===true;status();if(tab==='tools')render(false);if($('dialog').open&&$('dialog-title').textContent==='離線資料')offline()};active?.postMessage({type:'check'},[ch.port2])
}
function action(a){
 const s=getScene(),seq=current().stages,i=seq.indexOf(sceneId)
 if(a.startsWith('hotel-'))return hotelForm(a.slice(6))
 switch(a){
 case 'meal':case 'jr':case 'plan':case 'check':case 'rest':return trip.run(a)
 case 'overview':close();setExpanded(false);map.fit(true);$('map-summary').textContent='五天全程';notify('已顯示五天路線。點選地標可開啟場景。');break
 case 'scene-index':modal(current().date+' 操作場景',sceneList(seq.map(i=>docs.get(String(i)))));break
 case 'prev':if(i>0)navigate(seq[i-1]);break
 case 'next':finished.add(String(sceneId));save('finished',[...finished]);if(i<seq.length-1)navigate(seq[i+1]);else{showTab('route');map.fit();notify('本日導覽已完成。')}break
 case 'speak':speak();break
 case 'copy':copy(s.jp);break
 case 'camera':camera();break
 case 'prompt':copy('我在'+sceneTitle(s)+'。現場要找「'+s.sign+'」。請根據稍後附上的照片辨識可見日文、方向與下一步操作。看不清楚的按鈕請標為無法確認。我的目標：'+s.action);break
 case 'sources':modal('實景與樓層圖',sourceCards(s));break
 case 'phrases':phrases();break
 case 'credits':credits();break
 case 'live':modal('沿途直播與天氣',liveGuide(day,link));break
 case 'weather':weather(day);break
 case 'read-weather':{
  if(!window.speechSynthesis){notify('此裝置不支援朗讀。');break}
  stopAudio()
  const voice=new SpeechSynthesisUtterance($('conditions').textContent.replaceAll('°C','度').replaceAll(' mm','毫米').replaceAll(' cm','公分'))
  voice.lang='zh-TW';voice.onerror=()=>notify('無法朗讀，請查看文字。');speechSynthesis.speak(voice);break
 }
 case 'refund':modal('日本退稅新制 · 五步驟',refundGuide(link));break
 case 'offline':offline();break
 case 'retry-offline':if(worker)worker.update().catch(()=>{});prepare();notify(offlineReady?'目前裝置已有離線包。':'正在檢查離線資料。');break
 }}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!map)return
 if(b.dataset.trip)return trip.run(b.dataset.trip)
 if(b.dataset.family)return family.run(b.dataset.family)
 if('day' in b.dataset)return chooseDay(+b.dataset.day)
 if(b.dataset.tab)return showTab(b.dataset.tab)
 if(b.dataset.go)return navigate(b.dataset.go)
 if(b.dataset.place)return pickPlace(b.dataset.place)
 if(b.dataset.stream)return playStream(b)
 if(b.dataset.photo)return photoModal(b.dataset.photo)
 if(b.dataset.extra!==undefined){
  const i=Number(b.dataset.extra),jp=extraPhrases[i][2];stopAudio()
  audio=new Audio('./assets/audio/extra-'+i+'.mp3');audio.playbackRate=rate
  audio.play().catch(()=>notify('音訊未能播放，可出示日文文字。'));return
 }
 if(b.dataset.sound)return speak(b.dataset.sound)
 if('index' in b.dataset){photoIndex=+b.dataset.index;render(false);return}
 if('choice' in b.dataset){choice=b.dataset.choice;if(sceneId===1)photoIndex=+choice;render(false);return}
 if(b.dataset.action)return action(b.dataset.action)
})
async function init(){
 const [sc,p,so,areas,tracks,creditsData]=await Promise.all(['scenes-v6','photos-v6','sources-v6','maps-v6','tracks-v6','map-sources'].map(read))
 docs=new Map([...sc,...extras].map(s=>[String(s.id),s]));photos=p;sources=so;mapSources=creditsData
 const saved=Number(load('day',0));day=Number.isInteger(saved)&&saved>=0&&saved<5?saved:0;sceneId=keyFor(load('scene',null))??current().stages[0]
 map=new TripMap(areas,tracks,pickPlace,notify);daysBar()
 if(load('resumeScene',false))navigate(sceneId)
 else {render();map.setScene(day,null,hotels,'day')}
 status()
 $('fit').onclick=()=>{map.fit();$('map-summary').textContent=current().title}
 $('zoom-in').onclick=()=>map.zoom(1);$('zoom-out').onclick=()=>map.zoom(-1);$('locate').onclick=()=>map.position()
 $('map-credit').onclick=credits;$('network').onclick=offline
 $('layer').onclick=()=>{map.setLayer(map.kind==='street'?'satellite':'street');$('layer-label').textContent=map.kind==='street'?'衛星':'街道';$('layer').classList.toggle('chosen',map.kind==='satellite');status()}
 $('tilt').onclick=()=>map.tilt();$('map-region').addEventListener('viewchange',()=>{$('tilt').setAttribute('aria-pressed',String(!!map.gl));$('tilt').textContent=map.gl?'2D 平面':'3D 地形'})
 $('collapse').onclick=()=>setExpanded($('sheet').classList.contains('collapsed'))
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)trip.refresh()})
 for(const type of ['online','offline'])window.addEventListener(type,()=>{map.network();status();if($('dialog').open&&$('live-guide'))action('live')})
 document.addEventListener('error',e=>{const img=e.target;if(img?.closest?.('.scene-photo')&&img.tagName==='IMG'){const frame=img.closest('figure');frame.querySelector('figcaption').textContent='圖片讀取失敗。點選「來源與樓層圖」查看原站。'}},true)
 prepare()
}
init().catch(e=>{console.error('Navigator startup:',e);$('pane').innerHTML='<p role="alert">行程資料載入失敗。請確認連線後再重試。</p><button class="quiet" onclick="location.reload()">重新開啟</button>'})
