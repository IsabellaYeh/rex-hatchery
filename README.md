# Rex & Lambo 深海孵龍站

在深海研究站孵出 9 條海龍，養大牠們，跟 Rex 和 Lambo 一起出 9 種任務，最後蓋一座海底城。給小朋友玩的版本：沒有廣告、沒有付費，也不會收集任何個人資料。

**直接玩：** https://isabellayeh.github.io/rex-hatchery/

## 在 iPad 上像 App 一樣玩
1. 用 Safari 打開上面的網址。
2. 按分享按鈕，選「加入主畫面」。
3. 之後從主畫面的「孵龍站」圖示打開，就是全螢幕，沒有網址列。

第一次打開後遊戲會存一份在裝置上，沒有網路也能開。有新版時，連上網再打開一次就會換成新版。畫面左下角的小字（例如 `12/27-v8 web`）是版本。

## 存檔
- 進度只存在玩的那台裝置、那個瀏覽器裡。
- 從主畫面圖示打開和在 Safari 分頁裡打開，iPad 會當成兩個不同的地方，進度不會互通。
- 清掉瀏覽器資料、換裝置或換玩法以前，先在圖鑑的 💾 複製備份碼存好（例如貼到備忘錄），之後貼回來就能接著玩。

## 美術和音效來源
- Rex、Lambo 和 9 條第五季海龍的圖，都是作者自己的原創角色和美術（Rex & Lambo / Rex Story Time），版權屬於作者，請勿拿去其他地方使用。
- 部分場景、特效和按鈕用了 [Kenney](https://www.kenney.nl) 的素材（Fish Pack、Particle Pack、UI Pack、Tower Defense (top-down)），授權是 Creative Commons Zero（CC0 1.0），這裡寫出來表示感謝。
- 音效是遊戲裡用程式即時合成的，沒有使用外部音檔。
- 圖鑑裡深海生物的科學小知識還是草稿，請大人先確認。

## 新任務：漢字召喚師（v36 RPG 龍之戰鬥＋招式工房試玩）
- 任務選單第一張卡；水流之門、暖光熔窟、珊瑚守護陣共三道門。依筆順完成元素字，再寫動詞。
- 20 個繁體字，前三道門以水、火、木、打、守進行召喚及攻防，解鎖其他 15 字後可自由施法。自製簡化筆畫路徑；判定檢查起訖、方向、路徑與長度，屬描寫練習，不是通用手寫 OCR，也不是教育部標準字形認證。
- 玩法參考 [中文召喚師](https://chinese-summon.pages.dev/)（timi每天工作室），原遊戲的程式、圖片、音檔及筆畫資料未取用。標準筆順可參考 [教育部筆順學習網](https://stroke-order.learningweb.moe.edu.tw/)。
- 點地圖移動 Rex，敵人接近，漢字化成攻擊投射物。每道門清除兩至三個暗晶，首次獎勵 4 珍珠（全關合計 12），重玩不重複領取；沿用既有存檔鍵、備份碼和時間休息機制。所有手寫路徑在畫面記憶體中處理，不傳輸、不保留。
- 招式工房：由 2～3 張已解鎖卷軸組成自創招式，必填中文與英文名稱（例如「水龍衝擊 / Water Dragon Blast」）。可試打暗晶、儲存最多 8 招、編輯刪除、裝備及卸下。實戰須依次寫完所有漢字，投射物顯示中英文名稱；含「守」的組合會啟動短暫護盾。試招不計入任務，不發放珍珠。招式隨原存檔保存，通關不覆蓋招式簿。
- 相關檔案：`summon.html`、`summon-ui.js`、`summon-rules.js`、`summon-rpg.js`（任務入口及發獎在 `index.html`，離線快取在 `sw.js`）。
- 單元測試：`node tests/summon-rules.test.cjs`、`node tests/summon-workshop.test.cjs`。瀏覽器測試：先在本機以 8769 port 啟動靜態伺服器，再用可用的 Playwright 執行 `node tests/summon-browser-test.cjs`。可用 PLAYWRIGHT_MODULE、CHROME_PATH 指定已安裝的 Playwright 和 Chrome。

- 工房瀏覽器驗收：`REX_TEST_URL=http://127.0.0.1:8777/ node tests/summon-workshop-browser.test.cjs`（沿用已安裝的 Playwright 與 Chrome）。

- V36 戰鬥：沿用 Rex 原創海龍立繪作為陪伴角色，遊戲內水／火／木分別以水波、火焰、葉片護盾視覺攻擊。暗晶有 2 HP，水剋炎晶、火剋冰晶、木剋流晶，命中弱點造成 2 HP 傷害，其他攻擊 1 HP；效果僅為這個小遊戲的機制，不新增動畫正史。招式蓄力、龍前移、漢字飛行、命中與中英名稱皆可見。未增減 20 個原筆畫模板。
