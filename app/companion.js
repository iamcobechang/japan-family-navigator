import {labels,menus,mealGuide,mealDecision,railGuide} from './meals.js'
import {busTimes,refs} from './waypoints.js'
import {trains,defaults,compute,todayJP,laterForLunch} from './timing.js'
import {icon} from './icons.js'
const tasks=[
 ['出發前',['四本護照效期、姓名與機票一致','核對三間飯店的日期、人數、地址及入住期限','存好機票、訂房、保險及求助電話，兩位大人各留一份','確認入境申報方式。用 Visit Japan Web 時，逐人確認能顯示入境 QR 碼','確認兩段新幹線指定席、領票方式及兩段京成購票安排','兩支手機試過離線重開，備妥網路、充電線、日圓與付款卡','孩子各帶一張聯絡卡，練習停在安全處找站員','安排清晨去桃園及晚間返家交通，確認行李放得下']],
 ['1/16 飛東京',['出門前點齊四人、護照、行李與常用藥','華航報到後核對行李條、四張登機證、登機時間及登機門','出成田海關前清點行李，連上網路','入住後先整理明早車票，再決定晚餐']],
 ['1/17 進雪國',['確認 JR 票面、取票方式及四人座位','上車前把外套、手套、防滑鞋放在隨手可拿的地方','入住確認兩晚早晚餐、場次及退房接駁']],
 ['1/18 玩雪',['確認玩雪區、纜車運行和 11:30 接駁，準備外出防滑鞋','帶防水手套、帽子、替換襪和乾衣、裝濕衣的袋子','回原店還雪具，核對收據、房卡和餐券']],
 ['1/19 回東京',['床邊、插座、浴室、冰箱及寄物處都檢查過','退房結清，候車前核對回程新幹線','若有寄物，已拍下位置並在離開前取回','回房按每位購物者分開退稅品與收據']],
 ['1/20 回台灣',['護照、登機資料、退稅品、行李都在身邊','確認空港第2ビル下車，核對華航航廈','有退稅品者已完成海關確認，再交運行李','已確認退款方式、安檢、登機門和登機時間','抵達桃園後全員及每件行李都到齊']]
]
const airport='https://www.narita-airport.jp/zh-tc/flight/airline-search/cal/'
const vjw='https://services.digital.go.jp/zh-cmn-hant/visit-japan-web/'
const btn=(a,title,style='quiet')=>'<button class="'+style+'" data-trip="'+a+'">'+title+'</button>'
const walk=(i,title)=>'<button class="cta full" data-family="go-'+i+'">'+title+'</button>'
const jp=t=>'<p class="show-jp" lang="ja">'+t+'</p>'
const row=(t,label)=>'<li><time>'+t+'</time><span>'+label+'</span></li>'
const line=(...items)=>'<ol class="rail-time">'+items.map(a=>row(...a)).join('')+'</ol>'
const guide=(title,text)=>'<details><summary>'+title+'</summary><p>'+text+'</p></details>'
const food=d=>btn('meal',icon('meal',18)+labels[d]+' · 評價與價格')
const select=(id,label,options,value)=>'<label class="field">'+label+'<select id="'+id+'">'+options.map(([v,l])=>'<option value="'+v+'" '+(value===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'
const time=(id,label,value)=>'<label class="field">'+label+'<input type="time" id="'+id+'" value="'+value+'"></label>'
const intro=['出門、桃園報到與入境','上野午餐與新幹線','玩雪、外帶午餐與纜車','接駁、午餐與回東京','退房、午餐與回機場']
export function companion({state,load,save,modal,link,close,chooseDay}){
 const prefs=menus.map((list,d)=>load('meal-'+d,''))
 const inputs={}
 const checked=new Set(load('packing-1',[]))
 const settings={}
 for(const d of [1,3,4]){
  const v=load((d===1?'ticket-clock-':'clock-')+d,{})
  settings[d]=compute(d,v)&& (d!==3||busTimes[3].split(' ').includes(v.start))?v:{...defaults[d]}
 }
 const count=n=>tasks[n][1].filter((_,i)=>checked.has(n+'-'+i)).length
 const progress=n=>count(n)+' / '+tasks[n][1].length
 function headline(d){
  if(!defaults[d])return d===0?'06:30 到桃園 · 09:30 起飛':'11:30 接駁 → 14:00 纜車 → 16:30 回程'
  const s=settings[d],r=compute(d,s)
  return s.train+' '+['','上野發車','','湯澤發車','京成上野發車'][d]+' · '+(r.room<0?'時間不足':r.leave+' 前離席')
 }
 function panel(){
  const {day:d}=state(),today=todayJP()
  const choice=menus[d].find(m=>m.id===prefs[d])
  return '<div id="trip-panel">'+(today>=0&&today!==d?btn('today','切回日本今天 1/'+(16+today),'quiet full'):'')+
   '<button data-trip="plan" class="daily-plan">'+icon(['plane','train','mountain','bus','plane'][d],23)+'<span><small>'+intro[d]+' · 規劃</small><strong>'+headline(d)+'</strong></span><b>查看</b></button>'+
   '<div class="trip-pair meal-links">'+btn('meal',icon('meal',17)+labels[d])+btn('jr',icon('train',17)+'JR 購票與班次')+'</div>'+
   ([0,1,3].includes(d)?btn(d===3?'ticket3':'ticket1',icon('train',17)+(d===3?' 1/19 回程 · ':' 1/17 去程 · ')+(load('jr-issued-'+(d===3?3:1),false)?'已取票 ✓':d===3?'核對預約與取票':'JR 取票指南與 QR'),'quiet full'):'')+
   (d===0?link('https://www.google.com/maps/dir/?api=1&destination=牛繁上野広小路店+上野4-4-5&travelmode=walking','牛角未開或客滿 → 導航去牛繁 3F'):d===2?link('https://www.yuzawakogen.com/info-today/','湯澤高原 · 查今日纜車運行'):'')+
   (choice?'<p class="picked-place">當天首選 · '+choice.name+'</p>':'')+
   '<div class="trip-pair">'+btn('check',icon('check',17)+(d===0?'行前清單 ':'今日清單 ')+progress(d===0?0:d+1))+btn('rest','孩子累了怎麼辦')+'</div></div>'
 }
 function refresh(){
  const el=document.getElementById('trip-panel')
  if(el)el.outerHTML=panel()
 }
 function open(title,body){
  modal(title,'<article class="companion">'+body+'</article>')
 }
 let navigationDay=0
 function checklist(n){
  navigationDay=Math.max(0,n-1)
  const section=j=>'<section class="task-list"><h3>'+tasks[j][0]+'<span id="count-'+j+'">'+progress(j)+'</span></h3>'+
   tasks[j][1].map((t,i)=>'<label><input type="checkbox" value="'+j+'-'+i+'" '+(checked.has(j+'-'+i)?'checked':'')+'><span>'+t+'</span></label>').join('')+'</section>'
  open('四人出門清單','<p class="fine">勾選只留在這台裝置。請把訂單和護照資料留在自己的手機。</p>'+
   '<div class="check-tabs">'+tasks.map(([t],i)=>btn('check-'+i,i?t.split(' ')[0]:'行前',i===n?'cta':'quiet')).join('')+'</div>'+
   section(n)+(n===0?link(vjw,'Visit Japan Web 官方入口')+'<button class="quiet full" data-family="em-2">練習孩子求助卡</button>':n===5?'<button class="quiet full" data-action="refund">退稅流程</button>':'')+
   btn(n===0?'check-1':'date',n===0?'接著看 1/16 出門清單':'查看 1/'+(15+n)+' 路線','cta full'))
  document.querySelector('.task-list').onchange=e=>{
   const x=e.target
   if(x.checked)checked.add(x.value);else checked.delete(x.value)
   save('packing-1',[...checked])
   document.getElementById('count-'+n).textContent=progress(n)
   refresh()
  }
 }
 function rest(){
  const {day:d,hotels}=state()
  const [title,body,action]=[
   ['今晚只要順利入住','出關後先喝水、上廁所，再買四人能一起坐的車票。若晚到，先聯絡飯店確認入住期限。晚餐買回房間吃也可以。',walk(5,'開啟今晚住宿地址')],
   ['先往飯店休息','到站後先去西口案內所，不用逛街。若客滿，全家一起等下一班。太晚就請案內所聯絡飯店，確認接送和晚餐。',walk(5,'從越後湯澤站西口開始')],
   ['先回室內換乾衣','一位大人帶孩子回暖、換乾襪，另一位確認租借品和歸還期限。雪場沒開就問櫃台室內活動和午餐，下午有體力再決定。',jp('子どもが疲れました。室内で休める場所はありますか？')],
   ['今天可以只去飯店','上野有寄物先取回。'+(hotels.stay19.hours?'從上野 G16 往淺草方向坐兩站，在田原町 G18 下。跳過雷門和阿美橫町。若在淺草 G19，往渋谷方向一站到 G18。':'先給站員看今晚地址，確認最省力的走法。'),walk(hotels.stay19.hours?8:7,'開啟今晚住宿地址')],
   ['先到機場再吃飯','放棄市區購物，找京成上野櫃台。若停駛或時間緊，出示航班請站員確認現在可到 T2 的路線。盡快告知華航。',jp('17時45分発のCI105便です。成田空港第2ターミナルに一番早く着く方法を教えてください。')+walk(1,'從京成上野開始')]
  ][d]
  open('1/'+(16+d)+' · 放慢腳步','<h3>'+title+'</h3><p>'+body+'</p>'+action+
   '<p class="fine">先找室內座位，一位大人陪孩子，一位看下一段路。以下日文可以直接出示。</p>'+jp('近くにトイレと、座って休める場所はありますか？')+
   '<button data-family="help" class="quiet full">走散、身體不舒服或需要協助</button>')
 }
 function outbound(){
  return line(['06:30','建議抵達桃園。先看 CI100 航廈與報到櫃台。'],['報到後','領齊登機證、核對行李條，過安檢與出境。先找到登機門，再輪流買早餐、上廁所。'],['09:30','桃園起飛。登機時間看登機證。'],['13:30','預計到成田 T2。日本快一小時，接下來都看日本時間。'])+
   '<p>先辦入境、領行李、過海關。若使用 Visit Japan Web，核對目前顯示的家人。手機打不開就請現場人員協助。</p>'+walk(0,'我已下飛機，帶我去入境')+
   '<h3>出關後再選 Skyliner</h3><p>以下是週六班次舉例，從「空港第2ビル」上車。留時間找電梯、換票和上廁所，不用趕第一班。</p>'+
   line(['15:02','40 號，15:43 到京成上野'],['15:42','44 號，16:23 到京成上野'],['16:22','148 號，17:09 到京成上野'])+
   '<p>入境延誤就到京成窗口問下一班。有預約先出示票券，請站員確認能否調整。</p>'+link(refs[2][1],'京成完整時刻表')+
   '<h3>放好行李再吃飯</h3><p>牛角上野店近期有休業公告，1/16 營業未確認。17:45 先到 JR 上野領票。若尚未復業、客滿或無法確認，18:45 改吃牛繁上野廣小路店。20:25 吃完回飯店。尚未訂位。</p>'+link('https://www.google.com/maps/dir/?api=1&destination=牛繁上野広小路店+上野4-4-5&travelmode=walking','步行到牛繁 · 上野 4-4-5 三樓')+''+food(0)+link(vjw,'官方入境申報說明')
 }
 function snow(){
  open('1/18 · 玩雪與湯澤高原纜車','<p class="caution">飯店曾公告因積雪不足延後開園。先向櫃台確認今天開放的項目，再付租金。</p>'+
   line(['07:30','早餐後確認纜車運行及晚餐場次。帶防滑鞋、保暖衣和手套。'],['09:30','飯店玩雪區開放才入場，玩雪盆到 10:40。'],['10:40','換乾衣、還租借品，穿自己的雪地鞋。11:15 到飯店候車。'],['11:30','飯店發往越後湯澤西口，滿座改 11:45。再錯過就搭 12:45，縮短午餐。'],['12:05','CoCoLo 10 號外帶越光米飯糰，可在旁邊休息區吃。'],['13:15','出西口向右沿溫泉街走。官方步行約 8 分鐘，雪地帶孩子抓 20 分鐘。'],['14:00','目標搭觀光纜車上山，單程約 7 分鐘。只買往返票，山頂賞雪拍照，不進滑雪道。'],['15:20','預計搭下行纜車，回到山麓後往越後湯澤站走。'],['16:10','到西口飯店案內所排隊。搭 16:30 回飯店，客滿再等 17:00。'],['晚上','依預約場次吃飯店晚餐，泡湯休息。'])+
   '<h3>觀光纜車來回 · 四人 ¥10,400</h3><p>現場成人 ¥3,500、小學生 ¥1,700。預計每小時 00、20、40 分發車，以看板為準。風雪停駛就留在 CoCoLo，改搭 14:30 或 15:00 回飯店。</p>'+
   jp('スキーはしません。ロープウェイの往復券を大人２枚、小学生２枚お願いします。')+
   link('https://www.yuzawakogen.com/info-today/','出發前查纜車運行')+link('https://www.google.com/maps/dir/?api=1&destination=湯沢高原ロープウェイ山麓駅&travelmode=walking','步行導航到山麓站')+link('https://www.yuzawakogen.com/winter/tickets/','冬季票價與班次')+link(refs[4][1],'飯店接駁時刻與西口照片')+
   '<h3>上午玩雪費用 · 不含纜車和午餐</h3><p>住客出示 Smart Check-in 個人頁。雪衣含長靴每套 ¥3,500，Big 雪盆每個 ¥800，四人入場 ¥3,600。</p>'+
   '<div class="check-columns">'+select('sets','租幾套',[0,1,2,3,4].map(i=>[i,i+' 套']),4)+select('sleds','租幾個雪盆',[0,1,2,3,4].map(i=>[i,i+' 個']),2)+'</div><output id="snow-price" class="summary" aria-live="polite"></output><p>只租長靴每雙 ¥1,000，單租雪衣 ¥3,000。試算只含入場、整套和雪盆。手套、帽子自備。</p>'+
   food(2)+walk(0,'從飯店櫃台開始')+link(refs[5][1],'住客租金與歸還時間')+link('https://angel-g.co.jp/event/winter/','開園公告與門票'))
  const price=()=>document.getElementById('snow-price').textContent='預估合計 ¥'+(3600+3500*document.querySelector('#sets').value+800*document.querySelector('#sleds').value).toLocaleString('en-US')
  document.querySelector('.check-columns').onchange=price
  price()
 }
 function result(d,s){
  const r=compute(d,s)
  if(!r)return '<p class="caution">請填完整時間。</p>'
  const {room,seat,leave,row:service,bus,airport:gap}=r
  const goal=d===1?60:90,ample=room>=goal
  const advice=d===4&&room<90?'市區用餐時間不足。先去京成上野，若趕不上就立刻找站員，到機場再吃。':room<0?'這樣接不上，請先找站員確認替代班次。':room<45?'先找閘口，買便當或等抵達再吃。':!ample?'不足 '+goal+' 分鐘。改外帶或先確認較晚的班次。':'留 '+goal+' 分鐘吃飯，另有 '+(room-goal)+' 分鐘可排隊或休息。'
  const alternative=room>=90?null:laterForLunch(d,s)
  const warning=d===4&&(gap===null||gap<210)
  let more=''
  if(d===1&&service)more='<p>表定 '+service[1]+' 到越後湯澤。留 30 分鐘出站、走到西口案內所及排隊。'+(bus.length?'先看 '+bus.join('，備選 ')+' 的接駁。':'請向飯店確認可用接駁。')+'</p>'
  if(d===4&&service)more='<p class="'+(warning?'caution':'')+'">'+service[1]+' 到空港第2ビル站，距 17:45 起飛 '+gap+' 分鐘，還要從 B1 到 3F。'+(warning?'少於建議的 3 小時 30 分，能提早就提早。':'先處理海關確認和報到。')+'</p>'
  if(alternative)more+=btn('later','試算 '+alternative[0]+' 發車，保留 90 分鐘午餐','quiet full')+'<p class="fine">已持票請先詢問站員。試算不會改票。</p>'
  if(!service)more+='<p class="caution">自填時間只用來倒推，請另查是否開行、到站時間及後續轉乘。</p>'
  return '<div class="summary '+(!ample?'tight':'')+'"><strong>'+(room<0?'少了 '+(-room)+' 分鐘':'可用 '+room+' 分鐘')+'</strong>'+advice+'</div>'+
   (room>=0?line([seat,'預計可開始找位或用餐'],[leave,'最晚離席，帶齊行李去搭車'],[s.train,(service?(d===4?'Skyliner ':'')+service[2]:'自行輸入')+' 發車']):'')+more+
   (service&&d!==4?link('https://timetables.jreast.co.jp/2612/train/'+service[3]+'.html','JR 核對這班車的停靠站'):'')
 }
 function planner(d){
  const s=settings[d],bus=d===3
  const options=trains[d].map(([t,a,n])=>[t,t+' 發 · '+a+' 到　'+n])
  const standard=options.some(([t])=>t===s.train)
  const note=d===1?'10:30 開始退房，預計 11:00 到上野。用餐抓 60 分鐘，進站抓 40 分鐘。已訂 13:22，先取票。切換時間僅供試算，不會改票。':bus?'11:00 前退房，先排 11:30。滿座改 11:45，之後要等到 12:45。估車程 20 分、步行找店 15 分，另留 30 分進站。大雪再多留時間。':'CI105 預計 17:45 起飛。建議 14:15 前到機場車站。建議 10:15 退房，預留 45 分鐘從住宿到上野、35 分鐘轉京成及取票。若改住宿請自行加留車程。'
  const info=d===1?walk(0,'從飯店走到 JR 上野')+link(refs[4][1],'飯店接駁時刻表'):bus?
   '<h3>車站先吃，回東京再看體力</h3><p>西口進站後先找新幹線閘口。留在閘外，往 CoCoLo 湯沢・がんぎどおり看 14 號魚沼の畑與 13 號小嶋屋。先問候位時間，太久就買便當。</p>'+
   jp('大人二人と小学生二人です。荷物があります。何分くらい待ちますか？')+
   '<p>抵達上野後，行李沒地方放就先去飯店。若寄在上野，離開前要回原處取件。體力只夠一站就選雷門，阿美橫町可以略過。</p>'+
   walk(0,'從飯店接駁開始')+link(refs[4][1],'飯店冬季接駁表'):
   '<p class="caution">趕時間就到機場吃。核對「空港第2ビル」，從 B1 上 T2 主樓 3F。需退稅時，交運行李前先辦海關確認。</p>'+walk(0,'從退房開始帶路')+
   '<button class="quiet full" data-action="refund">打開退稅流程</button>'+link(refs[2][1],'京成平日時刻表')+link(airport,'成田機場 · 華航航廈')+btn('home','抵達桃園後','quiet full')
  open('1/'+(16+d)+' · '+intro[d],'<p>'+note+'</p><p class="fine">日本時間 · 試算用，未連接訂票或即時車況。更改只存這台裝置。</p>'+
   '<div id="clock-controls">'+(bus?select('start','飯店接駁發車時間',busTimes[3].split(' ').map(t=>[t,t]),s.start):time('start',d===1?'到上野餐廳的時間':'從飯店出發',s.start))+
   select('train',d===4?'京成上野發車 · 到成田 T2':d===1?'上野發車 · 到越後湯澤':'越後湯澤發車 · 到上野',[...options,['own','依票面輸入其他班次']],standard?s.train:'own')+
   '<div id="manual" '+(standard?'hidden':'')+'>'+time('custom','票面發車時間',standard?'':s.train)+'</div></div>'+
   food(d)+(d===4?'':btn('jr','比較 JR 班次與購票時間'))+
   '<div id="budget" aria-live="polite">'+result(d,s)+'</div>'+btn('reset','恢復建議時間','reset-plan')+
   guide('誤點或趕不上怎麼辦','先到窗口出示原票，說明有兩位小學生，請站員確認可搭車次、座位和改票費用。別分開搭。<br><span lang="ja">この列車に間に合いません。家族四人で乗れる次の列車と、変更方法を教えてください。</span>')+
   info+btn('rest','孩子累了，直接休息','quiet full'))
  const el=id=>document.getElementById(id)
  el('clock-controls').oninput=()=>{
   const own=el('train').value==='own'
   el('manual').hidden=!own
   const next={start:el('start').value,train:own?el('custom').value:el('train').value}
   el('budget').innerHTML=result(d,next)
   if(!compute(d,next))return
   delete inputs[d]
   settings[d]=next
   save((d===1?'ticket-clock-':'clock-')+d,next)
   refresh()
  }
 }
 function home(){
  open('回到桃園 · 台灣時間',line(['20:55','CI105 預計抵達。先跟入境指標走，接機時間另外留領行李的空檔。'],['入境後','對照 CI105 轉盤，按行李條逐件核對。缺件或破損先向行李服務櫃台登記。'],['出關後','找有編號的接人點，再通知接送車。上車及下車各點一次四人、護照和行李。'])+btn('check-5','最後清點','cta full'))
 }
 function meals(d){
  const s=settings[d]
  const params=inputs[d]??={arrival:s?compute(d,s).seat:'',wait:0}
  open('1/'+(16+d)+' · '+labels[d],mealGuide(d,s,prefs[d],link,params.arrival,params.wait))
  const form=document.getElementById('meal-params')
  if(form)form.oninput=()=>{
   const arrival=document.getElementById('arrive-meal').value
   const wait=document.getElementById('wait-meal').valueAsNumber
   document.getElementById('meal-decision').innerHTML=mealDecision(d,s,arrival,wait)
   if(arrival&&Number.isInteger(wait)&&wait>=0&&wait<=180)inputs[d]={arrival,wait}
  }
 }
 function pickup(n){
  const back=n===3,key='jr-image-'+n,photo=load(key,''),done=load('jr-issued-'+n,false)
  open('JR 紙票取票',`
   <div class="trip-pair">${btn('ticket1','1/17 去程',back?'quiet':'primary')}${btn('ticket3','1/19 回程',back?'primary':'quiet')}</div>
   <section class="meal-place">
   <h3>${back?'越後湯澤 → 上野':'上野 → 越後湯澤'}</h3>
   <strong>${back?'預計 Tanigawa 76 · 14:31 → 15:38':'已預約 Toki 77 · 13:22 → 14:33'}</strong>
   <p>大人 2 人、兒童 2 人 · ${done?'本機已勾選取票完成':back?'尚未核對訂單。選 14:20 出發搜尋，選普通指定席。':'待取票 · 1/16 到 JR 上野可先領，最晚安排 1/17 午餐前處理。'}</p>
   ${back?'<p>先在 JR 訂單核對 1/19 日期、方向、四人與車次。若已領回程票就帶好紙票，否則提早到站先取票再用餐。</p>':'<p>找 JR 上野站，別走到京成上野。午餐建議 12:15 結束，12:42 前離席，跟著「新幹線」標示走，核對月台看板。</p>'}
   ${link('https://www.eki-net.com/zh-CHT/jreast-train-reservation/Top/Index','開啟 JR 官網 → 確認／取消預約 → 查看詳細')}
   <h3>取票碼 · ${back?'回程':'去程'}</h3>
   <p>只在私人手機使用。截圖只存此瀏覽器，未加密、不上傳。請保留相簿原圖，領票後可移除。</p>
   <label class="field">${photo?'更換':'加入'}此段 QR 截圖<input id="jr-file" type="file" accept="image/png,image/jpeg,image/webp"></label>
   <p id="jr-msg" role="status"></p>
   ${photo?'<details><summary>顯示取票截圖</summary><img id="jr-img" style="width:100%" alt="私人取票截圖"></details>'+btn('erase'+n,'移除本機截圖','quiet full'):''}
   </section>
   <h3>在指定席券売機取票</h3>
   <ol><li>選取票，再選 JR-EAST Train Reservation。開啟這段訂單的取票專用 QR，對準讀取區。</li><li>掃不到時改用取票代碼，或帶購票信用卡到 JR 窗口。取票碼不能直接過閘。</li><li>核對螢幕的日期、起訖站與人數。取齊四人的乘車券和特急券（可能合併印製），去回程分開收。只在票面看到 1/19 才算已領回程。</li></ol>
   <p lang="ja">予約した新幹線のきっぷを受け取りたいです。大人２人、子ども２人です。</p>
   ${btn('issued'+n,done?'已取票 ✓ · 取消勾選':'我已領齊這段四人紙票','quiet full')}
   ${link('https://www.eki-net.com/top/tr/guide/receive/','JR 官方取票說明')}
  `)
  if(photo&&/^data:image\/(png|jpeg|webp);base64,/.test(photo))document.getElementById('jr-img').src=photo
  const msg=document.getElementById('jr-msg')
  document.getElementById('jr-file').onchange=e=>{
   const file=e.target.files[0]
   if(!file)return
   if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>1500000){msg.textContent='請裁切成只含完整 QR 和周圍白邊的 PNG 或 JPG，限 1.5 MB。';return}
   const reader=new FileReader()
   reader.onerror=()=>msg.textContent='讀取失敗，請用相簿原圖。'
   reader.onload=()=>{
    if(!msg.isConnected)return
    save(key,reader.result)
    if(load(key,'')===reader.result)pickup(n)
    else msg.textContent='未能儲存，請用相簿原圖。'
   }
   reader.readAsDataURL(file)
  }
 }
 function run(a){
  if(/^(ticket|erase|issued)[13]$/.test(a)){
   const n=Number(a.at(-1))
   if(a.startsWith('erase'))save('jr-image-'+n,'')
   if(a.startsWith('issued')){save('jr-issued-'+n,!load('jr-issued-'+n,false));refresh()}
   return pickup(n)
  }
  const d=state().day
  if(a==='meal')return meals(d)
  if(a.startsWith('pick-')){
   const id=a.slice(5)
   if(!menus[d].some(m=>m.id===id))return
   prefs[d]=prefs[d]===id?'':id
   save('meal-'+d,prefs[d]);refresh();meals(d)
   const target=document.querySelector('.meal-place')
   if(target)target.scrollIntoView({block:'start'})
   return
  }
  if(a.startsWith('viewmeal-')){
   const n=Number(a.split('-')[1])
   chooseDay(n)
   return meals(n)
  }
  if(a==='jr'||a.startsWith('rail-')){
   const [,n,t]=a.split('-')
   if(n&&trains[n]?.some(r=>r[0]===t)){
    settings[n]={...settings[n],train:t};delete inputs[n]
    save((Number(n)===1?'ticket-clock-':'clock-')+n,settings[n]);refresh()
   }
   open('JR 購票與班次',btn(d===3?'ticket3':'ticket1','JR 取票指南與 QR','quiet full')+railGuide(settings,link))
   if(n)document.querySelectorAll('.rail-choice.current').forEach(el=>{
    if(el.closest('section').querySelector('h3').textContent.includes('1/'+(16+Number(n))))el.scrollIntoView({block:'center'})
   })
   return
  }
  if(a==='today'){close();return chooseDay(todayJP()>=0?todayJP():d)}
  if(a==='rest')return rest()
  if(a==='home')return home()
  if(a==='date'){close();chooseDay(navigationDay);return}
  if(a==='check')return checklist(d?d+1:0)
  if(a.startsWith('check-'))return checklist(+a.slice(6))
  if(a==='later'){
   const alt=laterForLunch(d,settings[d])
   if(alt){delete inputs[d];settings[d]={...settings[d],train:alt[0]};save((d===1?'ticket-clock-':'clock-')+d,settings[d]);refresh()}
  }
  if(a==='reset'){delete inputs[d];settings[d]={...defaults[d]};save((d===1?'ticket-clock-':'clock-')+d,settings[d]);refresh()}
  if(d===0)return open('1/16 · 從桃園出發',outbound())
  if(d===2)return snow()
  return planner(d)
 }
 return {panel,run,headline,refresh}
}
