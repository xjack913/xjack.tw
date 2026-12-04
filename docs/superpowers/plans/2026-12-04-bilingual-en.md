# xjack.tw 英文版實作計畫

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 `/en/` 底下做出首頁、角色檔案、成就、裝備、小工具的英文版，中文網址與內容不動，冒險日誌與桐爸日記維持中文。

**Architecture:** 每個有英文版的頁面抽成 `src/views/*View.astro`（收 `lang` prop），中文頁 `src/pages/x.astro` 與英文頁 `src/pages/en/x.astro` 都只是一行呼叫。英文字串分兩種：介面字放 `src/i18n/ui.ts` 字典，資料檔的英文放在每筆資料旁的 `en` 欄位。缺英文時顯示中文並加 `lang="zh-Hant-TW" data-missing-en`，由建置後檢查 `scripts/check-i18n.mjs` 列出。

**Tech Stack:** Astro 7.3.8、`@astrojs/sitemap` 3.7.4、Node 24 內建測試（`node --test`，直接跑 `.ts`）。

**Spec:** `docs/superpowers/specs/2026-12-04-bilingual-design.md`（實作前先讀完）

## Global Constraints

- 中文網址一個都不改；中文頁可見文字除了頁首切換鈕、角色檔案底部英文簡介改連結以外，不得改變。
- 英文頁網址：`/en/`、`/en/about/`、`/en/timeline/`、`/en/projects/`、`/en/tools/`、`/en/tools/clock/`、`/en/tools/pdf-to-png/`，其他頁沒有英文版。
- `<html lang>`：中文 `zh-Hant-TW`、英文 `en`；`og:locale`：`zh_TW`／`en_US`。
- hreflang 只出現在有兩種語言的頁面：`zh-Hant-TW`、`en`、`x-default`（指向中文）。
- 不依瀏覽器語言自動轉址，不記語言偏好。
- 譯名：公司 **RQ RunningQuotient**；跑力數字 **Runlevel**；桐爸日記 **Tong Dad's Diary**；稱號桐爸 **Tong Dad**；全名 **XJack Hsu**；國峰 **Coach Kuo-Feng Hsu**；羅譽寅 **Coach Lo U Ian**；桐桐 **Tongtong**；桐媽 **my wife**（或 Tongma）；冒險日誌 **Adventure Log**；成就 **Achievements**；裝備 **Gear**；角色檔案 **Character**；傳說／史詩／稀有 **Legendary／Epic／Rare**；中原標準時間 **Taiwan time (UTC+8)**。
- 英文語氣：第一人稱「I」、口語、幽默、玩家梗，不寫成履歷腔、不像機器翻譯。
- 本名 Hung-Wei Hsu 與 LinkedIn 只出現在首頁與角色檔案（中英文都一樣）。
- 用字：結婚寫 married（不用「娶／嫁」的意思）、AI 一律寫 AI 不寫模型名、不寫舊粉專名。
- 「Work with me」區塊：LinkedIn 排第一，一句「For partnerships, reach me on LinkedIn」，接著其他社群連結；不放信箱、不做表單。
- 品牌色海軍藍 `#1E3A5F`＋橘 `#FF6B35`，文字對比 ≥ 7:1，內文 18px。
- 每個 commit 訊息結尾加 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。不 push，等 XJack 本機看過。

## Review Focus

1. **中文頁被意外改到**：抽出 View 時漏掉 prop、改到結構化資料。→ Task 1 先存 main 的建置結果，Task 10 逐頁比對中文頁可見文字。
2. **英文頁夾著沒標示的中文**：元件裡寫死的中文（alt、aria-label、按鈕、前端腳本訊息）。→ Task 2 的檢查掃描英文頁所有可見文字、`alt`、`aria-label`、`title`、前端訊息 JSON，凡是不在 `lang="zh-Hant-TW"` 元素內的中日韓文字都算錯。
3. **切換鈕在沒有英文版的頁面**（文章、漫畫、主題頁、404）：要連到 `/en/`，不能連到不存在的 `/en/blog/...`。→ Task 1 測試 `switchTarget`。
4. **沒有結尾斜線的網址**（`/en`、`/en/about`）：`trailingSlash: 'ignore'` 下兩種都會被打開。→ Task 1 測試 `langFromPath('/en')`、`zhPathOf('/en/about')`。
5. **手機 360px 寬的英文導覽列**：英文選單字較長，加上切換鈕可能擠爆。→ Task 3 最後一步用內建瀏覽器 360px 看過。

