import {itinerary,busTimes,nextBus,refs,sourceIndex} from './waypoints.js'
import {icon} from './icons.js'

const emergency=[
 ['孩子走散了','子どもとはぐれました。すぐに一緒に探してください。警察にも連絡をお願いします。','立刻告知最近的站員、服務台或警察。說明最後看見的時間、位置、衣著，出示近期照片。一位大人照顧另一個孩子並保持聯絡，請工作人員協調找人。'],
 ['家人被車門隔開','家族が電車とホームに分かれてしまいました。駅員さんに連絡してください。','別擋門或追車。月台上的人留在安全處找站員，車上的人找乘務員。告知車次、方向、車廂和分開的站名。孩子單獨一人立即說明。'],
 ['孩子自己出示','迷子です。家族とはぐれました。駅員さんか警察官を呼んでください。','出門前讓孩子記住，離開車道或月台邊緣，在安全處找制服站員、警察或服務台，不要自己搭車找爸媽。可先截圖或寫成隨身小卡。'],
 ['搭錯車或坐過站','乗る電車を間違えたか、降りる駅を過ぎたようです。戻り方を教えてください。','先拍下或記住車內顯示的下一站、方向和車次，出示票券問列車長或站員。先別出閘或重買票。']
]
export function familyGuide({state,modal,escape,link,load,save,stopAudio,close,notify}){
 const plan=()=>{const s=state();return itinerary(s.day,s.hotels)}
 function index(fromScene=false){
  const {day,sceneId}=state(),steps=plan()
  const saved=load('walk-'+day,0)
  if(fromScene){
   if(steps[saved]?.[0]===sceneId)return saved
   const pos=steps.findIndex(row=>row[0]===sceneId)
   if(pos>=0)return pos
   const near={2:3,16:15,21:20,29:28,30:28}
   const best=steps.findIndex(row=>row[0]===near[sceneId])
   if(best>=0)return best
  }
  return Number.isInteger(saved)&&steps[saved]?saved:0
 }
 const btn=(a,title,cl='quiet')=>'<button class="'+cl+'" data-family="'+a+'">'+title+'</button>'
 const when=()=> '1/'+(16+state().day)
 function entry(scene=false){
  const i=index(scene),steps=plan()
  return btn('go-'+i,'<span>'+icon('compass',20)+' 一步步帶我走</span><small>'+ (i+1)+' / '+steps.length+'　'+icon('next',15)+'</small>','cta full family-start')
 }
 function open(title,html){
  stopAudio()
  modal(title,'<div class="family">'+html+'</div>')
  document.getElementById('dialog-close').focus({preventScroll:true})
 }
 function hotelCard(key){
  if(!key)return ''
  const h=state().hotels[key],address=[h.name,h.address].filter(Boolean).join('　')
  return '<div class="destination" lang="ja">'+escape(h.name)+'<br>'+escape(h.address)+'</div>'+
   (h.phone?'<a class="quiet full" href="tel:'+h.phone+'">撥給飯店 '+h.phone+'</a>':'')+
   (navigator.onLine?link('https://www.google.com/maps/dir/?api=1&travelmode=walking&destination='+encodeURIComponent(address),'從目前位置步行到住宿','連網導航 · 先到地面再核對起點'):'<p class="fine">目前離線，請向工作人員出示完整地址。</p>')
 }
 function bus(day){
  return '<details class="bus-times"><summary>'+when()+(day===1?' 案内所発 → 飯店':' ホテル発 → 車站')+' · 查下一班</summary><p>請輸入全家到候車處的日本時間。列出該時間之後的班次。</p><label>到候車處 <input type="time" id="bus-time" required></label><p id="bus-result" role="status"></p><strong>當日班次</strong><p class="times">'+busTimes[day].split(' ').map(x=>'<span>'+x+'</span>').join('')+'</p><p>免預約，依序上車。滿座須等下一班，風雪可能影響營運。表定時間不代表還有座位。</p><a href="tel:+81257872811" class="quiet full">天使飯店 +81 25 787 2811</a>'+link(refs[4][1],'飯店官方時刻表 · 需連網')+'</details>'
 }
 function show(i){
  const {day,photos}=state(),steps=plan()
  if(!steps[i])return
  save('walk-'+day,i)
  const start=document.querySelector('#pane .family-start')
  if(start&&state().tab==='route')start.outerHTML=entry()
  const [scene,sign,move,check,wrong,,photo,key]=steps[i]
  const busHere=day===1&&[12,13].includes(scene)||day===3&&scene==='angel-out'
  const pictures=photo==='arrive-b'?['arrive-a','arrive-b']:photo?[photo]:[]
  open(when()+'　帶我走　'+(i+1)+' / '+steps.length,
   '<div class="walk-head"><span>這一步要找</span>'+btn('list','換起點','walk-skip')+'</div><h3>'+escape(sign)+'</h3>'+
   '<p id="walk-instruction">'+escape(move)+'</p><div class="checkpoint"><b>怎麼確認走對了</b>'+escape(check)+'</div>'+
   '<div class="walk-buttons">'+btn('ask','日文問路')+btn('zh','聽中文')+'</div>'+
   '<div class="walk-fix"><b>找不到或走錯了</b>'+escape(wrong)+'</div>'+
   (busHere?bus(day):'')+(scene===28?'<button class="quiet full" data-action="refund">打開完整退稅步驟</button>':'')+
   hotelCard(key)+
   '<div class="walk-buttons">'+(i?btn('go-'+(i-1),'上一步'):'')+btn(i===steps.length-1?'done':'go-'+(i+1),i===steps.length-1?'今天走完了':'確認了，下一步','cta')+'</div>'+
   (pictures.length?'<div class="walk-photos">'+pictures.map(p=>'<button data-photo="'+p+'"><img src="'+photos[p].file+'" alt="'+escape(photos[p].title)+'">'+escape(photos[p].title)+' · '+escape(photos[p].taken)+'</button>').join('')+'</div><p class="fine">舊照供認地標，點照片可看出處。以現場標示為準。</p>':'')+
   '<button class="quiet full" data-go="'+scene+'">看這一站的詳細操作與語音</button>'+
   '<p class="fine">依你手動確認的進度顯示。地圖虛線只連接地標，請沿人行道及現場指標走。</p>'+
   '<details><summary>官方圖文與車站資訊 · 需連網</summary>'+sourceIndex[day].map(k=>link(refs[k][1],refs[k][0])).join('')+'</details>')
  const time=document.getElementById('bus-time')
  if(time)time.oninput=()=>document.getElementById('bus-result').textContent=nextBus(day,time.value)
 }
 function list(){
  open(when()+'　選擇現在的位置','<p>先找最近看得見的招牌，再點對應步驟。這裡不會自動判斷樓層。</p><div class="panel-list">'+plan().map((s,i)=>btn('go-'+i,(i+1)+'　'+escape(s[1]),i===index()?'here':'')).join('')+'</div>')
 }
 const contact=()=>'<div class="walk-buttons"><a href="tel:110" class="quiet">緊急報警 110</a><a href="tel:119" class="quiet">救護消防 119</a></div><a class="quiet full" href="tel:+815038162787">24 小時中文求助 · 日本旅客熱線</a><p class="fine">+81 50 3816 2787。需可通話的電話，純上網 SIM 可請工作人員代撥。</p>'
 function ask(n){
  const step=plan()[index()]
  const [title,jp,tip]=emergency[n]||[step[1],step[5],step[3]]
  open('出示給工作人員','<strong>'+escape(title)+'</strong><p class="staff" lang="ja">'+escape(jp)+'</p>'+
   btn('ja',icon('sound',18)+' 播放日文','cta full')+'<p class="fine" id="say-status" role="status"></p>'+
   (n===undefined?hotelCard(step[7]):'')+'<p>'+escape(tip)+'</p>'+(n===undefined?'':contact())+
   '<div class="walk-buttons">'+btn('help','其他求助')+btn('go-'+index(),'回到步驟')+'</div>')
 }
 function help(){
  if(state().tab==='scene'&&!document.querySelector('#dialog[open] .family'))save('walk-'+state().day,index(true))
  open('迷路求助','<p class="walk-fix">先退到不擋路的安全處，點齊兩大兩小和行李。一人牽孩子，一人看路。方向不確定就先別刷票。</p>'+
   btn('em-0','孩子走散了 · 立即出示日文','cta full urgent')+
   '<div class="walk-buttons">'+btn('em-1','車門隔開家人')+btn('em-2','孩子求助卡')+'</div>'+
   '<strong>'+when()+' · 請核對目前步驟</strong><p>'+escape(plan()[index()][1])+'</p><div class="walk-buttons">'+btn('ask','日文問路','cta')+btn('list','重新選位置')+'</div>'+
   btn('em-3','搭錯車或坐過站','quiet full')+
   '<div class="walk-buttons"><button class="quiet" data-extra="0">日文問電梯</button><button class="quiet" data-extra="1">日文問廁所</button></div>'+contact()+
   '<details><summary>回飯店 · 出示地址或打電話</summary><b>1/16 上野</b>'+hotelCard('stay16')+'<p lang="ja">1/17–19 エンゼルグランディア越後中里</p><a href="tel:+81257872811" class="quiet full">天使飯店 +81 25 787 2811</a><b>1/19 田原町</b>'+hotelCard('stay19')+'</details>'+link(refs[8][1],refs[8][0]))
 }
 function say(jp){
  stopAudio()
  const status=document.getElementById('say-status')
  const fail=()=>{if(status)status.textContent='無法播放，請直接出示上方日文。';else notify('裝置沒有可用語音，請查看文字。')}
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fail()
  const step=plan()[index()]
  const voice=new SpeechSynthesisUtterance(jp?document.querySelector('.staff').textContent:[step[2],step[3],step[4]].join('。'))
  voice.lang=jp?'ja-JP':'zh-TW';voice.rate=.9
  voice.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))fail()}
  if(status)status.textContent='使用手機語音，離線時可直接出示文字。'
  speechSynthesis.speak(voice)
 }
 function run(a){
  if(a==='help')return help()
  if(a==='ask')return ask()
  if(a==='list')return list()
  if(a==='zh'||a==='ja')return say(a==='ja')
  if(a.startsWith('em-'))return ask(Number(a.slice(3)))
  if(a.startsWith('go-'))return show(Number(a.slice(3)))
  if(a==='done'){close();notify('今日帶路結束。可用「換起點」重看任一步。')}
 }
 return {entry,run}
}
