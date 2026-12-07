// Based on https://www.narita-airport.jp/en/access/train/railway-route-2/
export function terminalGuide(departure,photos){
 const stop=(level,title,detail)=>'<li><b>'+level+'</b><div><strong>'+title+'</strong>'+detail+'</div></li>'
 const photo=(id,label)=>'<button data-photo="'+id+'"><img src="'+photos[id].file+'" alt="'+label+'">'+label+'</button>'
 const arrival=stop('1F','國際線到達大廳','<div class="gate-pair">'+photo('arrive-a','A 區')+photo('arrive-b','B 區')+'</div>兩區都跟著「鉄道 Railway」往地下走。')+
 stop('B1','鐵路指標','下樓後直走，找 Keisei 京成／Skyliner 售票處。')+
 stop('B1','京成閘口','核對往京成上野的車次與月台，留意相鄰的 JR 閘口。')
 const outbound=stop('B1','空港第2ビル駅','出閘跟著「第2ターミナル」往 T2。')+
 stop('↑','自動門前右側','搭右側手扶梯上 3F。需要電梯時跟著「エレベーター」。')+
 stop('3F','國際線出發大廳','查 CI105 櫃台。免稅商品先辦海關確認，再託運。')
 return '<section class="terminal"><strong>成田 T2 · 離線樓層動線</strong><small>依機場指引繪製，樓層間移動示意，非比例平面圖</small>'+
 '<details '+(departure?'':'open')+'><summary>抵達　1F → B1</summary><ol>'+arrival+'</ol></details>'+
 '<details '+(departure?'open':'')+'><summary>回程　B1 → 3F</summary><ol>'+outbound+'</ol></details></section>'
}