---

### Task 1：語言工具函式與測試環境

**Files:**
- Create: `src/i18n/lang.ts`、`src/i18n/localize.ts`、`tests/lang.test.ts`、`tests/localize.test.ts`
- Modify: `package.json`（加 `"test": "node --test tests/"`）

**Interfaces:**
- Produces（`src/i18n/lang.ts`，檔案內不得有無副檔名的 import，讓 Node 能直接跑）：
  - `type Lang = 'zh' | 'en'`
  - `const EN_PAGES: readonly string[]` ＝ `['/', '/about/', '/timeline/', '/projects/', '/tools/', '/tools/clock/', '/tools/pdf-to-png/']`（中文路徑）
  - `langFromPath(pathname: string): Lang`
  - `zhPathOf(pathname: string): string`（去掉 `/en` 前綴、補結尾斜線）
  - `enPathOf(zhPath: string): string | null`（不在 `EN_PAGES` 回 `null`）
  - `alternates(pathname: string): { zh: string; en: string } | null`
  - `switchTarget(pathname: string): string`
  - `htmlLang(lang: Lang): 'zh-Hant-TW' | 'en'`、`ogLocale(lang: Lang): 'zh_TW' | 'en_US'`
  - `localePath(lang: Lang, zhPath: string): string`（給元件產生連結：英文且有英文版就加 `/en`，否則回中文路徑）
- Produces（`src/i18n/localize.ts`）：
  - `type Localized = { value: string; fallback: boolean }`
  - `pick<T extends object, K extends keyof T>(item: T & { en?: Partial<Pick<T, K>> }, key: K, lang: Lang): Localized`（英文缺值、空字串都算 fallback，回中文）

- [ ] **Step 1：存基準建置**：用 `git worktree add <scratchpad>\xjack-main main` 開一份 main，在那裡 `npm ci && npm run build`，把 `dist` 留在 `<scratchpad>\xjack-main\dist` 當基準（下稱 `dist-main`），Task 4～8、10 比對用。不用 `git stash`。
- [ ] **Step 2：寫失敗的測試** `tests/lang.test.ts`：
  ```ts
  assert.equal(langFromPath('/en'), 'en');
  assert.equal(langFromPath('/en/about'), 'en');
  assert.equal(langFromPath('/blog/1310/'), 'zh');
  assert.equal(langFromPath('/enroll/'), 'zh');           // 不是 /en/ 前綴
  assert.equal(zhPathOf('/en/about'), '/about/');
  assert.equal(zhPathOf('/en/'), '/');
  assert.equal(enPathOf('/tools/clock/'), '/en/tools/clock/');
  assert.equal(enPathOf('/blog/1310/'), null);
  assert.deepEqual(alternates('/en/timeline/'), { zh: '/timeline/', en: '/en/timeline/' });
  assert.equal(alternates('/tongdad/read/'), null);
  assert.equal(switchTarget('/about/'), '/en/about/');
  assert.equal(switchTarget('/en/about'), '/about/');
  assert.equal(switchTarget('/blog/fb-1/'), '/en/');
  assert.equal(switchTarget('/404'), '/en/');
  assert.equal(localePath('en', '/blog/'), '/blog/');
  assert.equal(localePath('en', '/projects/'), '/en/projects/');
  ```
  `tests/localize.test.ts`：`pick({ title: '中', en: { title: 'EN' } }, 'title', 'en')` → `{ value: 'EN', fallback: false }`；`en` 缺、`en.title === ''` 都回 `{ value: '中', fallback: true }`；`lang === 'zh'` 永遠回中文且 `fallback: false`。
- [ ] **Step 3：跑 `npm test`**，預期 FAIL（找不到模組）。
- [ ] **Step 4：實作兩個檔案。**
- [ ] **Step 5：跑 `npm test`**，預期全部 PASS。
- [ ] **Step 6：Commit** `feat(i18n): 語言路徑與資料取英文的工具函式`

### Task 2：建置後雙語檢查

**Files:**
- Create: `scripts/check-i18n.mjs`、`tests/check-i18n.test.mjs`
- Modify: `package.json` 的 `build`：`astro build && node scripts/check-og.mjs && node scripts/check-i18n.mjs`

