// 今日任務第二階段：累計完成數與成就（2026-12-05 XJack：算累積不算連續）。
// 設計：docs/superpowers/specs/2026-12-05-quest-achievements-design.md
// 純函式，給 DailyQuest.astro 的瀏覽器腳本用，也給單元測試用；稱號文字在 src/i18n/ui.ts。

/** 依累計數由小到大；key 是 ui.ts 的稱號鍵。50、100 的「傳說」「神話」是 XJack 定的 */
export const ACHIEVEMENTS = [
  { count: 1, key: 'questAchRecruit' },
  { count: 3, key: 'questAchNovice' },
  { count: 5, key: 'questAchRegular' },
  { count: 10, key: 'questAchSeasoned' },
  { count: 20, key: 'questAchHunter' },
  { count: 30, key: 'questAchVeteran' },
  { count: 50, key: 'questAchLegend' },
  { count: 100, key: 'questAchMythic' },
] as const;

export type AchievementKey = (typeof ACHIEVEMENTS)[number]['key'];
export type StorageLike = Pick<Storage, 'length' | 'key' | 'getItem'>;

// 跟 DailyQuest.astro 存狀態用的鍵同一個格式：xjack-quest:<日期>
const KEY = /^xjack-quest:(\d{4}-\d{2}-\d{2})$/;

/**
 * 讀者瀏覽器裡交付過（done）或交付後分享過（shared）的任務數。
 * exceptDate 那天不算：卡片自己那天由呼叫端依畫面狀態補上，localStorage 寫不進去時也算得對。
 * 無痕模式、關閉 cookie 等讀不到的情況一律回傳 0。
 */
export function countCompleted(storage: StorageLike | null | undefined, exceptDate = ''): number {
  if (!storage) return 0;
  try {
    let n = 0;
    for (let i = 0; i < storage.length; i++) {
      const m = KEY.exec(storage.key(i) ?? '');
      if (!m || m[1] === exceptDate) continue;
      const v = storage.getItem(m[0]);
      if (v === 'done' || v === 'shared') n++;
    }
    return n;
  } catch {
    return 0;
  }
}

/** 下一個還沒拿到的成就索引；全部拿到回傳 -1 */
export function nextIndex(count: number): number {
  return ACHIEVEMENTS.findIndex((a) => a.count > count);
}

/** 累計數從 before 變成 after 時剛好跨過的成就索引（取最高的那個）；沒有回傳 -1 */
export function crossedIndex(before: number, after: number): number {
  let hit = -1;
  ACHIEVEMENTS.forEach((a, i) => {
    if (before < a.count && a.count <= after) hit = i;
  });
  return hit;
}
