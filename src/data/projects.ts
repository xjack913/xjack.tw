// 裝備欄（作品）：自己做出來、別人點得到的東西。首頁取 featured，裝備頁全部列出。
// quality 借魔獸世界的物品品質：legendary 傳說（橘）、epic 史詩（紫）、rare 稀有（藍）。
// flavor 是物品說明底下那行小字，放一句好玩的話。
import type { Lang } from '../i18n/lang';

export type Quality = 'legendary' | 'epic' | 'rare';

export const qualityLabel: Record<Quality, string> = {
  legendary: '傳說',
  epic: '史詩',
  rare: '稀有',
};

const qualityLabelEn: Record<Quality, string> = {
  legendary: 'Legendary',
  epic: 'Epic',
  rare: 'Rare',
};

export const qualityLabelFor = (lang: Lang) => (lang === 'en' ? qualityLabelEn : qualityLabel);

// 狀態只有三種，英文用對照表，不必每筆各寫一次
const statusLabelEn: Record<Project['status'], string> = {
  進行中: 'In progress',
  已完成: 'Completed',
  連載中: 'Ongoing',
};

export const statusLabelFor = (lang: Lang, status: Project['status']) => (lang === 'en' ? statusLabelEn[status] : status);

export interface Project {
  id: string;
  name: string;
  period: string;
  status: '進行中' | '已完成' | '連載中';
  quality: Quality;
  summary: string;
  flavor?: string;
  url?: string;
  urlLabel?: string;
  image?: string;
  imageAlt?: string;
  featured?: boolean;
  related?: string[];
  /** 其他作品連到這件裝備時，顯示在名稱前的用途。 */
  use?: string;
  /** 英文版（英文首頁、英文裝備頁用）；period 是年份不用翻，status 走 statusLabelFor */
  en?: Partial<Pick<Project, 'name' | 'summary' | 'flavor' | 'url' | 'urlLabel' | 'image' | 'imageAlt' | 'use'>>;
}