**Interfaces:**
- Produces：`export function checkPage({ path, html, exists }): { errors: string[]; missing: string[] }`，`exists(path) => boolean` 判斷 dist 裡有沒有某頁。直接執行時走訪 `dist/**/index.html`，印出錯誤與缺英文清單；有錯誤就 `process.exit(1)`；環境變數 `I18N_STRICT=1` 時缺英文也算錯誤。
- 規則：
  - 英文頁（路徑以 `/en/` 開頭）：`<html lang="en">`；有 `hreflang="zh-Hant-TW"`、`hreflang="en"`、`hreflang="x-default"` 三個 alternate，且指到的中文頁 `exists`；canonical 是自己。
  - 中文頁：在 `EN_PAGES` 裡就要有三個 hreflang；不在就不能有任何 hreflang。中文頁 hreflang 指到的英文頁不存在時，一般模式只警告，`I18N_STRICT=1` 才算錯誤（英文頁是 Task 4～8 逐頁加的）。
  - 英文頁的中日韓文字（`/[㐀-鿿豈-﫿　-〿＀-￯]/`）：可見文字、`alt`、`aria-label`、`title`、`content`（meta）、`<script type="application/json" data-i18n>` 內容，不在 `lang="zh-Hant-TW"` 元素（含子孫）裡就算錯誤，錯誤訊息帶前 30 字。`<script type="application/ld+json">` 不檢查。
  - 每個 `data-missing-en` 元素記一筆 `missing`（帶 `data-missing-en` 的值，例如 `milestones[2016-03-15].text`）。
  - HTML 解析：不加新套件，用正規表示式剝標籤即可（站上 HTML 是自己產的、結構固定）；`lang="zh-Hant-TW"` 範圍用簡單的標籤堆疊追蹤。

- [ ] **Step 1：寫失敗的測試**，用內嵌的小段 HTML：英文頁缺 `x-default` → 一個錯誤；英文頁 `<p>你好</p>` → 一個錯誤；`<span lang="zh-Hant-TW">冒險日誌</span>` → 無錯誤；`<img alt="叉傑克">` → 錯誤；`<span data-missing-en="now[0].text" lang="zh-Hant-TW">…</span>` → `missing.length === 1`、無錯誤；中文文章頁有 hreflang → 錯誤。
- [ ] **Step 2：`npm test` 確認 FAIL。**
- [ ] **Step 3：實作 `checkPage` 與執行入口。**
- [ ] **Step 4：`npm test` PASS。**此時 `npm run build` 會因中文頁還沒有 hreflang 而失敗，屬預期，Task 3 修好。
- [ ] **Step 5：Commit** `test(i18n): 建置後檢查 hreflang 與英文頁夾帶中文`

### Task 3：版型、頁首、頁尾、切換鈕、介面字典

**Files:**
- Create: `src/i18n/ui.ts`、`tests/ui.test.ts`、`src/components/Tx.astro`、`src/components/LangSwitch.astro`
- Modify: `src/layouts/Base.astro`、`src/components/Header.astro`、`src/components/Footer.astro`、`src/data/site.ts`（`nav` 改成 `navFor(lang)`）、`src/pages/404.astro`

**Interfaces:**
- Consumes：Task 1 的 `Lang`、`alternates`、`switchTarget`、`htmlLang`、`ogLocale`、`localePath`、`Localized`。
- Produces：
  - `src/i18n/ui.ts`：`const ui = { zh: {...}, en: {...} }`，`t(lang: Lang, key: UiKey): string`，`type UiKey = keyof typeof ui.zh`。
  - `Tx.astro` props `{ v: Localized; html?: boolean; as?: string; field?: string }`：`fallback` 時輸出 `<as lang="zh-Hant-TW" data-missing-en={field}>`＋小標示「in Chinese」；`html` 為真用 `set:html`。
  - `Base.astro` 新增 prop `lang?: Lang`（預設 `'zh'`）。
  - `navFor(lang: Lang): { href: string; label: string; zhOnly?: boolean }[]`：英文 Character／Achievements／Gear／Adventure Log（zhOnly，連 `/blog/`）／Tong Dad's Diary（zhOnly，連 `/tongdad/`）／Tools。
