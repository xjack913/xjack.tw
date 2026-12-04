# 冒險日誌與桐爸日記英文介面 實作計畫

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 冒險日誌（/blog/）與桐爸日記（/tongdad/）各頁都有 `/en/` 版：介面全英文，文章標題、內文、漫畫圖、圖下文字、替代文字照中文原文。

**Architecture:** 沿用第一期的 `lang` prop＋views 模式（`src/views/*View.astro`，中英頁檔各一行呼叫）。路徑規則在 `src/i18n/lang.ts` 擴充：兩個區段（`/blog/`、`/tongdad/`）整段都有英文版；其中「單篇內容頁」（文章、單話漫畫）的英文頁 canonical 指回中文頁、不輸出 hreflang、不進 sitemap；列表頁（日誌首頁、主題頁、漫畫首頁、連續閱讀）照第一期的方式成對、互標 hreflang。

**Tech Stack:** Astro 7.3.8、@astrojs/sitemap 3.7.4（i18n）、Node 24 原生 TS 測試。

**Spec:** `docs/superpowers/specs/2026-12-04-bilingual-design.md`（第一期設計，仍有效）＋本計畫的「XJack 2026-12-04 核准的追加決定」。

## XJack 2026-12-04 核准的追加決定

1. 冒險日誌、桐爸日記都要有英文版；點進去後內文用原本的文字與漫畫圖，所有介面改英文。
2. 英文的單篇文章頁、單話漫畫頁：canonical 指向對應中文頁，不放 hreflang，不進 sitemap（避免 Google 看到兩份相同中文內容）。讀者照樣看得到英文介面。
3. 列表頁（`/en/blog/`、`/en/blog/tag/*/`、`/en/tongdad/`、`/en/tongdad/read/`）照常收錄，跟中文頁互標 hreflang。
4. 18 個主題名稱翻成英文顯示；主題網址的 slug 跟中文一樣不變。
5. 英文頁首選單的冒險日誌、桐爸日記拿掉「ZH」標籤，直接連英文版。
6. 不做英文 RSS。

## Global Constraints

- 第一期的 `.superpowers/sdd/2026-12-04-bilingual-en/global-constraints.md` 全部仍適用（譯名表、語氣、不杜撰、half-width「 | 」、check-i18n 規則、中文頁不得改變）。
- 中文頁唯一允許的變化：`/blog/`、`/blog/tag/*/`、`/tongdad/`、`/tongdad/read/` 多 hreflang＋`og:locale:alternate`；中文單篇文章、單話漫畫頁的語言切換鈕改連到對應英文頁。其他中文頁輸出必須與基準 `C:\Users\XJack\AppData\Local\Temp\claude\s\507866942722\scratchpad\xjack-23d6146-dist` 逐位元相同。
- 英文頁上所有中文（標題、內文、摘要、替代文字、漫畫圖下文字、舊站名稱）都必須包在 `lang="zh-Hant-TW"` 的元素裡，check-i18n 嚴格模式要過。
- 英文單篇頁的 `<title>`／description／og 用中文原文標題與摘要可以接受（canonical 是中文頁），check-i18n 對「canonical 指向中文頁」的英文頁放寬 meta 的中文檢查，但頁面可見文字規則不變。
- 英文單篇頁不輸出 BlogPosting 等文章結構化資料（正本在中文頁）；英文列表頁的 CollectionPage／BreadcrumbList 用英文名稱、`inLanguage: 'en'`。
- `/tongdad/rss.xml`、`/web/` 舊網址轉址頁、`/tongdad/260508` 轉址都不做英文版。
- 漫畫連續閱讀的閱讀進度（localStorage）中英共用同一個 key。

## Review Focus

1. 中文頁被意外改到（hreflang 只該加在四種列表頁）。→ Task 4 逐頁比對基準。
2. 英文單篇頁誤帶 hreflang 或進了 sitemap，或 canonical 指到自己。→ Task 1 測試＋check-i18n 規則。
3. 英文頁上有沒包 lang 的中文（文章列表標題、舊站名、主題名缺翻譯）。→ check-i18n 嚴格模式。
4. 英文頁內部連結漏掉 /en（例如較新／較舊、相關文章、主題連結、首頁最新文章）而跳回中文頁。→ 各任務測試：建置後掃英文頁連到 `/blog/`、`/tongdad/` 的連結數為 0。
5. 連續閱讀頁的用戶端腳本字串（「第 N 話」「較新一話」等）在英文頁仍是中文。→ Task 3 用 `#tool-msgs` 同款 JSON 帶字串。

