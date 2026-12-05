# V6 預覽驗收

[部署預覽](https://japan-family-v6-preview.iamcobe0814.chatgpt.site/) · 2027 年 1 月 16–20 日東京與越後湯澤行程。正式版維持在原分支。

| 階段 | GitHub 提交 | 可重跑的驗證 |
| --- | --- | --- |
| 32 場景、官方來源與照片授權 | 4670da0 | `node --test tests/scene-data.mjs` |
| 每日動線、路網、底圖與高程 | 9c2ba95 | `node --test tests/route-data.mjs` |
| 地圖介面、語音、住宿、拍照、離線包 | 3d8124f | `python tests/browser-acceptance.py chromium`、`python tests/browser-acceptance.py webkit` |
| 預覽主機離線入口修正 | cccfae4 | `node scripts/offline-manifest.mjs --check`、瀏覽器斷線重開 |

瀏覽器腳本在本機啟動相同網站檔案，首次下載完成後關掉來源伺服器，再從新分頁操作退稅、開圖、讀音檔。Chromium 額外啟用瀏覽器斷網模擬。兩引擎報告與截圖在本目錄。測試涵蓋四組手機直向尺寸、橫向與桌面。實體相機、喇叭及日本現地定位仍需實機驗收。Linux WebKit 沒有可用音訊輸出時可設 NAVIGATOR_WEBKIT_NO_AUDIO_DEVICE=1，該項會列在報告 limitations。

60 個外部頁面及圖片的實際 HTTP 結果見 source-checks.json。兩頁東京 Metro 在程式讀取時回應 403。map-tiles.json 記錄兩張線上圖磚的實際解碼結果。15 張內嵌照片涵蓋 14 個原始場景，其餘場景可從來源面板開啟原始指引。外部來源需要連線。

已從部署網址直接開啟首頁，確認五日日期、成田與上野地標、操作面板可見，並在正式 HTTPS 預覽網域讀到「離線包就緒」。預覽部署識別碼為 appgdep_6b1407cabca88191af985d64cd87d6a5。
