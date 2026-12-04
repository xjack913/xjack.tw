// 介面字典：頁首、頁尾、切換鈕這類「版型層」的固定文字。
// 內容資料（文章、成就、專案）不放這裡，走各自資料檔的 en 欄位。
// 注意：本檔不得有無副檔名的 import，讓 Node 測試能直接執行；ui.en 的值不得含中日韓文字（tests/ui.test.ts 會擋）。
import type { Lang } from './lang';

export const ui = {
  zh: {
    skipLink: '跳到主要內容',
    // 選單：遊戲角色檔案的說法，第一次來的人也看得懂；桐爸日記是連載名，直接用（2026-11-02 XJack）
    navCharacter: '角色檔案',
    navAchievements: '成就',
    navGear: '裝備',
    navAdventureLog: '冒險日誌',
    navTongdad: '桐爸日記',
    // 2026-11-28 加：自己常用的免費工具（PDF 轉圖片、搶票時鐘）
    navTools: '小工具',
    navAria: '主要選單',
    homeAria: '叉傑克 XJack 首頁',
    langSwitchAria: '語言切換',
    socialAria: '社群連結',
    footerBelief: '最好 20 年前開始；第二好的開始時間，就是現在。',
    footerSign: '。存檔完成，下次見。',
    footerFacebook: 'Facebook 粉絲專頁',
    footerRq: 'RQ 跑力',
    footerRss: 'RSS 訂閱',
    rssPosts: '叉傑克的文章',
    rssTongdad: '桐爸日記漫畫',
  },
  en: {
    skipLink: 'Skip to main content',
    navCharacter: 'Character',
    navAchievements: 'Achievements',
    navGear: 'Gear',
    navAdventureLog: 'Adventure Log',
    navTongdad: "Tong Dad's Diary",
    navTools: 'Tools',
    navAria: 'Main menu',
    homeAria: 'XJack home',
    langSwitchAria: 'Language',
    socialAria: 'Social links',
    footerBelief: 'The best time to start was 20 years ago. The second best time is now.',
    footerSign: '. Game saved. See you next time.',
    footerFacebook: 'Facebook page',
    footerRq: 'RQ RunningQuotient',
    footerRss: 'RSS feed (in Chinese)',
    rssPosts: "XJack's posts (in Chinese)",
    rssTongdad: "Tong Dad's Diary comics (in Chinese)",
  },
} as const;

export type UiKey = keyof typeof ui.zh;

export function t(lang: Lang, key: UiKey): string {
  return ui[lang][key];
}
