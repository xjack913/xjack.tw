# xjack.tw 雙語化（繁體中文＋英文）設計

2026-12-04｜狀態：草稿，待 XJack 核准

## 1. 為什麼做

xjack.tw 目前只有繁體中文。XJack 希望外國人也看得懂他是誰、在做什麼。英文版的讀者依優先順序：

1. **海外跑者**（最重要）
2. 潛在合作夥伴
3. 投資人
4. 學術圈

所以英文版的重點是讓海外跑者一進來就知道：這是 RQ 跑力的創辦人、做跑步科學化訓練的人，而且這個人很好玩。合作夥伴要找得到聯絡方式。

## 2. 目標、非目標、反目標

**目標**
- 介面、首頁、角色檔案、成就、裝備、小工具都有完整英文版。
- 英文版能被 Google 以英文收錄（獨立網址＋hreflang）。
- 每一頁都能一鍵在中英文之間切換到「同一頁」。

**非目標（XJack 2026-12-04 定案）**
- 冒險日誌 205 篇**不翻譯**，維持中文原文。
- 桐爸日記漫畫 89 話**不翻譯**，圖和圖說都維持中文。
- RSS 不出英文版。

**反目標（就算技術上能動也算失敗）**
- 英文讀起來像機器翻譯。個人品牌的價值來自「真實的人」（repo 鐵則 1），英文要保留 XJack 的口語、玩家梗與自嘲。
- 改到任何現有中文網址，或中文頁的內容、SEO、結構化資料退步。
- 英文頁中間夾一大段沒翻的中文，卻沒標示是中文。

## 3. 限制

- Astro 7.3.8（鎖版本）、`@astrojs/sitemap` 3.7.4、GitHub Pages 靜態部署，沒有伺服器，不能依 `Accept-Language` 轉址。
- 隱私規則照舊：本名只放角色檔案頁（首頁 `<title>`、JSON-LD alternateName、llms.txt 例外）；桐桐不放正臉；不寫學校、住家。英文版一樣適用。
- 用字規則照舊：不寫「娶／嫁」（英文寫 married）、不寫舊粉專名、稱號是「桐爸」、AI 一律寫 AI 不寫模型名。
- 公開頁面維持淺底深字、對比 ≥ 7:1（見記憶「公開網頁淺色高對比」）。
- 改版先在本機建置給 XJack 看，他說 OK 才 push 到 main（push 就部署）。
- **一次全部上線**，不分批：全部英文頁在 `feat/bilingual-en` 分支做完、XJack 本機看過，才合併進 main。這樣不用設計「只有部分英文頁」的過渡狀態。（實作者的判斷）

## 4. 考慮過的做法

| 做法 | 內容 | 取捨 | 結果 |
|---|---|---|---|
| **A. 同站 `/en/` 子路徑** | 中文網址不動，英文放 `/en/...`，hreflang 串兩版 | 要多維護一份英文文案；SEO 權重集中在同一網域 | **XJack 選這個** |
| B. 同頁 JS 切換 | 一頁內用 JS 換字 | 搜尋引擎只看得到中文，海外跑者搜不到，等於白做 | 不採用 |
| C. `en.xjack.tw` 子網域 | 英文獨立一個站 | 多一套部署與 DNS，SEO 權重拆兩站，對個人網站太重 | 不採用 |

## 5. 已定案的設計

### 5.1 網址與頁面

中文網址全部不動。英文頁：

| 中文 | 英文 |
|---|---|
| `/` | `/en/` |
| `/about/` | `/en/about/` |
| `/timeline/` | `/en/timeline/` |
| `/projects/` | `/en/projects/` |
| `/tools/` | `/en/tools/` |
| `/tools/clock/` | `/en/tools/clock/` |
| `/tools/pdf-to-png/` | `/en/tools/pdf-to-png/` |

冒險日誌（`/blog/...`）、桐爸日記（`/tongdad/...`）、主題頁、舊網址轉址頁**沒有英文版**。

### 5.2 語言切換

- 頁首放一個「中文／EN」切換鈕，連到對應語言的同一頁。
- 只有中文的頁面（文章、漫畫），切換鈕的 EN 連到英文首頁 `/en/`。
- **不依瀏覽器語言自動轉址**（靜態站做不到伺服器轉址，用 JS 轉會干擾收錄）。也不用 cookie／localStorage 記住偏好。