- 規則：
  - `Base` 依 `alternates(Astro.url.pathname)` 輸出三個 hreflang；`og:locale:alternate` 只在有對應頁時輸出；英文頁標題組法 `${title}｜XJack`，首頁 `XJack (Hung-Wei Hsu)｜Founder of RQ RunningQuotient, Tong Dad`；英文預設描述用 `person.en.intro`＋`person.en.motto`（Task 4 補資料，這裡先用 `ui` 的暫字也行，但 Task 4 結束時要換掉）。
  - `zhOnly` 的選單項目帶 `hreflang="zh-Hant-TW"`，文字後加小標籤 `<span lang="zh-Hant-TW">中文</span>`。
  - 英文頁頁首品牌字只顯示「XJack」與標誌，`aria-label`「XJack home」。
  - 切換鈕顯示「中文 / EN」，目前語言加粗不可點，另一個連 `switchTarget(path)`，帶正確 `hreflang` 與 `lang`。
  - 404 是單一檔案：中英兩段文字都放（英文段 `lang="en"`、連 `/en/`）。
  - `tests/ui.test.ts`：`ui.en` 與 `ui.zh` 的 key 完全相同；`ui.en` 的值不含中日韓文字。
- [ ] **Step 1：寫 `tests/ui.test.ts`，`npm test` FAIL。**
- [ ] **Step 2：實作 `ui.ts`、`Tx.astro`、`LangSwitch.astro`，改 Base／Header／Footer／site.ts／404。**中文頁傳 `lang` 預設值，不改任何中文頁呼叫。
- [ ] **Step 3：`npm test` PASS；`npm run build` 通過 check-og 與 check-i18n**（還沒有英文頁，中文頁指向英文頁的部分只出警告）。
- [ ] **Step 4：內建瀏覽器開 `npm run preview`，360px 與桌機各看一次頁首。**看完把 preview 伺服器與子程序關乾淨（Windows 要查埠）。
- [ ] **Step 5：Commit** `feat(i18n): 版型語言屬性、hreflang、語言切換鈕`

### Task 4：首頁英文版

**Files:**
- Create: `src/views/HomeView.astro`、`src/pages/en/index.astro`
- Modify: `src/pages/index.astro`（改成 `<HomeView lang="zh" />`）、`src/data/site.ts`（`person.en`）、`src/data/now.ts`、`src/data/projects.ts`（首頁精選用到的欄位）、`src/lib/milestones.ts`（`laps()` 的「新手村」標題）、`src/components/CharacterCard.astro`、`LapChart.astro`、`PostList.astro`、`ProjectRow.astro`、`FbFeed.astro`、`FbPage.astro`

**Interfaces:**
- Consumes：Task 1、3 的全部。
- Produces：
  - `person.en: { intro; tagline; hello; motto; belief; title; roles: string[]; classes: {kind; name}[]; stats: {name; note}[]; knowsAbout: string[]; portraitAlt: string }`（`stats` 只翻 name、note，數值共用；跑步那格 note 寫 Runlevel）。
  - `now` 每筆 `en?: { kind?; label?; text?; progress? }`，`nowUpdated` 共用。
  - `projects` 每筆 `en?: { name?; period?; status?; summary?; flavor?; urlLabel?; imageAlt? }`；`qualityLabelFor(lang)`。
  - 所有被首頁用到的元件加 `lang: Lang` prop（預設 `'zh'`）。
  - `PostList` 在英文頁：文章標題包 `<span lang="zh-Hant-TW">`、標題前加「in Chinese」標籤；區塊下一行說明「My Adventure Log is written in Chinese.」。
- 內容規則：英文角色卡 `hello` 第一句先講 RQ RunningQuotient 與跑步科學化訓練，桐爸與魔獸放後面；首頁加「Work with me」區塊（依 Global Constraints）。
- [ ] **Step 1：抽出 `HomeView`，中文首頁改一行呼叫，`npm run build` 後跟 `dist-main/index.html` 比可見文字，必須相同。**
- [ ] **Step 2：補 `person.en`、`now`、`projects` 的英文與元件 `lang` prop，建立 `src/pages/en/index.astro`。**
- [ ] **Step 3：`npm run build`，check-i18n 對 `/en/` 無錯誤、`missing` 為 0。**
- [ ] **Step 4：Commit** `feat(i18n): 首頁英文版`

### Task 5：角色檔案英文版

**Files:**
- Create: `src/views/AboutView.astro`、`src/pages/en/about.astro`
- Modify: `src/pages/about.astro`、`src/data/about.ts`、`src/data/media.ts`、`src/data/academic.ts`