---

### Task 1: 路由、SEO 與選單基礎

**Files:**
- Modify: `src/i18n/lang.ts`、`src/layouts/Base.astro`、`scripts/check-i18n.mjs`、`astro.config.mjs`（sitemap filter）、`src/data/site.ts`（navFor）、`src/components/Header.astro`（若 zhOnly 不再使用就清掉相關樣式與程式）
- Test: `tests/lang.test.ts`、`tests/check-i18n.test.mjs`

**Interfaces（Produces）：**
- `EN_SECTIONS: readonly string[] = ['/blog/', '/tongdad/']`：區段底下的頁面都有英文版，但排除 `/tongdad/rss.xml`。
- `isContentPage(zhPath: string): boolean`：`/blog/<slug>/`（不含 `/blog/` 本身與 `/blog/tag/…`）、`/tongdad/<slug>/`（不含 `/tongdad/`、`/tongdad/read/`）為 true。
- `enPathOf(zhPath)`：EN_PAGES 或 EN_SECTIONS 底下（非 rss）都回 `/en` 前綴路徑。
- `alternates(pathname)`：內容頁回 `null`（不輸出 hreflang）；列表頁照舊成對。
- `switchTarget(pathname)`：內容頁中英互切到對應頁（不能因為 alternates 為 null 就掉回英文首頁）。
- `canonicalPath(pathname): string`：英文內容頁回對應中文路徑，其餘回自己。Base 用它輸出 canonical 與 og:url。
- `localePath(lang, zhPath)` 自動涵蓋兩個區段。

- [ ] Step 1：在 `tests/lang.test.ts` 加測試：`isContentPage('/blog/1310/')===true`、`isContentPage('/blog/')===false`、`isContentPage('/blog/tag/跑步/')===false`、`isContentPage('/tongdad/261026/')===true`、`isContentPage('/tongdad/read/')===false`；`enPathOf('/tongdad/rss.xml')===null`；`alternates('/en/blog/1310/')===null`、`alternates('/blog/')` 成對；`switchTarget('/blog/1310/')==='/en/blog/1310/'`、`switchTarget('/en/tongdad/261026/')==='/tongdad/261026/'`；`canonicalPath('/en/blog/1310/')==='/blog/1310/'`、`canonicalPath('/en/blog/')==='/en/blog/'`。跑測試確認失敗。
- [ ] Step 2：實作 lang.ts，測試通過。
- [ ] Step 3：Base 改用 `canonicalPath`；check-i18n 加規則：英文內容頁 canonical 必須是對應中文頁、不得有 hreflang；這類頁放寬 `<title>`、meta content 的中文檢查（其他規則不變）；中文內容頁不得有 hreflang。check-i18n 測試補上這幾種情況。
- [ ] Step 4：sitemap filter 排除英文內容頁（`/en/blog/<slug>/`、`/en/tongdad/<slug>/`，保留 tag、read、兩個首頁）。建置後檢查 sitemap：英文內容頁 0 筆、中文內容頁沒有 xhtml:link 指向英文。
- [ ] Step 5：navFor 英文版兩項改連 `/en/blog/`、`/en/tongdad/`，拿掉 zhOnly；Header 清掉不再用到的 zhOnly 程式與 `.zh-tag` 樣式（ui.ts 的 `inChinese` 其他地方還在用就留著）。
- [ ] Step 6：此任務結束時英文區段頁面還不存在，建置會因 hreflang／切換連到不存在的頁而報錯是預期的；在報告列出錯誤數與種類。`npm test` 全過。
- [ ] Step 7：commit。

### Task 2: 冒險日誌英文版

**Files:**
- Create: `src/views/BlogIndexView.astro`、`src/views/BlogTagView.astro`、`src/views/BlogPostView.astro`、`src/pages/en/blog/index.astro`、`src/pages/en/blog/[slug].astro`、`src/pages/en/blog/tag/[tag].astro`、`src/data/topics.ts`（主題中→英對照）
- Modify: `src/pages/blog/index.astro`、`src/pages/blog/[slug].astro`、`src/pages/blog/tag/[tag].astro`（改成一行呼叫 view）、`src/components/PostList.astro`、`src/components/TopicLinks.astro`、`src/lib/blog.ts`（`formatDate(date, lang)`、`postUrl`/`tagUrl` 帶 lang）、`src/i18n/ui.ts`、英文首頁／角色檔案／成就／裝備裡連到冒險日誌的地方（改連英文版；`isZhTarget`、「(in Chinese)」後綴與 `hreflang="zh-Hant-TW"` 改成符合新情況：連到英文介面的中文文章仍標 "(in Chinese)"，但 `<a>` 不再帶 hreflang）
- Test: `tests/topics.test.ts`（每個 topicTags 產生的主題都有英文名）、必要時更新既有測試

