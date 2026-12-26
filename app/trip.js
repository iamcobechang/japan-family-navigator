// Coordinates are [longitude, latitude]. Indoor scenes share their building anchor.
export const places = {
  tawara:{name:'田原町站',coord:[139.79075,35.70995],icon:'train',detail:'銀座線 G18',area:'ASAKUSA'},
  nrt: {name:'成田機場 T2', coord:[140.3872,35.7731], icon:'plane', detail:'第 2 航廈', area:'NARITA'},
  keisei:{name:'京成上野', coord:[139.77385,35.71115], icon:'train', detail:'京成電鐵', area:'UENO'},
  rope:{name:'湯澤高原纜車山麓站',coord:[138.80386,36.9402],icon:'mountain',detail:'山麓站附近 · 依入口標示',area:'YUZAWA'},
  gyu:{name:'牛角上野店', coord:[139.7751904,35.7106765], icon:'meal', detail:'復業待確認 · 備案牛繁上野廣小路店', area:'UENO'},
  ueno:{name:'JR 上野', coord:[139.7778,35.7141], icon:'train', detail:'上越新幹線', area:'UENO'},
  train:{name:'上越新幹線車內', icon:'train', detail:'移動中・依票面座位', area:'JŌETSU'},
  yuzawa:{name:'越後湯澤站', coord:[138.8092,36.9359], icon:'train', detail:'JR・CoCoLo', area:'ECHIGO-YUZAWA'},
  shuttle:{name:'西口接駁案內所', coord:[138.8091,36.9350], icon:'bus', detail:'西口街區概位・入口以官方五張照片為準', area:'ECHIGO-YUZAWA'},
  hotel:{name:'天使飯店', coord:[138.84833,36.90530], icon:'mountain', detail:'Angel Grandia 越後中里・館區定位', area:'NAKAZATO'},
  metro:{name:'銀座線上野站', coord:[139.7758,35.7116], icon:'train', detail:'G16・銀座線與京成上野轉乘', area:'UENO'},
  asakusa:{name:'銀座線淺草站', coord:[139.7979,35.7108], icon:'train', detail:'G19', area:'ASAKUSA'},
  temple:{name:'淺草雷門', coord:[139.79666,35.71070], icon:'gate', detail:'仲見世・淺草寺', area:'ASAKUSA'},
  ame:{name:'阿美橫町', coord:[139.77438,35.7100], icon:'bag', detail:'上野商店街區', area:'UENO'}
}
const extra=(id,day,place,name,floor,steps,jp,zh,recovery,refs=[])=>({id,day,place,name,floor,steps,jp,zh,recovery,refs,photos:[],sign:name,action:steps[0]})
export const stays=['stay16','stay19']
export const booked={
 stay16:{name:'MIMARU 東京 上野 NORTH',address:'東京都台東区上野7-14-4',coord:[139.780352,35.716564],phone:'+81358306255',hours:'1/16 入住 15:00–22:00 · 1/17 退房 11:00 前',access:'京成上野出站後往 JR 上野站方向，認明 NORTH。隔天可從飯店步行約 4 分鐘到 JR 上野入谷口。',url:'https://mimaruhotels.com/en/hotel/ueno-north/'},
 stay19:{name:'KOKO HOTEL Residence 浅草田原町',address:'東京都台東区寿2-8-12',coord:[139.789578,35.709876],phone:'+81358308081',hours:'1/19 入住 15:00–24:00 · 1/20 退房 04:00–11:00',access:'從上野 G16 搭銀座線往淺草，到田原町 G18 下車。2 號出口步行約 2 分鐘。隔天往澀谷方向搭回上野，出站步行轉京成上野。',url:'https://koko-hotels.com/asakusa_tawaramachi'}
}
export const extras=[
  ...stays.map((place,i)=>extra(place,i?'1/19':'1/16',place,i?'東京最後一晚入住':'東京第一晚入住','依當晚實際訂房地址',
    ['比對飯店名稱、分館及門牌，準備入住資料。','從訂房確認信核對入住日、人數及入口，再開啟步行導航。','在櫃台出示護照與預約資料，確認隔天退房時間。'],
    '予約しています。チェックインをお願いします。','我們有預約，想辦理入住。','飯店同名或地址不完整時，先比對訂房信中的區名、門牌與電話。')),
  extra('angel-in','1/17','hotel','接駁抵達與入住','Angel Grandia・本館櫃台',
    ['下接駁車時清點四人的行李，進入本館找フロント。','出示訂房資料，核對 1/17 入住、1/19 退房，兩晚早晚餐。','確認用餐場次、房卡、玩雪租借優惠與回程接駁。'],
    '二泊、朝夕食付きで予約しています。','我們預訂兩晚，包含早餐和晚餐。','若提早抵達，先向櫃台確認寄物、更衣與可先使用的設施。',['lobby','buffet','bus']),
  extra('angel-out','1/19','hotel','退房與回程接駁','飯店大廳 → 越後湯澤站',
    ['先看飯店發車欄「ホテル発」，與預訂的新幹線留下轉乘時間。','清點行李、交還房卡並結清額外費用。','在飯店指定處等候返回越後湯澤的巴士，下車後步行回西口。'],
    '越後湯沢駅行きの次のバスは何時ですか。','下一班到越後湯澤站的車是幾點？','若接駁與指定席接不上，請櫃台確認替代班次或交通。',['bus','shuttle'])
]
export const days=[
 {date:'1/16',weekday:'六',title:'成田 → 上野',sub:'CI100 抵達・Skyliner 進東京',photo:'arrive-b',stages:[1,2,3,4,5,'stay16',6],stops:['nrt','keisei','stay16','gyu'],legs:[['skyliner',true],['walk','keisei','stay16'],['walk','stay16','gyu']],lead:'CI100 09:30 桃園起飛，預定 13:30 抵達成田。入住後先取票。晚餐首選牛角，未復業改牛繁上野廣小路店。'},
 {date:'1/17',weekday:'日',title:'上野 → 越後湯澤',sub:'上越新幹線・西口接駁',photo:'west-exit',stages:[7,8,9,10,11,12,13,'angel-in'],stops:['stay16','ueno','yuzawa','shuttle','hotel'],legs:[['walk','stay16','ueno'],['joetsu',false],['walk','yuzawa','shuttle'],['bus','shuttle','hotel']],lead:'從東京第一晚住宿出發。帶孩子與行李走上野站電梯，抵達湯澤後到西口案內所候車。'},
 {date:'1/18',weekday:'一',title:'玩雪 → 湯澤高原',sub:'車站飯糰・溫泉街・觀光纜車',photo:'cocolo',stages:[14,15,16,17,18,19],stops:['hotel','shuttle','yuzawa','rope'],legs:[['bus','hotel','shuttle'],['walk','shuttle','yuzawa'],['walk','yuzawa','rope']],lead:'上午飯店玩雪，11:30 接駁到越後湯澤站買飯糰，下午搭纜車。沿原路回站，16:30 搭車回飯店。'},
 {date:'1/19',weekday:'二',title:'湯澤 → 東京下町',sub:'CoCoLo・淺草・阿美橫町',photo:'kaminarimon',stages:['angel-out',20,21,22,23,24,25,'stay19'],stops:['hotel','shuttle','yuzawa','ueno','metro','asakusa','temple','ame','tawara','stay19'],legs:[['bus','hotel','shuttle'],['walk','shuttle','yuzawa'],['joetsu',true],['walk','ueno','metro'],['ginza',false],['walk','asakusa','temple'],['walk','temple','asakusa'],['ginza',true],['walk','metro','ame'],['walk','ame','metro'],['toTawara',false],['walk','tawara','stay19']],lead:'早上退房搭接駁回站，抵達上野先安頓行李。體力夠再走淺草、阿美橫町，累了就直接去住宿。'},
 {date:'1/20',weekday:'三',title:'田原町 → 上野 → 成田',sub:'Skyliner・海關確認・CI105',photo:'keisei-ueno',stages:[26,27,28,29,30,31,32],stops:['stay19','tawara','metro','keisei','nrt'],legs:[['walk','stay19','tawara'],['toTawara',true],['walk','metro','keisei'],['skyliner',false]],lead:'CI105 預定 17:45 成田起飛，20:55 抵達桃園。若有免稅商品，交運行李前先完成海關確認。'}
]
export function stopsFor(d,hotels){
 return d.stops.filter(k=>k!=='tawara'||!hotels?.stay19||hotels.stay19===booked.stay19)
}
export function resolvePlace(id,hotels={}){
  if(!stays.includes(id)) return places[id]
  const saved=hotels[id]||{}
  return {name:saved.name||'東京住宿待設定',coord:saved.coord||null,icon:'bed',detail:saved.address||'尚未填入訂房地址',area:'TOKYO',query:saved.address||saved.name||''}
}
export function linesFor(day,tracks,hotels){
  const alternate=hotels?.stay19 && hotels.stay19!==booked.stay19
  const legs=alternate?day.legs.filter(([k])=>k!=='toTawara').map(leg=>{
    if(leg[2]==='tawara')return ['walk','stay19','metro']
    if(leg[1]==='tawara')return ['walk','metro','stay19']
    return leg
  }):day.legs
  return legs.flatMap(([key,a,b])=>{
    if(key==='toTawara'){
      const points=[...tracks.ginza.slice(0,2),places.tawara.coord]
      return [{kind:'rail',points:a?points.reverse():points}]
    }
    if(tracks[key])return [{kind:'rail',points:a?[...tracks[key]].reverse():tracks[key]}]
    const start=resolvePlace(a,hotels)?.coord,end=resolvePlace(b,hotels)?.coord
    return start&&end?[{kind:key,points:[start,end]}]:[]
  })
}
export function validStay(name,address,lat,lon){
  const has=lat.trim()!==''||lon.trim()!==''
  if(has&&(!lat.trim()||!lon.trim()||!Number.isFinite(+lat)||!Number.isFinite(+lon)||+lat<20||+lat>46||+lon<122||+lon>154))throw Error('請填入完整的日本經緯度，或將兩欄留白。')
  if(has&&!name.trim()&&!address.trim())throw Error('請至少填寫飯店名稱或地址。')
  return {name:name.trim(),address:address.trim(),coord:has?[+lon,+lat]:null}
}
