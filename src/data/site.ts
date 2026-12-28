// 全站共用的身分與連結。改這裡，頁首、頁尾、關於、結構化資料會一起更新。
import type { Lang } from '../i18n/lang.ts';
import { localePath } from '../i18n/lang.ts';
import { t } from '../i18n/ui.ts';

export const person = {
  name: '叉傑克',
  nameEn: 'XJack',
  realName: '許紘瑋',
  realNameEn: 'Hung-Wei Hsu',
  // 粉專簡介原文（XJack 自己寫的）；「臺科大資工博士生」2026-06-20 休學後拿掉。分享預覽、搜尋結果用這句
  intro: '工程師出身的 RQ 創辦人、桐桐爸爸、遊戲玩家，也是跑步科學訓練的推廣者。',
  // 首頁在搜尋結果的標題：「叉傑克 XJack｜RQ 跑力創辦人、桐爸」
  tagline: 'RQ 跑力創辦人、桐爸',
  // 結構化資料的 knowsAbout：讓搜尋引擎和 AI 知道可以拿哪些主題來問他
  knowsAbout: ['跑步科學化訓練', '跑力', '馬拉松訓練', '運動數據分析', '軟體開發', '新創經營'],
  motto: '我相信生命的每一秒都有意義。',
  // 個人品牌的底層信念：跑步訓練和指數投資都是「時間 × 複利 × 紀律」
  belief: '最好 20 年前開始；第二好的開始時間，就是現在。',
  roles: ['RQ 跑力共同創辦人暨執行長', '跑步科學化訓練推廣者', '桐桐的爸爸', '大盤市值仔', '魔獸世界老玩家'],

  // ── 冒險者檔案（首頁角色卡）──
  // 稱號：XJack 2026-10-27 指定「桐爸」（舊粉專名別再用）；職業就不再重複列桐爸
  title: '桐爸',
  // 公開說過「年過四十的阿宅」「40 歲還想做遊戲的工程師」
  level: 'Lv.40+',
  classes: [
    { kind: '主職', name: '創業者' },
    { kind: '興趣', name: '幫助跑者' },
    { kind: '本命', name: '魔獸玩家' },
  ],
  // 首頁自我介紹（口語版）
  hello:
    '工程師出身的 RQ 跑力創辦人、桐桐的爸爸、二十年資歷的魔獸世界玩家。當年只是想幫國峰寫個程式算跑力，沒想到寫成一家公司；現在白天帶團隊服務跑者，晚上陪女兒做遊戲，半夜回艾澤拉斯打王。',
  // 自評屬性：純屬好玩，數字是自己給的
  stats: [
    { name: '寫程式', value: 95, note: '從東華 GAMELab 一路寫到現在' },
    { name: '打電動', value: 99, note: '二十年前就在艾澤拉斯開團' },
    // 跑步這格例外，放真的 RQ 跑力：半馬最佳 1:53:01 是跑力 40（2026-11-01 XJack，原本自評 62 會被讀成跑力，落差太大）
    { name: '跑步', value: 40, note: '跑力，半馬 1:53，還在練' },
    { name: '當爸爸', value: 88, note: '最終分數由桐桐決定' },
    { name: '理財', value: 80, note: '買了就不動的大盤市值仔' },
  ],

  // 英文版：欄位跟上面的中文一一對應，改中文時記得看這裡要不要跟著改。
  // 英文讀者優先順序是海外跑者 > 合作夥伴 > 投資人 > 學術圈，所以 hello 第一句先講 RQ 跟跑步科學化訓練，桐爸和魔獸放後面
  en: {
    intro: "Engineer-turned-founder of RQ RunningQuotient, Tongtong's dad, gamer, and advocate of science-based running training.",
    motto: 'I believe every second of life matters.',
    tagline: 'Founder of RQ RunningQuotient, Tong Dad',
    belief: 'The best time to start was 20 years ago. The second best time is now.',
    title: 'Tong Dad',
    roles: [
      'Co-founder and CEO of RQ RunningQuotient',
      'Advocate of science-based running training',
      "Tongtong's dad",
      'Index investor: buy it all, never sell',
      'Longtime World of Warcraft player',
    ],
    // 順序跟 classes 一樣：主職、興趣、本命
    classes: [
      { kind: 'Day job', name: 'Founder' },
      { kind: 'Hobby', name: 'Helping runners' },
      { kind: 'True calling', name: 'WoW player' },
    ],
    hello:
      "I co-founded RQ RunningQuotient to bring science-based training to everyday runners. It began as a little Runlevel calculator I wrote for Coach Kuo-Feng Hsu and somehow became a company. Now I lead the team by day, build games with my daughter Tongtong by night, and log back into Azeroth after midnight to raid, like I have for 20 years.",
    // 順序跟 stats 一樣，數值共用中文那邊的 value；跑步那格是真的 Runlevel，不是自評
    stats: [
      { name: 'Coding', note: 'Since my university GAMELab days' },
      { name: 'Gaming', note: 'Was leading raids in Azeroth 20 years ago' },
      { name: 'Running', note: 'Runlevel from a 1:53 half. Still training.' },
      { name: 'Dad', note: 'Final score is up to Tongtong' },
      { name: 'Money', note: 'Buys the whole market, then never touches it' },
    ],
    knowsAbout: [
      'Science-based running training',
      'Runlevel',
      'Marathon training',
      'Sports data analysis',
      'Software development',
      'Running a startup',
    ],
    portraitAlt: 'Waist-up photo of XJack in a black RQ RunningQuotient T-shirt, arms crossed',
  },
};

