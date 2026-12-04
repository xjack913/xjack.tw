// 冒險日誌主題的英文名：英文頁顯示用，主題網址的 slug 跟中文一樣不變（2026-12-04 XJack 核准）。
// 照文章內容翻，同一個概念沿用 global-constraints 的譯名表（例：RQ 跑力 → RQ RunningQuotient）。
// tests/topics.test.ts 會檢查：文章數夠開主題頁的標籤都要有英文名。
// 注意：本檔不得有無副檔名的 import，讓 Node 測試能直接執行。
import type { Lang } from '../i18n/lang';

// 主題頁門檻：文章數夠多的標籤才開一頁，太少的頁面對讀者和搜尋都沒用。
// 只放這一份：src/lib/blog.ts 的 topicTags 與 tests/topics.test.ts 都從這裡 import（blog.ts 依賴 astro:content，Node 測試不能直接 import）
export const TOPIC_MIN_POSTS = 4;

export const topicsEn: Record<string, string> = {
  家庭與桐爸: 'Family & Tong Dad',
  跑步: 'Running',
  跑步知識: 'Running Know-How',
  投資: 'Investing',
  人生: 'Life',
  '創業與 RQ': 'Startup Life & RQ',
  遊戲: 'Gaming',
  // 跟「跑步」分開的標籤：路跑團、教練、賽事這類比較廣的運動話題
  運動: 'Sports',
  // 跟 Blogger 舊站名的英文說法一致（Science-Based Runner）
  科學化訓練: 'Science-Based Training',
  馬拉松: 'Marathon',
  半程馬拉松: 'Half Marathon',
  // 一張一張的課表（輕鬆跑 60 分鐘、E70 這種），不是整份訓練計畫
  課表: 'Workouts',
  'AI 與開發': 'AI & Coding',
  訓練日誌: 'Training Log',
  賽事數據: 'Race Data',
  Garmin: 'Garmin',
  // Under Armour 的跑團，查不到官方英文名，用描述的說法
  UA鬥陣跑團: 'UA Run Club',
  // 跟成就、角色檔案的「Garmin Marathon PB Class」同一個班
  全馬PB班: 'Marathon PB Class',
};

// 文章出處（frontmatter 的 origin）的英文說法：沿用裝備頁「十年的部落格」英文介紹已用的名稱，
// 沒有對照的出處，英文頁照原文顯示並包 lang="zh-Hant-TW"
export const originsEn: Record<string, string> = {
  '叉傑克-進化科學跑者之路（Blogger）': 'Blogger ("XJack: The Road to Evolving into a Science-Based Runner")',
  Medium: 'Medium',
  'xjack.tw 舊站': 'the old xjack.tw',
  運動筆記: 'Running Biji',
  '叉傑克 XJack 粉專': 'my Facebook page',
};

// 文章列表日期旁的小字只放短名（Blogger 全名太長，手機上會換好幾行）；全名留在單篇頁「Originally published on」與日誌首頁介紹
export const originsEnShort: Record<string, string> = {
  ...originsEn,
  '叉傑克-進化科學跑者之路（Blogger）': 'Blogger',
};

/** 主題顯示名稱：中文頁用原標籤，英文頁用英文名（缺英文時退回原標籤，交給 check-i18n 抓） */
export const topicName = (tag: string, lang: Lang): string => (lang === 'en' ? (topicsEn[tag] ?? tag) : tag);
