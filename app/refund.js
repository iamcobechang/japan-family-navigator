// Official guidance checked 2026-12-08. Keep this page usable without a network.
export function refundGuide(link){
 return `<article class="refund">
 <p class="warn">1/20 成田 T2 主樓 3F · 安檢前<br>先帶齊護照和全部退稅品完成海關確認，再把行李交給華航。</p>
 <h3>① 市區購物｜先付含稅價</h3>
 <p>2026/11/1 起適用新制。在有辦理免稅的店，符合資格的購物者同店、同日購買適用商品合計未稅滿 ¥5,000，結帳時出示本人護照，請店員辦理免稅購買登記。</p>
 <p>問清楚退款業者、方式、手續費與期限，依店家要求登記，保留收據及退款說明。只有一般收據，不能到機場補辦店內免稅登記。</p>
 <button class="quiet" data-sound="21">播放日文 · 詢問退稅方式</button>
 <h3>② 打包｜按購物者逐張核對</h3>
 <p>購買日起 90 天內由本人攜貨出境。同一筆免稅交易少一件，整筆都不能退。例如同張免稅單買了三盒餅乾，在日本吃掉一盒，另外兩盒也退不了。旅途中要吃的請另結一般帳。</p>
 <p>若兩位大人各用自己的護照購物，分別整理各自商品與單據，兩人都要辦理。把需要查驗的商品放在方便取出的位置。</p>
 <h3>③ 成田海關｜兩種方式擇一</h3>
 <p><b>現場機台</b>　找海關 TAX REFUND 免稅手續機，選語言，依畫面讀取購物者護照，等候結果。領日圓的現金退款機在下一階段才用。</p>
 <p><b>手機</b>　先在 Visit Japan Web 登錄入境許可章資訊，再於 T2 主樓 3F 安檢前指定區連接海關專用 Wi-Fi，開啟 Visit Japan Web 的免稅出境手續。連線失敗改用現場機台。</p>
 <div class="field-note">網路　Customs_WiFi_For_TaxRefund<br>密碼　jcustoms</div>
 ${link('https://services.digital.go.jp/zh-cmn-hant/visit-japan-web/','Visit Japan Web · 需連網')}
 <button class="quiet" data-sound="28">播放日文 · 託運前辦理確認</button>
 <h3>④ 看結果｜每位購物者各自確認</h3>
 <p><b>綠色 GREEN</b>　該購物者已完成海關確認。接著依店家說明領款或追蹤入帳。</p>
 <p><b>紅色 RED</b>　先別交行李。本人帶護照及全部退稅品到指定海關查驗處，出示商品，等人員確認完成。</p>
 <p>無結果或讀不到護照，留在安檢前向海關求助。已託運的行李無法為退稅取回，完成出境後也無法補辦海關確認。</p>
 <h3>⑤ 領款｜先核對業者再過安檢</h3>
 <p><b>日圓現金</b>　確認店家支援機場領現。T2 主樓 3F 安檢前有現金退款機，安檢後主樓及衛星樓 3F 有 CASH JAPAN。兩側支援業者不同，若指定安檢前領款，先領再過安檢。指定安檢後領款，完成託運、安檢及出境後再找對應機台。</p>
 <p><b>信用卡、電子支付或匯款</b>　依店家指示完成線上登記及查詢。海關確認完成後由店家或退款業者處理，入帳時間依業者。逾期未收到時，備妥收據聯絡店家或業者。</p>
 <p class="fine">指引可離線閱讀。實際確認須使用海關設備或指定網路。以下官方資料需連網。</p>
 ${link('https://www.narita-airport.jp/zh-tc/service/exchange/taxrefund/','成田 T2 機台位置與支援業者')}
 ${link('https://www.customs.go.jp/kaigairyoko/taxrefund.htm','日本海關 · 出境確認')}
 ${link('https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00028.html','日本觀光廳 · 購物及退稅規則')}
 </article>`
}
