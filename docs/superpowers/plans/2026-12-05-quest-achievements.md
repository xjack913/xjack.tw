# 今日任務累計完成數與成就牆 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在今日任務卡底部顯示讀者累計完成幾個任務、可展開的成就牆，交付時剛好跨過門檻就跳出「成就達成」。

**Architecture:** 計算與門檻判斷放在純函式模組 `src/lib/quest-achievements.ts`（可單元測試、也給卡片的瀏覽器腳本 import）。`DailyQuest.astro` 在伺服器端輸出成就牆的固定內容（稱號、門檻），瀏覽器腳本讀 localStorage 算累計數，更新摘要行、點亮徽章、在交付時判斷是否跳出成就提示。

**Tech Stack:** Astro 7.3.8、TypeScript、node:test（Node 22 型別剝除）。

**Spec:** `docs/superpowers/specs/2026-12-05-quest-achievements-design.md`

## Global Constraints

- 只存 localStorage，沒有後端；讀不到 localStorage 時當 0，不跳錯誤。
- 中英文介面字串都進 `src/i18n/ui.ts`，中英 `{n}` 數字位置一致，英文不得含中日韓字（`tests/ui.test.ts`、`check-i18n` 會擋）。
- 文字對比 ≥ 7:1；活力橘只當圖形或配深字的底色；尊重 `prefers-reduced-motion`。
- 不用暴雪的美術、圖示、音效、字型；徽章用自己畫的 SVG 星形。
- 門檻與稱號：1 初出茅廬 Fresh Recruit、3 小試身手 Getting the Hang of It、5 公會常客 Guild Regular、10 老練冒險者 Seasoned Adventurer、20 任務獵人 Quest Hunter、30 公會中堅 Guild Veteran、50 傳說 Legend、100 神話 Mythic。
- 「傳說」「神話」用傳說橘，「神話」另加外圈光暈；其他已解鎖用海軍藍；未解鎖灰色外框。
- Commit message 用繁體中文，結尾加 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。

## Review Focus

1. localStorage 整個不能用（無痕、關 cookie）時交付任務：摘要要顯示 1（當下這張卡算進去），不能停在 0 或丟錯。→ Task 1 測 `countCompleted(null)`；Task 2 的總數＝`countCompleted(storage, date) + (卡片已完成 ? 1 : 0)`。
2. 已經是 done 的卡再按分享變 shared：不能再跳一次成就。→ Task 2 只在 `act === 'done'` 時判斷跨門檻。
3. 進站時已經超過門檻：只點亮、不跳提示。→ 同上。
4. 鍵名像 `xjack-quest:foo` 或值是亂碼：略過。→ Task 1 測試。
5. 任務完成提示與成就提示同時出現不能互相蓋住。→ Task 2 讓兩個提示分上下兩條。

---

### Task 1: 計算與門檻模組

**Files:**
- Create: `src/lib/quest-achievements.ts`
- Test: `tests/quest-achievements.test.ts`

**Interfaces:**
- Produces:
  - `ACHIEVEMENTS: readonly { count: number; key: AchievementKey }[]`，依 count 由小到大；`key` 是 `ui.ts` 的稱號鍵：`questAchRecruit`、`questAchNovice`、`questAchRegular`、`questAchSeasoned`、`questAchHunter`、`questAchVeteran`、`questAchLegend`、`questAchMythic`。
  - `type StorageLike = Pick<Storage, 'length' | 'key' | 'getItem'>`
  - `countCompleted(storage: StorageLike | null | undefined, exceptDate?: string): number`：數 `xjack-quest:YYYY-MM-DD` 值為 `done`／`shared` 的鍵，略過 `exceptDate` 那天；任何例外回傳 0。
  - `nextIndex(count: number): number`：第一個 `count > 目前累計` 的成就索引，全部拿到回傳 -1。
  - `crossedIndex(before: number, after: number): number`：`before < 門檻 <= after` 的最後一個成就索引，沒有回傳 -1。

- [ ] **Step 1: 寫測試**：用假的 storage（Map 包成 StorageLike）測：
  - 只算 done／shared，`accepted`、`declined`、亂碼值不算。
  - 鍵 `xjack-quest:foo`、`other:2026-12-05` 不算。
  - `exceptDate` 那天不算。
  - `null` 回傳 0；`key()` 丟錯回傳 0。
  - `nextIndex`：0→0、1→1、2→1、99→7、100→-1、150→-1。
  - `crossedIndex`：(0,1)→0、(1,2)→-1、(2,3)→1、(99,100)→7、(100,101)→-1。
  - 每個 `key` 都存在 `ui.zh`。
- [ ] **Step 2:** `npm test` 確認新測試失敗（模組不存在）。
- [ ] **Step 3:** 實作模組；稱號鍵先加進 `ui.ts`（中英各 8 個）讓最後一個測試能過。
- [ ] **Step 4:** `npm test` 全過。
- [ ] **Step 5:** Commit。

### Task 2: 任務卡加摘要行、成就牆、成就提示

**Files:**
- Modify: `src/components/DailyQuest.astro`
- Modify: `src/i18n/ui.ts`（中英各加：`questAchSummary`「累計完成 {0} 個任務・再 {1} 個解鎖「{2}」」、`questAchSummaryZero`「還沒解過任務・解 1 個就解鎖「{0}」」、`questAchSummaryAll`「累計完成 {0} 個任務・成就全部解鎖」、`questAchToggle`「我的成就」、`questAchNeed`「累計 {0} 個」、`questAchGot`「已解鎖」、`questAchLocked`「未解鎖」、`questAchNote`「紀錄只存在這個瀏覽器，換手機或清除瀏覽器資料會重新計算。」、`questAchUnlocked`「成就達成！{0}」）
- Modify: `docs/PLAN.md` 第 8 節今日任務加一條累計與成就

**Interfaces:**
- Consumes: Task 1 全部。

- [ ] **Step 1:** 卡片底部（`daily-note` 之前）加 `.ach` 區塊：摘要 `<p class="ach-summary">`、按鈕 `[data-act="ach"]`（`aria-expanded`、`aria-controls`）、`<ul class="ach-wall" hidden>` 由 `ACHIEVEMENTS` 輸出每顆徽章（SVG 星形、稱號、`questAchNeed`、visually-hidden 狀態文字），以及 `questAchNote`。另加一個 `.ach-toast`（`role="status"`）。
- [ ] **Step 2:** 腳本：`refreshAch()` 算總數＝`countCompleted(storage, date) + (isDone() ? 1 : 0)`，更新摘要、每顆徽章的 `data-unlocked` 與狀態文字；`setState` 之後呼叫。`act === 'done'` 時先記 `before`，更新後用 `crossedIndex(before, after)` 決定要不要跳 `.ach-toast` 4 秒；跳出時一般 toast 加 class 往下移一條。`act === 'ach'` 切換展開。
- [ ] **Step 3:** 樣式：徽章格線手機自動換行；已解鎖海軍藍、傳說／神話橘色、神話外圈光暈、未解鎖灰色外框；`.ach-toast` 跟現有 toast 同系但更顯眼；`prefers-reduced-motion` 只淡入淡出。
- [ ] **Step 4:** 更新 `docs/PLAN.md`。
- [ ] **Step 5:** `npm test`、`npm run build` 全過。
- [ ] **Step 6:** 本機預覽，中英文各跑 spec 第 6 節的情境，含無痕、手機寬度。
- [ ] **Step 7:** Commit。