**Interfaces:**
- `profile`、`story`（heading、paragraphs）、`beliefs` 每筆加 `en`；`story[].en.paragraphs` 與中文段數不必相同。
- `english` 常數移除；文字（公司名改 RQ RunningQuotient）放到英文版角色檔案開頭當導言。中文頁原本「In English」區塊改成一行 `<a href="/en/about/" hreflang="en" lang="en">Read this page in English →</a>`。
- `media` 每筆加 `en?: { note: string }`：一句英文說明（媒體名＋講什麼），原標題保留並包 `lang="zh-Hant-TW"`。
- `academic`：論文、專利原本是英文的照用，中文的加 `en`。
- 延伸閱讀連結的標題是中文文章，包 `lang="zh-Hant-TW"`；`readingLink` 的「主題「X」」標籤英文寫 `Topic: ` 加中文標籤名。
- 英文版加「Work with me」區塊（同首頁）；`ProfilePage` 的 `url` 用英文網址、`inLanguage: 'en'`。
- [ ] **Step 1：抽 `AboutView`，中文頁比對 `dist-main`，只有底部英文簡介那段不同。**
- [ ] **Step 2：補英文資料、建立英文頁。**
- [ ] **Step 3：`npm run build`，`/en/about/` 無錯誤、`missing` 0。**
- [ ] **Step 4：Commit** `feat(i18n): 角色檔案英文版`

### Task 6：成就英文版（128 筆）

**Files:**
- Create: `src/views/TimelineView.astro`、`src/pages/en/timeline.astro`、`tests/milestones-en.test.ts`
- Modify: `src/pages/timeline.astro`、`src/data/milestones.ts`、`src/lib/milestones.ts`

**Interfaces:**
- `Milestone` 加 `en?: { title: string; short?: string; text?: string; linkLabel?: string }`。
- `categoriesFor(lang: Lang): Record<MilestoneCategory, string>`（英文：Business／Study／Running／Family／Investing／Creative／Fan Page／Media & Talks／Life）。
- `laps(lang: Lang = 'zh')`：英文新手村標題「Starting zone: NDHU CSIE & GAMELab」，短標「Starting zone」。
- `link` 指到中文內容（粉專、站內文章）時，英文 `linkLabel` 寫「Post (in Chinese)」或「Read (in Chinese)」，連結帶 `hreflang="zh-Hant-TW"`。
- `tests/milestones-en.test.ts`：每一筆都有 `en.title`；有 `text` 的都有 `en.text`；有 `short` 的都有 `en.short`；`en` 各欄位不含中日韓文字。（這個測試會 import `src/data/milestones.ts`；它若有無副檔名 import 就改成 `.ts` 或把測試改成讀檔解析，實作者擇一。）
- 翻譯分三批 commit（2003–2015、2016–2021、2022–2026），每批後跑測試。
- [ ] **Step 1：寫測試，FAIL。**
- [ ] **Step 2：抽 `TimelineView`、`categoriesFor`、`laps(lang)`，中文頁比對 `dist-main` 相同。**
- [ ] **Step 3～5：三批翻譯，每批翻完 commit** `feat(i18n): 成就英文 <年份範圍>`。測試在檔案開頭用常數 `TRANSLATED_UNTIL`（年份）只檢查到該年，每批更新它，最後一批設成 `Infinity`，`npm test` PASS。
- [ ] **Step 6：`npm run build`，`/en/timeline/` 無錯誤、`missing` 0；首頁分段圖英文也無 fallback。Commit** `feat(i18n): 成就英文版`

### Task 7：裝備英文版

**Files:**
- Create: `src/views/ProjectsView.astro`、`src/pages/en/projects.astro`
- Modify: `src/pages/projects.astro`、`src/data/projects.ts`（其餘專案的 `en`）、`ProjectRow.astro`（Task 4 已加 `lang`）

- 外部連結指向中文網站（貓貓島、bet.xjack.tw、LINE 貼圖等）在 `urlLabel` 後加「(in Chinese)」。圖片 `imageAlt` 都要英文。
- [ ] **Step 1：抽 View、中文頁比對相同。**
- [ ] **Step 2：補英文、建英文頁，`npm run build` 無錯誤、`missing` 0。**
- [ ] **Step 3：Commit** `feat(i18n): 裝備英文版`

### Task 8：小工具英文版

**Files:**
- Create: `src/views/ToolsIndexView.astro`、`src/views/ClockView.astro`、`src/views/PdfToPngView.astro`、`src/pages/en/tools/index.astro`、`src/pages/en/tools/clock.astro`、`src/pages/en/tools/pdf-to-png.astro`
- Modify: 對應三個中文頁、`src/data/tools.ts`、`src/lib/tools.ts`、`src/components/ToolNotes.astro`