### 5.3 英文版導覽列

沿用遊戲角色檔案的說法，第一次來的外國人也看得懂：

| 中文 | 英文 | 連到 |
|---|---|---|
| 角色檔案 | Character | `/en/about/` |
| 成就 | Achievements | `/en/timeline/` |
| 裝備 | Gear | `/en/projects/` |
| 冒險日誌 | Adventure Log（中文） | `/blog/` |
| 桐爸日記 | Tong Dad's Diary（中文） | `/tongdad/` |
| 小工具 | Tools | `/en/tools/` |

連到中文區的兩項要有看得到的「中文」標示（例如小標籤「in Chinese」），並帶 `hreflang="zh-Hant-TW"`。

### 5.4 英文首頁

- 結構跟中文首頁相同（角色卡、成就分段圖、裝備、文章），但**角色卡第一句先講跑步**：RQ 跑力創辦人、跑步科學化訓練推廣者；桐爸、魔獸玩家放後面當個性。
- 首頁的「冒險日誌最新文章」和「世界頻道」精選貼文都是中文內容：保留，但標題旁加「in Chinese」標示，並在區塊標題下一行說明這些是中文文章。
- 合作夥伴入口：首頁和角色檔案都要有「Work with me / Contact」區塊（聯絡管道見 §7 待定）。

### 5.5 資料檔的英文怎麼放

原則：**英文跟中文放在同一筆資料旁邊**，新增中文時一眼就看到英文欄位還空著。

- `site.ts`：`person` 加 `en` 物件（intro、tagline、hello、motto、belief、roles、title、classes、stats 的 name／note、knowsAbout），`nav`、`pageDescriptions` 各加英文版。
- `milestones.ts`：每筆加選填的 `en?: { title: string; short?: string; text?: string; linkLabel?: string }`。128 筆**全部翻**。`link` 指向中文貼文的，連結文字寫「Post (in Chinese)」之類。
- `about.ts`、`projects.ts`、`now.ts`、`media.ts`、`academic.ts`、`tools.ts`：同樣每筆加 `en`。
- `media.ts` 的媒體報導標題是中文媒體原標題：保留原標題，旁邊加一行英文說明（媒體名稱＋這則在講什麼）。
- 元件裡寫死的中文字（按鈕、標題、「看全部成就」、「存檔完成，下次見。」、跳到主要內容等）集中到一個 `src/i18n/ui.ts` 字典，元件用 `t(lang, key)` 取。

**缺英文時的行為**：建置照常通過；英文頁該欄位顯示中文，元素加 `lang="zh-Hant-TW"` 並附「in Chinese」小標示（符合反目標第三條），建置輸出列出「缺英文的資料清單」。這樣每週一的「同步個人網站」排程（只加文章、漫畫）不會因為少英文而建置失敗。上線那一版的缺英文清單必須是空的。

**中文角色檔案頁底部的「In English」簡介**：改成一行「Read this page in English →」連到 `/en/about/`，簡介全文搬到英文版角色檔案的開頭。（實作者的判斷）

### 5.6 元件與版型

- `Base.astro` 加 `lang` prop（`'zh' | 'en'`，預設 `'zh'`）：控制 `<html lang>`（`zh-Hant-TW`／`en`）、`og:locale`（`zh_TW`／`en_US`，另一種放 `og:locale:alternate`）、`<title>` 組法、預設描述、跳到主要內容的字。
- 有英文版的頁面輸出 hreflang：`zh-Hant-TW`、`en`、`x-default`（指向中文）。只有中文的頁面不輸出 hreflang。
- 英文頁用同一套 CSS、同一個字型組合（Noto Sans TC 本身有拉丁字母，Barlow Condensed 用在數字）。
- 頁面實作方式：抽出共用的頁面元件（例如 `HomePage.astro` 收 `lang`），`src/pages/index.astro` 和 `src/pages/en/index.astro` 都只是薄薄一層呼叫它，避免兩份版面各改各的。

### 5.7 SEO 與結構化資料

