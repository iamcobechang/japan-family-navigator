// Public publisher links and opt-in YouTube players, reviewed 2026-12-08.
// Keep footage out of the offline pack. Only request fixed itinerary coordinates.
const stops={
 arrival:['成田 T2 · 入境','選第 2 航站樓，看主樓北、南的「外國護照」等候時間。未開放時跟著現場引導走。','https://www.narita-airport.jp/zh-tc/airportguide/inter-arr/immigration/','成田機場 · 查入境等候'],
 ueno:['上野 · 市區','公開頻道會停播。只看標有直播中的畫面，無法確認京成站內或阿美橫町入口。','https://www.youtube.com/@上野ライブ/live','上野定點頻道 · 查看是否開播'],
 west:['越後湯澤 · 西口廣場','NCT 輪播新潟各地。等畫面標示「越後湯沢駅西口駅前広場」再看路面積雪。接駁車是否到站請問案內所。','https://www.nct9.co.jp/comch/livecamera#:~:text=越後湯沢駅西口駅前広場','NCT · 從清單選西口廣場','g9SJeUH0sWc'],
 snow:['天使飯店 · 雪場側','看中里雪場的能見度與地面覆雪。若出現飯店宣傳圖，先按播放。玩雪區是否開放請問櫃台。','https://angel-g.co.jp/webcamera/','天使飯店 · 官方鏡頭','3GG0N612qno'],
 temple:['淺草寺 · 寶藏門','淺草中屋屋頂向寺內拍攝。看門前人潮，雷門外與仲見世入口不在畫面內。','https://www.youtube.com/@asakusanakaya/live','淺草中屋 · 直播頻道','NsFHt76uwh8'],
 depart:['成田 T2 · 國際線出發','找「T2 国際線」南側、中央、北側。這是安檢排隊估計，不含退稅、報到或託運。先完成退稅海關確認再交行李。','https://www.narita-airport.jp/ja/airportguide/security/congestion-time/','成田機場 · 查安檢等候'],
 rail:['京成 Skyliner','找「運行情報」。若有延誤，先在櫃台確認可搭班次，再帶孩子進站。','https://www.keisei.co.jp/','京成電鐵 · 查行車公告']
}
const routes=[['arrival','rail','ueno'],['west','snow','ueno'],['snow','west'],['snow','west','temple','ueno'],['ueno','rail','depart']]
const areas={成田:[35.77,140.39],上野:[35.71,139.777],湯澤西口:[36.936,138.81],天使飯店周邊:[36.91,138.85],淺草:[35.714,139.797]}
const locations=[['成田','上野'],['上野','湯澤西口','天使飯店周邊'],['天使飯店周邊','湯澤西口'],['天使飯店周邊','湯澤西口','淺草','上野'],['上野','成田']]
export function liveGuide(day,link){
 const online=navigator.onLine
 return '<article id="live-guide" class="refund"><p class="warn">'+(online?'1/'+(16+day)+' · 先確認播放器顯示直播中，並核對畫面時間（日本比台灣快一小時）。':'目前離線 · 可閱讀觀察重點，恢復連線後再看影像和天氣。')+'</p>'+
 (online?'<div class="row-actions"><button class="quiet" data-action="weather">更新沿途天氣</button><button class="quiet" data-action="read-weather" disabled>朗讀天氣</button></div><p id="conditions" role="status" style="white-space:pre-line"></p><p class="fine"><a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> 模型估算 · 近 15 分鐘降水含雪，降雪量不等於積雪深度。未分析鏡頭影像。</p>':'')+
 routes[day].map(key=>{
  const [name,note,url,label,id]=stops[key]
  return '<section><h3>'+name+'</h3><p>'+note+'</p>'+(online?(id?'<button class="quiet full" data-stream="'+key+'">開啟 YouTube 播放器</button>'+link('https://www.youtube.com/watch?v='+id,'在 YouTube 觀看', '無法播放或已結束時，改查下方原站'):'')+link(url,label):'')+'</section>'
 }).join('')+'</article>'
}
export function playStream(button){
 const [name,,,,id]=stops[button.dataset.stream]
 if(!id||!navigator.onLine)return
 const frame=document.createElement('iframe')
 frame.title=name
 frame.src='https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1'
 frame.allowFullscreen=true
 frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.style='width:100%;aspect-ratio:16/9;min-height:200px;border:0;background:#122'
 button.replaceWith(frame)
}
export async function weather(day){
 const out=document.getElementById('conditions'),read=document.querySelector('[data-action="read-weather"]'),refresh=document.querySelector('[data-action="weather"]')
 if(!out||refresh.disabled)return
 const names=locations[day],coord=i=>names.map(n=>areas[n][i]).join(',')
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000)
 refresh.disabled=read.disabled=true
 out.textContent='正在查詢日本當地天氣…'
 try{
  const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+coord(0)+'&longitude='+coord(1)+'&current=temperature_2m,precipitation,snowfall&timezone=Asia%2FTokyo',{cache:'no-store',signal:ctrl.signal})
  if(!r.ok)throw Error()
  const rows=await r.json()
  const lines=names.map((name,i)=>{
   const c=rows[i].current,age=Date.now()-Date.parse(c.time+':00+09:00')
   if(!Number.isFinite(age)||age< -60000||age>1800000||![c.temperature_2m,c.precipitation,c.snowfall].every(Number.isFinite))throw Error()
   return name+' '+c.temperature_2m+'°C，降水 '+c.precipitation+' mm，降雪 '+c.snowfall+' cm'
  })
  out.textContent='日本時間 '+rows[0].current.time.replace('T',' ')+' · 天氣估算\n'+lines.join('\n')
  read.disabled=false
 }catch{out.textContent='天氣資料逾時或無法核對，請稍後重試。'}
 finally{clearTimeout(timer);refresh.disabled=false}
}
