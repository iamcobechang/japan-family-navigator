// Static details are readable offline. Scores and prices are reference snapshots,
// not availability, a reservation record, or a promise of service speed.
import {compute,mins,fmt,trains} from './timing.js'
const atre='https://www.atre.co.jp/ueno/'
const cocolo='https://jenic.jp/cocolo/'
const tokyo='https://tabelog.com/tokyo/A1311/A131101/'
const niigata='https://tabelog.com/niigata/A1504/A150404/'
const ton={
 id:'ton',name:'とん久',dish:'炸豬排',tag:'親子首選',rating:'3.32',count:185,
 place:'上野 EAST 2F · 11:00 起 · 70 席',
 why:'有兒童餐，四人想吃熟食又不想分開坐，我會先問這家。豬排低溫慢炸，先確認出餐時間，不能只看門口排了幾人。',
 price:'上里肌定食 ¥1,490～1,790（食客紀錄）。黑豬里肌便當 ¥1,717（商場 2026 年 3 月公告），外帶先問是否有現貨。',
 official:atre+'shop/1956/',review:tokyo+'13263623/',menu:'https://map.yahoo.co.jp/v3/place/QvRIrWmd0Pk/menu',phone:'03-5826-5778'
}
const grill={
 id:'grill',name:'GRILL1930 つばめグリル',dish:'漢堡排',tag:'同層備案',rating:'3.30',count:376,
 place:'上野 EAST 2F · 通常 11:00 起 · 52 席',
 why:'孩子想吃肉排配飯就看這家。店家有縮時公告，先看當日營業牌。若要等第二輪入座，就改買現成餐盒。',
 price:'つばめ風ハンブルグステーキ ¥1,642（商場 2026 年 3 月公告）。四份同款約 ¥6,568，另確認飯和飲料。',
 official:atre+'shop/1951/',review:tokyo+'13055834/',menu:atre+'shopnews/1951/55313/',phone:'03-5826-5809'
}
const sushi={
 id:'sushi',name:'海鮮処 寿し常',dish:'握壽司',tag:'想吃海鮮',rating:'3.16',count:181,
 place:'上野 EAST 2F · 11:00 起 · 50 席',
 why:'有兒童菜單，先問四人桌。1/17 是週日，別用平日限定的午餐價估算。孩子想吃熟食可先問玉子燒。',
 price:'海鮮上にぎり ¥2,728。平日限定ランチにぎり ¥1,188（分店菜單參考，供應以現場為準）。',
 official:atre+'shop/1952/',review:tokyo+'13040945/',menu:'https://www.sushitsune.co.jp/atreueno/menu/',phone:'03-5826-5830'
}
const rice={
 id:'rice',name:'魚沼の畑',dish:'越光米丼飯',tag:'孩子愛飯',rating:'3.41',count:179,
 place:'CoCoLo 湯沢 14 號 · 約 11:00 起 · 25 席',
 why:'有親子丼和豬肉飯，想吃一碗熱飯就選這家。食べログ列全桌席，但座位少，四人帶箱子要先問能否同桌。雞蛋想吃全熟，可出示下方日文。',
 price:'食客上傳的參考價為親子丼 ¥980、照燒豬肉丼 ¥1,180。各兩份約 ¥4,320，照片可能較早，請看店門菜單。',
 official:cocolo+'shop/detail.php?id=778&sc_name=yuzawa',review:niigata+'15010284/',menu:'https://map.yahoo.co.jp/v3/place/5ZAH9gmj4CM/menu',phone:'025-785-2080'
}
const soba={
 id:'soba',name:'越後十日町 小嶋屋',dish:'布海苔蕎麥麵',tag:'在地特色',rating:'3.49',count:599,
 place:'CoCoLo 湯沢 13 號 · 11:00 起 · 42 席',
 why:'想吃新潟名物就選這家。へぎそば 是冷麵，適合分食。若孩子想喝熱湯，先看菜單再排。食客曾反映午餐要排隊，四人桌等待可能更久。',
 price:'食客紀錄為へぎそば兩人份 ¥2,600、蔬菜天婦羅 ¥900。兩盤雙人麵加一份天婦羅約 ¥6,100。',
 official:'https://hegisoba.co.jp/shop/echigo-yuzawa/',review:niigata+'15010448/',menu:niigata+'15010448/dtlrvwlst/B533084111/',phone:'025-785-2081'
}
const dinner={
 id:'bbq',name:'焼肉上野太昌園 上野駅前店',dish:'單點燒肉',tag:'放好行李再去',rating:'3.48',count:707,
 place:'上野駅前店 · 請核對分店',
 why:'適合全家還有體力、願意慢慢烤肉的晚上。店家列有飲料暢飲，沒有燒肉吃到飽。晚到先問座位與最後點餐，別為了趕訂位壓縮入境時間。',
 price:'單點カルビ一份約 ¥1,450。食べログ晚餐預算每人約 ¥5,000～5,999，孩子按食量點。未代訂位。',
 official:'https://www.hotpepper.jp/strJ000127402/',review:tokyo+'13008532/',menu:tokyo+'13008532/dtlmenu/'
}
const snow={
 id:'lodge',name:'かたくり',dish:'飯店內午餐',tag:'少走路',
 place:'Angel Grandia · 11:30～14:30 · 14:00 最後點餐',
 why:'上午玩雪後先換掉濕衣，11:30 到餐廳。午後要再出門，留時間暖身。住宿方案含早晚餐，午餐另計。',
 price:'醬汁豬排丼 ¥1,650、牛丼 ¥1,150、小學生以下兒童烏龍麵或咖哩各 ¥400。兩大各一份丼飯加兩份兒童餐，合計 ¥3,600。',
 official:'https://www.angel-g.co.jp/dining/katakuri/lunch/'
}
const nrt={
 id:'nrtfood',name:'KAMI-HIKOKI',dish:'機場日式簡餐',tag:'市區沒吃到',
 place:'成田 T2 主樓 4F · 安檢前',
 why:'有烏龍麵、咖哩、牛丼等。先在 3F 確認 CI105 報到、退稅及安檢時間。已過安檢就留在管制區內用餐。',
 price:'機場官網未列完整價目，先看現場菜單。有時間壓力就先過安檢，確認登機門。',
 official:'https://www.narita-airport.jp/zh-tc/shop/shop-search/t2_kamihikoki/'
}
const gyu={id:'gyu',name:'牛角 上野店',dish:'燒肉吃到飽',tag:'首選 · 先確認復業',place:'上野 6-13-5 小埜ビル 2F',why:'先請櫃台確認今天是否營業、有無四人桌。未確認或客滿，直接導航到牛繁。',price:'休業後的方案與兒童價請以復業公告為準。',official:'https://map.reins.co.jp/gyukaku/detail/358079529',phone:'03-5807-9529',address:'上野6-13-5'}
const beef={id:'beef',name:'牛繁 上野広小路店',dish:'100 分鐘吃到飽',tag:'第一備案',place:'上野 4-4-5 Dreamers ミトミビル 3F',why:'建議 18:45 入座。先問四人等多久，再確認小學生半價及飲料是否另計。',price:'名物 5 大招牌方案 ¥4,279／成人。兩大兩小約 ¥12,837，另計飲料。價格以現場為準。',official:'https://r.gnavi.co.jp/ksv6x8sr0000/',menu:'https://r.gnavi.co.jp/ksv6x8sr0000/menu3/',address:'上野4-4-5'}
const ball={id:'ball',name:'ぽんしゅ館 爆弾おにぎり家',dish:'現做越光米飯糰',tag:'外帶首選',place:'越後湯澤站 CoCoLo 10 號',why:'可外帶或到旁邊的ぽんしゅ館ラウンジ吃。四人先看份量和餡料再決定買幾顆。',price:'依現場口味計價。預留排隊時間，13:15 左右出發去山麓站。',official:cocolo+'shop/detail.php?id=899&sc_name=yuzawa',address:'越後湯沢駅'}
export const menus=[[gyu,beef,dinner,ton],[ton,grill,sushi],[ball,soba,rice,snow],[rice,soba],[grill,ton,sushi,nrt]]
export const labels=['上野晚餐','上野轉乘午餐','湯澤外帶午餐','湯澤轉乘午餐','回機場前午餐']
const tips=[
 '牛角上野店曾公告休業，1/16 是否復業待確認。未確認營業就改牛繁上野廣小路店。',
 'JR 上野站先留在閘外，找アトレ上野 EAST 2F。這層是各自入座的餐廳。先看哪家能坐四人，再點餐。',
 '12:05 在越後湯澤站閘外找飯糰。想坐下吃就選小嶋屋或魚沼の畑。若大雪無法外出才改飯店午餐。',
 '從西口進站，先認新幹線閘口，留在閘外找 CoCoLo 湯沢・がんぎどおり。先看 14 號和 13 號哪家能坐。洗手間可找本陣 DINING 旁。',
 '銀座線上野下車後先確認往京成上野的路。若到 JR 上野旁的アトレ用餐，吃完要走回京成站。時間不夠就去機場。'
]
const yMap=cocolo+'floor/?floor_id=24&sc_name=yuzawa'
const btn=(action,label,cls='quiet full')=>'<button class="'+cls+'" data-trip="'+action+'">'+label+'</button>'
const trainPage=row=>'https://timetables.jreast.co.jp/2612/train/'+row[3]+'.html'
export function mealWindow(d,s,arrival,wait){
 const r=compute(d,s)
 if(!r||!Number.isFinite(mins(arrival))||!Number.isInteger(wait)||wait<0||wait>180)return null
 const target=d===1?60:90
 const start=Math.max(mins(arrival),660)+wait
 const available=mins(r.leave)-start
 const deadline=mins(r.leave)-target
 return {target,available,start:fmt(start),deadline:fmt(deadline),leave:r.leave,slack:available-target}
}
export function mealDecision(d,s,arrival,wait){
 const m=mealWindow(d,s,arrival,wait)
 if(!m)return '<p class="caution">請填完整抵達時間和 0～180 分鐘的候位時間。</p>'
 const {available,target,leave,deadline,start,slack}=m
 const short=slack<0
 const title=available<=0?'先去搭車，別再等位':'入座後可用 '+available+' 分鐘'
 const next=d===4?'直接前往京成上野，機場有空再吃。':d===3?'改拿現成飯糰或便當。若想慢慢吃，先向 JR 確認改票。':'不再排第二家。買現成便當，或先確認能否換晚一班。'
 const note=short?next:'預留 '+target+' 分鐘點餐、吃飯及結帳，另有 '+slack+' 分鐘。'
 return '<div class="summary '+(short?'tight':'')+'"><strong>'+title+'</strong>'+note+'</div>'+
   '<p class="meal-limit">'+(available>0?'估計 '+start+' 入座 · ':'')+leave+' 前離席</p>'+
   '<p class="fine">'+(mins(deadline)>=660?'想留 '+target+' 分鐘，最晚 '+deadline+' 入座。':'即使 11:00 開店就入座，也無法留足 '+target+' 分鐘。')+
   '依預估試算，不含臨時延誤。</p>'
}
function card(m,link,picked,multiple){
 const score=m.rating?'<a href="'+m.review+'" target="_blank" rel="noopener noreferrer">食べログ '+m.rating+' · '+m.count+' 人</a>':''
 return '<section class="meal-place"><div class="meal-tag"><b>'+m.tag+'</b>'+score+'</div>'+
 '<h3 lang="ja">'+m.name+'</h3><p class="meal-location">'+m.dish+' · '+m.place+'</p>'+
 '<p>'+m.why+'</p><p class="meal-price">'+m.price+'</p>'+
 (multiple?btn('pick-'+m.id,picked?'已選為當天首選 · 取消':'設為當天首選',picked?'cta full':'quiet full'):'')+
 '<details><summary>查看菜單、位置與聯絡方式</summary>'+
 link(m.official,'店家資訊與營業時間')+(m.menu?link(m.menu,'查看參考價格來源'):'')+
 (m.phone?'<a class="quiet full" href="tel:+81'+m.phone.slice(1).replaceAll('-','')+'">撥給餐廳 '+m.phone+'</a>':'')+
 link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(m.name+' '+(m.address||(m===dinner?'上野駅前店':m===nrt?'成田空港 第2':m===snow?'エンゼルグランディア越後中里':[rice,soba].includes(m)?'CoCoLo 湯沢':'アトレ上野'))),'地圖搜尋 · 核對分店與樓層')+'</details></section>'
}
export function mealGuide(d,s,pick,link,arrival,wait){
 const r=s&&compute(d,s)
 const list=menus[d],selected=list.find(m=>m.id===pick)
 const sorted=selected?[selected,...list.filter(m=>m!==selected)]:list
 const train=r?'<div class="meal-heading"><strong>'+s.train+' 發車</strong>'+btn('plan','調整時間','quiet')+'</div>'+
  '<div class="check-columns" id="meal-params"><label class="field">到餐廳（日本時間）<input type="time" id="arrive-meal" value="'+arrival+'"></label>'+
  '<label class="field">預估候位（分鐘）<input id="wait-meal" type="number" inputmode="numeric" min="0" max="180" value="'+wait+'"></label></div>'+
  '<div id="meal-decision" aria-live="polite">'+mealDecision(d,s,arrival,wait)+'</div>':''
 let backup=''
 if(d===1)backup='<p>不等位時先問とん久有沒有現成便當。已持適用車票進 JR 一般閘口後，也能看 3F ecute 上野的塚田農場雞肉便當。已進新幹線閘口就別折返。</p>'+link('https://www.ecute.jp/ueno/shop/6222','塚田農場 · JR 閘內 3F')
 if(d===3)backup='<p>10 號「爆弾おにぎり家」可外帶。現做也要等，時間短只買看得到的現貨。寄物櫃在東口手扶梯上方左側，記下櫃號、留取件時間。</p>'+link(cocolo+'shop/detail.php?id=899&sc_name=yuzawa','爆弾おにぎり家 · 商場資訊')
 return train+'<p>'+tips[d]+'</p>'+([1,2,3,4].includes(d)?link([2,3].includes(d)?yMap:atre+'floorguide/8/35/',[2,3].includes(d)?'CoCoLo 官方樓層圖':'アトレ上野 EAST 2F 樓層圖'):'')+
 '<details class="meal-ask"><summary>給店員看 · 四人座、行李、等多久</summary><p class="show-jp" lang="ja">大人2人、小学生2人です。4人一緒に座れますか？ スーツケースを置く場所はありますか？ 席に着くまでと、注文してから料理が出るまで、それぞれ何分くらいですか？</p>'+
 (d===3?'<p>雞蛋請全熟</p><p class="show-jp" lang="ja">卵は中までしっかり火を通してください。</p>':'')+'</details>'+
 (backup?'<details><summary>不想排隊 · 改買外帶</summary>'+backup+'</details>':'')+
 (d===1||d===3?btn('jr','比較 JR 班次與購票時間'):'')+
 '<p class="fine">餐廳建議依四人帶行李的便利性排列。'+(list.some(m=>m.rating)?'食べログ為查得的評分與評論人數，會變動。':'')+'資料查於 2026/12/20～27，價格以現場為準。'+(list.length>1?'首選只存本機，沒有訂位。':'')+'</p>'+
 sorted.map(m=>card(m,link,selected===m,list.length>1)).join('')+
 (r?btn('plan','回當天時間表'):'')
}
export function railGuide(settings,link){
 const section=d=>{
  const s=settings[d],out=d===1
  return '<section class="meal-place"><h3>'+(out?'1/17（日）上野 → 越後湯澤':'1/19（二）越後湯澤 → 上野')+'</h3>'+
  '<p>'+(out?'10:30 退房，預計 '+s.start+' 到餐廳。已訂 13:22 Toki 77，其他班次只供比較。表內先保留 40 分鐘找電梯、領票及上車。':s.start+' 搭飯店接駁。預計 '+compute(d,s).seat+' 抵達餐廳，含車程 20 分鐘、走路 15 分鐘。另留 30 分鐘進站。')+'</p>'+
  trains[d].map(row=>{
   const r=compute(d,{start:s.start,train:row[0]}),active=row[0]===s.train
   const available=mins(r.leave)-Math.max(660,mins(r.seat))
   return '<div class="rail-choice '+(active?'current':'')+'"><div><b>'+row[0]+' 發 · '+row[1]+' 到</b><a target="_blank" rel="noopener noreferrer" href="'+trainPage(row)+'">'+row[2]+'</a></div>'+
    '<p>'+(available<=0?'時間不足，無法安排內用':r.leave+' 離席 · 含排隊共 '+available+' 分鐘')+
    (out&&r.bus.length?' · 接駁建議 '+r.bus[0]:'')+'</p>'+
    (active?'<strong>目前試算</strong>':btn('rail-'+d+'-'+row[0],'改用 '+row[0]+' 試算','quiet'))+'</div>'
  }).join('')+
  (!compute(d,s).row?'<p class="caution">目前使用自填的 '+s.train+'。請核對票面。</p>':'')+
  btn('viewmeal-'+d,'看 '+(out?'上野':'湯澤')+' 午餐與候位時間','cta full')+'</section>'
 }
 return '<p>兩段分開買。選「購買車票」，兩位大人、兩位兒童，普通車指定席。想拿紙票就核對取票方式，先確認四個座位再付款。</p>'+
 '<p class="summary">台灣時間 2026/12/17 09:00 開賣去程，12/19 09:00 開賣回程。兩段皆已到開賣日。</p>'+
 link('https://www.eki-net.com/zh-CHT/jreast-train-reservation/Top/Index','JR 東日本網路訂票系統')+
 '<p class="fine">乘車時刻為日本時間。試算會更新這台裝置的行程，不會訂票、改票或查空位。請依票面與現場公告搭車。</p>'+
 section(1)+section(3)+link('https://www.jreast.co.jp/zh-CHT/multi/faq/','JR 購票與取票說明')+link('https://angel-g.co.jp/access/','飯店接駁班次與運行日')
}