- canonical：各自指向自己（英文頁 canonical 是 `/en/...`）。第二期例外：英文單篇內容頁（`/en/blog/<slug>/`、`/en/tongdad/<slug>/`）指回中文頁（見 `docs/superpowers/plans/2026-12-04-bilingual-en-blog-tongdad.md`）。
- 網站地圖：用 `@astrojs/sitemap` 的 `i18n` 選項輸出 `xhtml:link` alternate；英文頁也套原本的 lastmod 邏輯（有日期的才寫）。
- JSON-LD：Person `@id` 中英文共用 `/#person`（同一個人），英文頁的 Person `description`、`jobTitle`、`knowsAbout` 用英文；WebSite 中文 `inLanguage: 'zh-Hant-TW'`，英文頁加一個 `@id` 為 `/en/#website`、`inLanguage: 'en'` 的 WebSite。本名規則照中文版（只有首頁與角色檔案帶 Hung-Wei Hsu）。
- `llms.txt`：維持一份，最後加一段英文摘要並列出英文頁網址。
- 英文頁 OG 分享圖：先沿用中文版的圖（`check-og.mjs` 照檢查）；英文專用分享圖不在這次範圍。

### 5.8 小工具

PDF 轉 PNG、搶票大時鐘的畫面文字（含 JS 裡的狀態訊息、錯誤訊息、FAQ、結構化資料的 FAQPage）都要有英文版。搶票時鐘對準的是「中原標準時間」：英文寫 Taiwan time (UTC+8)，說明這是對準臺灣時間的時鐘。

### 5.9 英文文案

- Claude 先寫全部英文，XJack 逐頁看過才上線。
- 語氣：口語、幽默、玩家梗（WoW 術語外國人看得懂），不寫成履歷腔。用「I」第一人稱，跟中文版一樣。
- 固定譯名（初稿，XJack 可改）：
  - 叉傑克 XJack → XJack
  - 桐爸 → Tongdad（稱號）
  - 桐桐 → Tongtong；桐媽 → my wife（或 Tongma）
  - RQ 跑力（公司）→ RQ RunningQuotient
  - 跑力（XJack 2026-12-04 定）：講**公司**寫 **RQ RunningQuotient**；講**跑力這個數字**寫 **Runlevel**（例：角色卡跑步屬性「Runlevel 40」）
  - 徐國峰 → Coach Kuo-Feng Hsu；羅譽寅 → Coach Lo U Ian（沿用 `about.ts` 現有英文簡介的拼法）
  - 全名寫法 XJack Hsu（同現有英文簡介）
- **現有英文簡介是譯名的依據**：`about.ts` 的 `english` 已經上線，譯名表跟它衝突時以它為準。例外是公司名：XJack 定的「RQ RunningQuotient」優先，簡介裡的「RQ (RunningQuotient)」搬到英文版時跟著改。唯一例外是桐爸日記：簡介寫「Tong Dad's Diary」，導覽列與內文統一用 **Tong Dad's Diary**，§5.3 表格的「Tongdad Comics」改成這個；稱號「桐爸」寫 Tong Dad。（實作者的判斷，XJack 審稿時可改）
  - 冒險日誌 → Adventure Log；成就 → Achievements；裝備 → Gear；角色檔案 → Character
  - 傳說／史詩／稀有 → Legendary／Epic／Rare

### 5.10 驗證

- `npm run build` 通過，`check-og.mjs` 通過。
- 新增一個建置後檢查：每個英文頁都有對應中文頁、兩邊 hreflang 互相指到；英文頁 `<html lang="en">`；缺英文的資料清單印出來。
- 本機 `astro preview` 用桌機與 360px 手機寬度看過英文頁（導覽列英文字比較長，手機一行排不下時要調整）。
- 上線後用 Search Console 的網址檢查看 `/en/` 能不能被收錄。

## 6. 交給實作者決定的部分

- `t()` 字典的 key 命名、檔案切法。
- 共用頁面元件怎麼切、prop 怎麼傳。
- 切換鈕的視覺樣式（遵守品牌色海軍藍 #1E3A5F＋橘 #FF6B35、高對比）。
- 建置後檢查要寫成新腳本還是併進 `check-og.mjs`。

## 7. XJack 已決定

- **合作聯絡管道**（2026-12-04）：「Work with me」區塊放 **LinkedIn 加社群連結**，不公開信箱、不做表單。LinkedIn 排第一個、寫一句「For partnerships, reach me on LinkedIn」。LinkedIn 網址含本名，照現有規則只放在首頁與角色檔案（這兩頁本來就帶本名）。
