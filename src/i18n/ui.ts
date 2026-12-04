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
    footerSign: '。存檔完成，下次見。',
    footerFacebook: 'Facebook 粉絲專頁',
    footerRq: 'RQ 跑力',
    footerRss: 'RSS 訂閱',
    rssPosts: '叉傑克的文章',
    rssTongdad: '桐爸日記漫畫',
    // ── 首頁（Task 4）：{0}、{1} 是數字的位置，元件用 tParts() 切開後把數字包進 <b> ──
    homeAchTitle: '每年解鎖的成就',
    homeAchCount: '目前解鎖 {0} 個成就、累積 {1} 點成就點數。',
    homeAchMore: '看全部成就',
    homeQuests: '任務日誌',
    homeUpdated: '更新於 {0}',
    homeChannel: '世界頻道',
    // 只在英文頁出現（說明這區內容是中文）；中文頁不顯示，值只是對照用
    homeChannelNote: '粉絲專頁的精選貼文，內容是中文。',
    homeGear: '裝備欄',
    homeGearMore: '看全部裝備',
    homeLog: '冒險日誌',
    homeLogText: '訓練日誌、比賽心得、馬拉松數據、創業和育兒，十年寫了 {0} 篇。',
    // 只在英文頁出現；中文頁不顯示，值只是對照用
    homeLogNote: '冒險日誌是用中文寫的。',
    homeLogMore: '翻開日誌',
    // 只在英文頁出現（中文內容旁的小標籤）；中文頁不顯示，值只是對照用
    inChinese: '中文',
    // ── 首頁角色卡 ──
    cardAria: '叉傑克的角色卡',
    cardTitle: '稱號：',
    cardClassesAria: '職業',
    cardXpYear: 'RQ 跑力 第 {0} 年',
    cardXpLeft: '離下一個週年還有 {0} 天',
    cardXpAria: 'RQ 跑力今年的經驗值',
    cardAchievements: '看我的成就',
    cardCharacter: '打開角色檔案',
    cardStats: '自評屬性',
    cardStatsNote: '（數字是我自己給的）',
    lapsCaption: '每一年是跑錶上的一圈：柱子上的數字是那一年解鎖幾個成就，橘點代表那一年有傳說級的時刻。點年份看那一年發生了什麼。',
    lapsCount: '，記了 {0} 件事',
    // ── 世界頻道（粉專精選）──
    fbReadMore: '看完整貼文',
    fbFollow: '追蹤粉專',
    // ── 裝備卡 ──
    gearGo: '看看',
    // ── 裝備頁（Task 7）：中文值就是 /projects/ 現在的字，改了中文頁就會變 ──
    gearHeading: '裝備欄',
    gearIntro: '這些是我一路打造出來、你現在就點得到的東西。有工作做的、陪家人做的，也有純粹自己好玩做的。品質是我自己評的，傳說級只有一件。',
    // 只在英文頁出現（說明連過去的網站多半是中文）；中文頁不顯示，值只是對照用
    gearNote: '連過去的網站多半是中文。',
    // ── Work with me（英文首頁、英文角色檔案；中文頁目前不用）──
    workTitle: '合作邀約',
    workLinkedin: '合作請到 LinkedIn 找我。',
    workSocial: '想組隊聊天，私訊粉絲專頁，我會親自回。',
    // ── 角色檔案（Task 5）：中文值就是 /about/ 現在的字，改了中文頁就會變 ──
    // 只在英文頁出現（英文導言上方的小標）；中文頁不顯示，值只是對照用
    aboutIntroLabel: '簡短版',
    aboutStory: '主線劇情',
    aboutChapter: '第 {0} 章',
    aboutReading: '延伸閱讀：',
    aboutReadingSep: '、',
    aboutTopic: '主題「{0}」',
    aboutMore: '每一關的細節都記在{0}。',
    aboutBeliefs: '信條',
    aboutResearch: '學歷與研究',
    aboutEducation: '學歷',
    aboutPatents: '專利',
    aboutPapers: '論文',
    aboutPapersNote: '東華 GAMELab 時期和戴文凱教授合作的電腦繪圖與遊戲研究，英文署名 Hung-Wei Hsu。',
    aboutMedia: '上過的媒體與舞台',
    // 只在英文頁出現（說明媒體標題是中文原標題）；中文頁不顯示，值只是對照用
    aboutMediaNote: '多數是中文媒體，保留原標題，底下附一句英文說明。',
    // ── 成就（Task 6）：中文值就是 /timeline/ 現在的字，改了中文頁就會變 ──
    timelineIntro: '從東華新手村到今天，人生每解鎖一件事就記一筆，能找到當時紀錄的，也一起附上。一般成就 10 點，橘色的傳說級成就 50 點。',
    // 只在英文頁出現（說明連結多半是中文）；中文頁不顯示，值只是對照用
    timelineNote: '附上的貼文和文章多半是中文。',
    timelineUnlocked: '已解鎖',
    timelineLegendary: '傳說級',
    timelinePoints: '成就點數',
    timelineFilterAria: '依成就分類篩選',
    timelineFilterAll: '全部',
    // 篩選後的提示（前端腳本用，{0} 換成件數）
    timelineFilterStatus: '這個分類解鎖了 {0} 個成就',
    timelinePts: '{0} 點',
    timelineLinkDefault: '看紀錄',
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
    footerSign: '. Game saved. See you next time.',
    footerFacebook: 'Facebook page',
    footerRq: 'RQ RunningQuotient',
    footerRss: 'RSS feed (in Chinese)',
    rssPosts: "XJack's posts (in Chinese)",
    rssTongdad: "Tong Dad's Diary comics (in Chinese)",
    homeAchTitle: 'Achievements unlocked, year by year',
    homeAchCount: 'So far: {0} achievements unlocked, {1} achievement points earned.',
    homeAchMore: 'See all achievements',
    homeQuests: 'Quest Log',
    homeUpdated: 'Updated {0}',
    homeChannel: 'World Chat',
    homeChannelNote: 'Highlights from my Facebook page, in Chinese.',
    homeGear: 'Equipped Gear',
    homeGearMore: 'See all gear',
    homeLog: 'Adventure Log',
    homeLogText: 'Training logs, race reports, marathon data, startup life and parenting: {0} posts in ten years.',
    homeLogNote: 'My Adventure Log is written in Chinese.',
    homeLogMore: 'Open the log',
    inChinese: 'in Chinese',
    cardAria: "XJack's character card",
    cardTitle: 'Title: ',
    cardClassesAria: 'Classes',
    cardXpYear: 'Year {0} of RQ RunningQuotient',
    cardXpLeft: '{0} days to the next anniversary',
    cardXpAria: "RQ RunningQuotient's XP this year",
    cardAchievements: 'See my achievements',
    cardCharacter: 'Open character sheet',
    cardStats: 'Stats',
    cardStatsNote: ' (self-rated, obviously)',
    lapsCaption: 'Each year is one lap on a running watch: the number on each bar is how many achievements I unlocked that year, and an orange dot means a Legendary moment. Tap a year to see what happened.',
    lapsCount: ', {0} achievements',
    fbReadMore: 'Read the full post',
    fbFollow: 'Follow',
    gearGo: 'Take a look',
    gearHeading: 'Gear',
    gearIntro: "Everything here is something I crafted along the way, and you can click on all of it right now. Some I built for work, some with my family, and some purely for fun. I rated the quality myself, and there's only one Legendary.",
    gearNote: 'Most of the sites these link to are in Chinese.',
    workTitle: 'Work with me',
    workLinkedin: 'For partnerships, reach me on LinkedIn.',
    workSocial: "Just want to party up and chat? DM my Facebook page and I'll reply personally.",
    aboutIntroLabel: 'The short version',
    aboutStory: 'Main Story',
    aboutChapter: 'Chapter {0}',
    aboutReading: 'Further reading (in Chinese): ',
    aboutReadingSep: ', ',
    aboutTopic: 'Topic: {0}',
    aboutMore: 'Every stage is logged in detail under {0}.',
    aboutBeliefs: 'Creed',
    aboutResearch: 'Education & Research',
    aboutEducation: 'Education',
    aboutPatents: 'Patents',
    aboutPapers: 'Papers',
    aboutPapersNote: 'Computer graphics and game research with Prof. Wen-Kai Tai from my GAMELab days at NDHU, published as Hung-Wei Hsu.',
    aboutMedia: 'Media & Stage Appearances',
    aboutMediaNote: 'Most of these are Chinese-language outlets. Original titles are kept, each with a one-line English summary.',
    timelineIntro: 'From the NDHU starting zone to today: every time life unlocks something, I log it here, with the record from back then attached whenever I could find it. Regular achievements are worth 10 points, orange Legendary ones 50.',
    timelineNote: 'Most of the linked posts and articles are in Chinese.',
    timelineUnlocked: 'Unlocked',
    timelineLegendary: 'Legendary',
    timelinePoints: 'Achievement Points',
    timelineFilterAria: 'Filter achievements by category',
    timelineFilterAll: 'All',
    timelineFilterStatus: 'Achievements unlocked in this category: {0}',
    timelinePts: '{0} points',
    timelineLinkDefault: 'See the record',
  },
} as const;

export type UiKey = keyof typeof ui.zh;

export function t(lang: Lang, key: UiKey): string {
  return ui[lang][key];
}

// 有數字要插進去的句子：用 {0}、{1} 標位置，切成前後幾段，元件自己把數字包進 <b>。
// 例：tParts('zh', 'homeUpdated') → ['更新於 ', '']
export function tParts(lang: Lang, key: UiKey): string[] {
  return t(lang, key).split(/\{\d\}/);
}