export const projects: Project[] = [
  {
    id: 'rq',
    related: ['form-camera', 'race-simulator'],
    name: 'RQ 跑力',
    period: '2016 —',
    status: '進行中',
    quality: 'legendary',
    summary: '幫跑者把手錶數據翻譯成看得懂的訓練：跑力、課表、訓練負荷，十幾萬跑者用過。現在還有「徐國峰 × AI」AI 教練陪你練。',
    flavor: '當年只是想幫國峰寫個程式算跑力，沒想到寫成一家公司。',
    url: 'https://www.runningquotient.com/',
    urlLabel: '前往 RQ 跑力',
    // 預覽圖：自己做的圖卡，LOGO 是 2022 品牌重塑的「中文標準標誌組合_彩色版1」（雲端 2022品牌重塑／VI最終版本檔案／VI-1212_最終版本／png，裁掉留白），時間軸五件事都出自 milestones.ts（官網首頁是素材照片配註冊鈕，像廣告所以不用）
    image: '/images/projects/rq.jpg',
    imageAlt: 'RQ 跑力圖卡：2013 跑力計算器上線、2016 共同創立、2019 第二代即時跑力、2023 註冊破 10 萬、2026 十週年',
    featured: true,
    en: {
      name: 'RQ RunningQuotient',
      summary:
        'Turns the data on your watch into training you can actually understand: Runlevel, workouts, training load. Over 100,000 runners have used it, and now "Kuo-Feng Hsu × AI," our AI coach, trains with you.',
      flavor: 'I just wanted to write Coach Kuo-Feng Hsu a little program to calculate Runlevel. It turned into a company.',
      // 官網是中文（html lang="zh-TW"，2026-12-04 查過），所以標 (in Chinese)
      urlLabel: 'Visit RQ RunningQuotient (in Chinese)',
      imageAlt:
        'RQ RunningQuotient card: 2013 Runlevel calculator launched, 2016 co-founded, 2019 second-gen real-time Runlevel, 2023 over 100,000 sign-ups, 2026 10th anniversary',
    },
  },
  {
    id: 'form-camera',
    name: '跑姿相機',
    period: '2026 —',
    status: '進行中',
    quality: 'epic',
    use: '回看一步',
    related: ['race-simulator'],
    summary: '落地那一刻，腳踝剛好在膝蓋下方嗎？用手機從側面拍一段，逐格回放，停在腳碰到地面的瞬間，自己畫線、量角度。手邊沒影片，也能先玩內建示範。',
    flavor: '跑一秒，倒帶十幾次。',
    url: 'https://formcamera.runningquotient.com/zh-tw/',
    urlLabel: '看跑姿示範、下載 App',
    image: '/images/projects/form-camera.jpg',
    imageAlt: '跑姿相機示範停在第 43 格，用手畫線標出小腿角度。',
    en: {
      name: 'RQ Form Camera',
      use: 'One stride',
      summary: 'Where’s your ankle in relation to your knee when your foot hits the ground? Film a few strides from the side, find that frame and draw lines to measure angles. No footage handy? Try the built-in demo.',
      flavor: 'One second of running. A dozen replays.',
      url: 'https://formcamera.runningquotient.com/en/',
      urlLabel: 'Watch the demo and get the app',
      image: '/images/projects/form-camera-en.jpg',
      imageAlt: 'RQ Form Camera paused at frame 43 with a hand-drawn line marking the angle of the lower leg.',
    },
  },
  {
    id: 'race-simulator',
    name: 'RQ 賽道模擬器',
    period: '2026 —',
    status: '進行中',
    quality: 'epic',
    use: '預跑一場',
    related: ['form-camera'],
    summary: '臺北馬跑到第 30 公里，前面還有什麼坡？誰都能免費逛賽道。有跑力的 RQ 白金會員還能用自己的訓練資料，照真實時間模擬一場比賽，揪朋友上線加油。',
    flavor: '分身在跑，真人在加油。',
    url: 'https://race.runningquotient.com/',
    urlLabel: '挑一條賽道逛逛',
    image: '/images/projects/race-simulator.jpg',
    imageAlt: 'RQ 賽道模擬器的四位跑者在臺北 101 前起跑。',
    en: {
      name: 'RQ Race Simulator',
      use: 'A whole race',
      summary: 'You’re 30 km into the Taipei Marathon. What hills are still ahead? Anyone can explore the course for free. RQ Premium members with a Runlevel can use their training data to simulate a race in real time and invite friends to cheer them on.',
      flavor: 'Your avatar does the running. The cheers are real.',
      url: 'https://race.runningquotient.com/?lang=en',
      urlLabel: 'Explore a course',
      imageAlt: 'Four runners in front of Taipei 101 in RQ Race Simulator.',
    },
  },
  {
    id: 'ten-year-bet',
    name: '跟岳母的十年之約',
    period: '2026 —',
    status: '進行中',
    quality: 'epic',
    summary: '波段操作派的岳母對上大盤市值仔的我，各拿 100 萬，每半年結算一局，公開比十年。網站每個交易日自動更新淨值。',
    flavor: '錢交給市場，時間留給真正重要的事。',
    url: 'https://bet.xjack.tw/',
    urlLabel: '看目前比數',
    image: '/images/projects/ten-year-bet.jpg',
    imageAlt: '十年之約網站畫面：岳母與叉傑克的對戰卡和比數板',
    featured: true,
    en: {
      name: 'Ten-Year Bet with My Mother-in-Law',
      summary:
        'My swing-trading mother-in-law vs. me, the buy-the-whole-market guy. NT$1 million each, one round settled every six months, ten years, all in public. The site updates our net asset value every trading day.',
      flavor: 'Let the market handle the money. Save your time for what really matters.',
      urlLabel: 'See the current score (in Chinese)',
      imageAlt: 'The ten-year bet site: battle cards for my mother-in-law and me, plus the scoreboard',
    },
  },
  {
    id: 'tong-cat-island',
    name: '桐桐貓貓島',
    period: '2026',
    status: '進行中',
    quality: 'epic',
    summary: '桐桐自己畫設計圖、我把它做成可以玩的 3D 貓貓島：50 隻貓跳高、表演、寫日記，還有附注音的數學課。',
    flavor: '島主：桐桐。工程師：爸爸。',
    url: 'https://tong.xjack.tw/',
    urlLabel: '上島玩玩看',
    image: '/images/projects/tong-cat-island.jpg',
    imageAlt: '桐桐貓貓島：桐桐用鉛筆畫的貓貓島設計圖',
    featured: true,
    en: {
      name: "Tongtong's Cat Island",
      summary:
        'Tongtong drew the design and I turned it into a playable 3D cat island: 50 cats doing high jumps, putting on shows and writing diaries, plus math lessons with Zhuyin (Taiwanese phonetic symbols).',
      flavor: 'Island owner: Tongtong. Engineer: Dad.',
      urlLabel: 'Visit the island (in Chinese)',
      imageAlt: "Tongtong's pencil drawing of her cat island design",
    },
  },
  {
    id: 'tongba-diary',
    name: '桐爸日記',
    period: '2025 —',
    status: '連載中',
    quality: 'rare',
    summary: '把桐桐每天冒出來的金句和家裡的小事畫成多格漫畫，每週一、四在粉絲專頁連載。',
    flavor: '素材由桐桐無償提供，爸爸負責被吐槽。',
    url: '/tongdad/',
    urlLabel: '看全部漫畫',
    // 預覽圖：雲端「桐爸日記漫畫」典藏裡三篇已發表的（260301、260303、260312）
    image: '/images/projects/tongba-diary.jpg',
    imageAlt: '三篇桐爸日記漫畫：〈升級只差 2396 步〉、〈桐桐的人生優先順序〉、〈男子廁所守護神〉',
    en: {
      name: "Tong Dad's Diary",
      summary:
        'I turn the one-liners Tongtong comes up with every day and the little things at home into multi-panel comics, posted on my Facebook page every Monday and Thursday.',
      flavor: "Material provided by Tongtong, royalty-free. Dad's job is getting roasted.",
      urlLabel: 'Read all the comics (in Chinese)',
      imageAlt:
        'Three Tong Dad\'s Diary comics: "Just 2,396 Steps to Level Up," "Tongtong\'s Life Priorities," and "Guardian of the Men\'s Restroom"',
    },
  },
  {
    id: 'line-stickers',
    name: '桐爸日記 LINE 貼圖',
    period: '2026',
    status: '已完成',
    quality: 'rare',
    summary: '把桐爸日記的角色做成 40 張一組的 LINE 貼圖，第一組「萬用日常大字」已經上架。',
    url: 'https://store.line.me/stickershop/product/37327326/zh-Hant',
    urlLabel: '到 LINE 貼圖小舖',
    // 預覽圖：已上架的 A 版（RQ 款）挑 6 張
    image: '/images/projects/line-stickers.jpg',
    imageAlt: '桐爸日記 LINE 貼圖六張：讚啦！、哈哈哈、我錯了、你說呢？、加油！、掰掰',
    en: {
      name: "Tong Dad's Diary LINE Stickers",
      summary:
        'I turned the Tong Dad\'s Diary characters into LINE stickers, 40 to a set. The first set, "Everyday Replies," is on sale now.',
      urlLabel: 'LINE Sticker Shop (in Chinese)',
      imageAlt:
        'Six Tong Dad\'s Diary LINE stickers with Chinese captions meaning "Awesome!", "Hahaha", "My bad", "What do you think?", "You got this!" and "Bye-bye"',
    },
  },
  {
    id: 'blog',
    name: '十年的部落格',
    period: '2014 — 2023',
    status: '已完成',
    quality: 'rare',
    summary:
      'Blogger「叉傑克-進化科學跑者之路」、Medium、舊站 xjack.tw 和運動筆記，寫訓練日誌、比賽心得、馬拉松數據和創業。52 篇全部搬進「冒險日誌」。',
    flavor: '從肥宅到跑完全馬的完整攻略。',
    url: '/blog/',
    urlLabel: '讀冒險日誌',
    // 預覽圖：六篇不同年份舊文章的封面（2014 都蘭、2015 開網誌、2017 初馬、2018 功率計、2020 臺北馬數據、2022 RQ 六歲），沒有桐桐的照片
    image: '/images/projects/blog.jpg',
    imageAlt: '六篇舊文章的封面：2014 都蘭初半馬、2015 鍵盤上的小貓、2017 初馬完賽、2018 跑步功率計、2020 臺北馬數據圖、2022 RQ 團隊合照',
    en: {
      name: 'Ten Years of Blogging',
      summary:
        'Training logs, race reports, marathon data and startup life, written on my Blogger blog "XJack: The Road to Evolving into a Science-Based Runner," on Medium, on the old xjack.tw and on Running Biji (running.biji.co). All 52 of those old posts now live in the Adventure Log.',
      flavor: 'The complete walkthrough: from chubby nerd to full-marathon finisher.',
      urlLabel: 'Read the Adventure Log (in Chinese)',
      imageAlt:
        'Covers of six old posts: 2014 first half marathon in Dulan, 2015 a kitten on the keyboard, 2017 first marathon finish, 2018 running power meter, 2020 Taipei Marathon data chart, 2022 RQ RunningQuotient team photo',
    },
  },
];