- [ ] Step 1：寫 `tests/topics.test.ts`：讀 `src/content/blog` 的 tags，凡是文章數 ≥ 4（同 TOPIC_MIN_POSTS）的標籤，`topicsEn` 都要有非空英文名。跑測試確認失敗。
- [ ] Step 2：寫 `src/data/topics.ts`（`topicsEn: Record<string, string>`，照譯名表與語氣；例如跑步→Running）。測試通過。
- [ ] Step 3：抽出三個 view，中文頁輸出必須與基準逐位元相同（只允許 Global Constraints 列的差異）。
- [ ] Step 4：英文頁：介面字串進 ui.ts；文章標題、內文、摘要、舊站名稱包 `lang="zh-Hant-TW"`；日期用英文格式（例：Dec 4, 2026）；麵包屑、較新／較舊、相關文章、主題連結都連英文版；日誌首頁介紹文改寫成英文（說明這些是以前的中文日誌、保留原文）。英文單篇頁不輸出 BlogPosting。
- [ ] Step 5：改首頁、角色檔案、成就、裝備英文頁中連到 `/blog/` 的連結。建置後掃 `dist/en/**` 不得有 `href="/blog/` 開頭的連結。
- [ ] Step 6：`I18N_STRICT=1 npm run build` 中，冒險日誌相關錯誤歸零（桐爸日記的錯誤留給 Task 3）；`npm test` 全過；中文頁對基準比對。
- [ ] Step 7：commit。

### Task 3: 桐爸日記英文版

**Files:**
- Create: `src/views/TongdadIndexView.astro`、`src/views/TongdadEpisodeView.astro`、`src/views/TongdadReadView.astro`、`src/pages/en/tongdad/index.astro`、`src/pages/en/tongdad/[slug].astro`、`src/pages/en/tongdad/read.astro`
- Modify: `src/pages/tongdad/index.astro`、`[slug].astro`、`read.astro`（一行呼叫 view）、`src/i18n/ui.ts`、英文頁中連到桐爸日記的地方
- 不動：`src/content.config.ts` 的 `titleEn`／`textEn`／`imageEn` 欄位保留不用

- [ ] Step 1：抽出三個 view，中文頁輸出與基準逐位元相同（只允許 Global Constraints 列的差異）。
- [ ] Step 2：英文頁：介面字串進 ui.ts（「從最新一話開始看」「接著上次看」「第 N 話」「較新一話／較舊一話」「回到桐爸日記」「從這篇開始連續看」「全部看完了」等）；漫畫標題、圖下文字、替代文字包 `lang="zh-Hant-TW"`；連續閱讀的用戶端腳本字串走 `#tool-msgs` 同款 JSON（`data-i18n`、`</` 跳脫）；閱讀進度 localStorage key 中英共用。英文單話頁不輸出文章結構化資料。
- [ ] Step 3：改英文頁中連到 `/tongdad/` 的連結（含首頁、裝備頁的桐爸日記卡片、LINE 貼圖等如有）。建置後掃 `dist/en/**` 不得有 `href="/tongdad/` 開頭的連結（RSS 除外）。
- [ ] Step 4：`I18N_STRICT=1 npm run build` 全過（check-og、check-i18n）；`npm test` 全過；中文頁對基準比對。
- [ ] Step 5：commit。

### Task 4: 收尾驗證

- [ ] Step 1：`llms.txt` 英文段補上 Adventure Log、Tong Dad's Diary 兩行（連英文列表頁）。
- [ ] Step 2：中文頁全量比對基準，列出所有差異檔案，確認只有 Global Constraints 允許的差異。
- [ ] Step 3：sitemap 抽查：英文內容頁 0 筆；四種英文列表頁都在且有 hreflang 配對。
- [ ] Step 4：內建瀏覽器桌機與 375px 看：`/en/blog/`、一個主題頁、一篇文章、`/en/tongdad/`、一話、連續閱讀；中英切換在每種頁都對。關掉伺服器並確認埠已釋放。
- [ ] Step 5：commit。