export const links = {
  facebook: { label: 'Facebook 粉絲專頁', url: 'https://www.facebook.com/rqxjack' },
  instagram: { label: 'Instagram', url: 'https://www.instagram.com/rqxjack/' },
  youtube: { label: 'YouTube', url: 'https://www.youtube.com/@rqxjack' },
  medium: { label: 'Medium', url: 'https://medium.com/@xjackhsu' },
  linkedin: {
    label: 'LinkedIn',
    url: 'https://tw.linkedin.com/in/%E7%B4%98%E7%91%8B-%E8%A8%B1-2a075451',
  },
  github: { label: 'GitHub', url: 'https://github.com/xjack913' },
  rq: { label: 'RQ 跑力', url: 'https://www.runningquotient.com/' },
};

// 連到 RQ 官網的連結在畫面上加 UTM，讓 RQ 的 GA 看得出是從個人網站來的（2026-11-23 XJack 定）。
// 只在輸出 <a href> 時用；資料檔和結構化資料（JSON-LD、llms.txt）維持乾淨網址，別把參數寫進去
export const trackRq = <T extends string | undefined>(url: T): T => {
  if (!url || !/^https?:\/\/((www|formcamera|race)\.)?runningquotient\.com([/?#]|$)/.test(url) || /[?&]utm_source=/.test(url)) return url;
  const [base, hash] = url.split('#');
  return (base + (base.includes('?') ? '&' : '?') + 'utm_source=xjack.tw&utm_medium=referral' + (hash !== undefined ? '#' + hash : '')) as T;
};

// GA4：XJack 個人 Google 帳號下獨立的「叉傑克 XJack 個人網站」資源（2026-10-29 建，跟貓貓島分開）
export const analyticsId = 'G-5XDRZB704V';

// 各頁在搜尋結果的描述；llms.txt 也用同一句
export const pageDescriptions = {
  timeline: '叉傑克 XJack 從東華新手村、創立 RQ 跑力、當上桐爸到今天解鎖的每一個成就。',
  projects: '叉傑克 XJack 的裝備欄，從 RQ 跑力計算器、賽前大體檢、跑姿相機和賽道模擬器，到九份實景遊戲《小橘的深夜快遞》、桐桐貓貓島、桐爸日記、十年之約、AI 今日任務和免費小工具。',
  blog: '叉傑克 XJack 十年來寫的訓練日誌、比賽心得、馬拉松數據分析、創業、育兒與投資文章。',
  tongdad: '桐爸日記：叉傑克 XJack 把女兒桐桐的童言童語和家裡的小事畫成漫畫，每週一、四連載。',
  tools: '叉傑克 XJack 自己常用的免費線上小工具，包含 PDF 轉圖片、對準中原標準時間的搶票大時鐘和我的 IP。免註冊，檔案不上傳。',
};

// 英文頁的描述（有英文版的頁面才放，其他頁沒有英文版）
export const pageDescriptionsEn: Partial<Record<keyof typeof pageDescriptions, string>> = {
  projects: "Explore XJack’s RQ Runlevel Calculator, Pre-race Checkup, Form Camera and Race Simulator, plus Midnight Meow in Jiufen, Cat Island, Tong Dad’s Diary, the Ten-Year Bet, AI Daily Quest and free tools.",
  tools: "XJack’s free tools include a PDF to PNG converter, a clock synced to Taiwan time and My IP. No sign-up, and your files are never uploaded.",
  timeline: 'Every achievement XJack has unlocked, from the NDHU starting zone to co-founding RQ RunningQuotient, becoming Tong Dad, and today.',
  // 冒險日誌的文章是中文，描述要講清楚
  blog: 'Training logs, race reports, marathon data analysis, startup life, parenting and investing: ten years of posts by XJack, in Chinese.',
  // 桐爸日記的漫畫也是中文，描述要講清楚
  tongdad: "Tong Dad's Diary: XJack turns his daughter Tongtong's one-liners and little family moments into comics, posted every Monday and Thursday. The comics are in Chinese.",
};

// 選單文字在 src/i18n/ui.ts（遊戲角色檔案的說法；桐爸日記是連載名，2026-11-02 XJack；小工具 2026-11-28 加）。
// 第二期起冒險日誌與桐爸日記都有英文版（/en/blog/、/en/tongdad/），選單不再標「ZH」
export function navFor(lang: Lang): { href: string; label: string }[] {
  const to = (zhPath: string) => localePath(lang, zhPath);
  return [
    { href: to('/about/'), label: t(lang, 'navCharacter') },
    { href: to('/timeline/'), label: t(lang, 'navAchievements') },
    { href: to('/projects/'), label: t(lang, 'navGear') },
    { href: to('/blog/'), label: t(lang, 'navAdventureLog') },
    { href: to('/tongdad/'), label: t(lang, 'navTongdad') },
    { href: to('/tools/'), label: t(lang, 'navTools') },
  ];
}