**Interfaces:**
- `Tool` 加 `en?: { name; title; description; blurb; features: string[] }`；`toolUrl(t, lang = 'zh')`。
- 前端腳本（`<script>` 由 Astro 打包，中英文頁共用同一份）**不得寫死任何中文訊息**：每頁在伺服器端輸出 `<script type="application/json" id="tool-msgs" data-i18n>{...}</script>`，腳本啟動時 `JSON.parse` 讀取。中文頁的訊息內容原封不動搬進 JSON。
- 英文時鐘文案：時區寫「Taiwan time (UTC+8)」，說明用途是對準臺灣開賣時間；FAQ、結構化資料（FAQPage、WebApplication）的英文版用 `inLanguage: 'en'`。
- 倒數分享網址的參數格式中英文相同，英文頁產生的分享網址指 `/en/tools/clock/`。
- [ ] **Step 1：把兩個工具的前端訊息搬到 JSON，中文頁行為不變**：內建瀏覽器實際操作中文時鐘（校時、設倒數、分享網址）與 PDF 轉檔（用 repo 裡任一 PDF 或自產一頁 PDF）各一次。
- [ ] **Step 2：抽三個 View、補英文、建三個英文頁。**
- [ ] **Step 3：`npm run build` 無錯誤、`missing` 0；內建瀏覽器實際操作兩個英文工具，畫面與訊息都是英文。** 結束關掉伺服器。
- [ ] **Step 4：Commit** `feat(i18n): 小工具英文版`

### Task 9：網站地圖、結構化資料、llms.txt

**Files:**
- Modify: `astro.config.mjs`、`src/layouts/Base.astro`、`src/pages/llms.txt.ts`

- 網站地圖：`sitemap({ i18n: { defaultLocale: 'zh', locales: { zh: 'zh-Hant-TW', en: 'en' } }, ... })`；`lastmods` 的英文頁沿用中文頁日期（`/en/tools/clock/` 用 `/tools/clock/` 的日期）。
- JSON-LD：Person `@id` 不變（`/#person`）；英文頁的 Person `description`、`jobTitle`（「Co-founder & CEO, RQ RunningQuotient」）、`knowsAbout` 用英文，`worksFor.name` 用「RQ RunningQuotient」；英文頁加 WebSite `@id` `/en/#website`、`inLanguage: 'en'`、`publisher` 指 `/#person`。
- `llms.txt`：結尾加「## English」段落：三句英文介紹（含本名）、英文頁清單，並註明 Adventure Log 和 Tong Dad's Diary 只有中文。
- [ ] **Step 1：改完 `npm run build`，打開 `dist/sitemap-0.xml` 確認 `/about/` 與 `/en/about/` 都有 `xhtml:link` 指向彼此，`/blog/...` 沒有。**
- [ ] **Step 2：英文首頁的 JSON-LD 用 `JSON.parse` 驗證可解析、`@graph` 內只有一個 Person。**
- [ ] **Step 3：Commit** `feat(i18n): 網站地圖、結構化資料、llms.txt 英文`

### Task 10：全站驗收與交給 XJack 看

- [ ] **Step 1：`I18N_STRICT=1 npm run build`（PowerShell：`$env:I18N_STRICT='1'; npm run build`），零錯誤、零缺英文。**
- [ ] **Step 2：中文頁回歸比對**：寫一次性腳本（放 scratchpad，不進 repo）把 `dist-main` 與 `dist` 每個中文頁剝成純文字比對，列出有差異的頁；只能是頁首切換鈕、`/about/` 底部英文段、選單（無變化）這些預期差異。
- [ ] **Step 3：派一個獨立 agent 讀全部英文頁的文案**，對照 Global Constraints 的譯名與語氣規則、隱私規則（本名、LinkedIn 只在首頁與角色檔案），回報問題；修正後重跑 Step 1。
- [ ] **Step 4：`npm run preview`，內建瀏覽器桌機與 360px 各走一遍七個英文頁與中英切換**；截圖送給 XJack，說明怎麼在本機打開。關掉伺服器並確認埠已釋放。
- [ ] **Step 5：等 XJack 逐頁看英文文案、修改到他說 OK。**之後才討論合併進 main（合併＝上線）。
