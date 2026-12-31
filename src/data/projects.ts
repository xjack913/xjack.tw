// 裝備欄（作品）：首頁取精選裝備，附屬工具在主卡內直接連出，保留原 ID 供成就與舊連結使用。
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
  partOf?: string;
  related?: string[];
  links?: { url: string; zh: string; en: string }[];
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
    summary: '十幾萬跑者用過 RQ。從跑力 v4 到「徐國峰 × AI」教練，我們把手錶數據翻譯成看得懂的訓練。首頁已有 20 種語言，白金會員與一對一學員也能同步 Garmin 自行車、游泳和重訓紀錄。',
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
        "Over 100,000 runners have used RQ to make sense of their watch data. We've built Runlevel v4 and our AI coach, Kuo-Feng Hsu × AI. Our homepage is available in 20 languages, and Premium and one-on-one coaching members can sync Garmin rides, swims and strength sessions.",
      flavor: 'I just wanted to write Coach Kuo-Feng Hsu a little program to calculate Runlevel. It turned into a company.',
      url: 'https://www.runningquotient.com/?lang=en',
      urlLabel: 'Visit RQ RunningQuotient',
      imageAlt:
        'RQ RunningQuotient card: 2013 Runlevel calculator launched, 2016 co-founded, 2019 second-gen real-time Runlevel, 2023 over 100,000 sign-ups, 2026 10th anniversary',
    },
  },
  {
    id: 'runlevel-calculator',
    name: 'RQ 跑力計算器',
    period: '2026 —',
    status: '進行中',
    quality: 'epic',
    use: '算配速',
    partOf: 'rq',
    summary: '半馬剛跑完，下一次輕鬆跑該跑多快？輸入一筆比賽成績，就能算出競賽跑力、六個訓練區間的配速，以及換個距離大約能跑多久。免登入。',
    flavor: '2013 年寫了第一版，十三年後還在算。',
    url: 'https://www.runningquotient.com/tools/runlevel-calculator',
    urlLabel: '用一筆成績算跑力',
    image: '/images/projects/runlevel-calculator.jpg',
    imageAlt: 'RQ 跑力計算器，跑者在田徑場上查看跑錶。',
    en: {
      name: 'RQ Runlevel Calculator',
      use: 'Find your pace',
      summary: 'Just finished a half marathon? Find your pace for the next easy run. Enter one race result to get your Runlevel, paces for six training zones and equivalent times at other distances. No sign-in needed.',
      flavor: 'I wrote the first version in 2013. Thirteen years later, still doing the math.',
      url: 'https://www.runningquotient.com/tools/runlevel-calculator?lang=en',
      urlLabel: 'Calculate your Runlevel',
      imageAlt: 'RQ Runlevel Calculator with a runner checking a watch at the track.',
    },
  },
  {
    id: 'race-checkup',
    name: 'RQ 賽前大體檢',
    period: '2026 —',
    status: '進行中',
    quality: 'rare',
    use: '看強項',
    partOf: 'rq',
    summary: '拿兩場不同距離的比賽成績來比一比，看看你偏速度型、耐力型，還是均衡型。沒跑過全馬也能玩，10K 加半馬就夠了。',
    flavor: '距離一拉長，你開始超車，還是開始跟自己對話？',
    url: 'https://www.runningquotient.com/campaign/precheck',
    urlLabel: '免費測看看',
    image: '/images/projects/precheck.png',
    imageAlt: 'RQ 賽前大體檢，速度派還是耐力派？',
    en: {
      name: 'RQ Pre-race Checkup',
      use: 'Find your strengths',
      summary: 'Compare two results at different distances to see whether you lean toward speed, endurance or a balance of both. A 10K and a half marathon are enough to get started.',
      flavor: 'When the distance goes up, do you start passing people or talking to yourself?',
      url: 'https://www.runningquotient.com/campaign/precheck?lang=en',
      urlLabel: 'Try the free checkup',
      image: '/images/projects/precheck-en.png',
      imageAlt: 'RQ Pre-race Checkup asks what type of runner you are.',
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
    summary: '臺北馬第 30 公里以後還有什麼坡？臺北馬和渣打臺北公益馬拉松的賽道都能免費逛。有跑力的 RQ 白金會員還能在開放模擬的賽道用自己的訓練資料跑一場，揪朋友上線加油。下一條想跑哪裡？會員可以到許願池提議或投票。',
    links: [{ url: 'https://race.runningquotient.com/wishes', zh: '賽道許願池', en: 'Course wishlist (in Chinese)' }],
    flavor: '分身在跑，真人在加油。',
    url: 'https://race.runningquotient.com/',
    urlLabel: '挑一條賽道逛逛',
    image: '/images/projects/race-simulator.jpg',
    imageAlt: 'RQ 賽道模擬器的四位跑者在臺北 101 前起跑。',
    en: {
      name: 'RQ Race Simulator',
      use: 'A whole race',
      summary: 'Explore the Taipei Marathon and Standard Chartered Taipei Charity Marathon courses for free. RQ Premium members with a Runlevel can simulate a race in real time on supported courses and invite friends to cheer. Members can suggest a course or vote for one on the wishlist.',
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
    summary: '波段操作派的岳母對上大盤市值仔的我，每局各自從 0% 起跑，比誰的報酬率高。共 21 局，2037 年元旦揭曉十年總成績。',
    flavor: '錢交給市場，時間留給真正重要的事。',
    url: 'https://bet.xjack.tw/',
    urlLabel: '看目前比數',
    image: '/images/projects/ten-year-bet.jpg',
    imageAlt: '十年之約對戰海報，岳母抓波段，叉傑克買進 ETF',
    featured: true,
    en: {
      name: 'Ten-Year Bet with My Mother-in-Law',
      summary:
        'My swing-trading mother-in-law vs. me, the buy-the-whole-market guy. We start each round at 0% and compare returns for that round. After 21 rounds, we’ll reveal the overall returns on January 1, 2037.',
      flavor: 'Let the market handle the money. Save your time for what really matters.',
      urlLabel: 'See the current score (in Chinese)',
      imageAlt: 'My mother-in-law and me on the Ten-Year Bet poster, swing trading vs. index investing',
    },
  },
  {
    id: 'midnight-meow',
    name: '小橘的深夜快遞',
    period: '2026',
    status: '進行中',
    quality: 'epic',
    summary: '我把九份豎崎路的 74 公尺石階做成 3D 遊戲。從昇平戲院出發，陪小橘冒雨送戲票。吃小魚乾會越跑越快，記得跳過路障！還有 10 張九份明信片可以收集，寫幾句話寄給朋友。',
    flavor: '這趟快遞的薪水，小橘堅持要領小魚乾。',
    url: '/jiufen/',
    urlLabel: '陪小橘送快遞',
    links: [
      { url: 'https://astra-games.ycombinator.com/g/midnight-meow-25z', zh: '到 Astra Games 幫小橘按讚', en: 'Like Midnight Meow on Astra Games' },
      { url: 'https://astra-games.ycombinator.com/', zh: '看其他作品與投稿', en: 'Browse games and submit yours' },
    ],
    image: '/jiufen/cover.jpg',
    imageAlt: '小橘背著紅色郵包，身後是九份茶樓和掛滿紅燈籠的濕石階。',
    featured: true,
    en: {
      name: 'Midnight Meow',
      summary: 'I recreated 74 meters of stone steps in Jiufen, Taiwan, as a 3D game. Help Xiaoju deliver a movie ticket from Shengping Theater in the rain. Snack on dried fish to speed up, jump over barriers and collect ten postcards to write and share.',
      flavor: 'Xiaoju insists on getting paid in dried fish.',
      urlLabel: 'Play Midnight Meow (in Chinese)',
      imageAlt: 'Xiaoju wears a red mailbag on the wet, lantern-lit steps outside a teahouse in Jiufen.',
    },
  },
  {
    id: 'tong-cat-island',
    name: '桐桐貓貓島',
    period: '2026',
    status: '進行中',
    quality: 'epic',
    summary: '桐桐畫設計圖、寫遊戲規則，我把島蓋出來。初版有 50 隻貓，現在從領養開始，最多能照顧 100 隻。你可以跟貓賽跑、下圍棋、改牠們的數學作業，沒電了就去貓貓商店買果汁。天氣還會跟著你選的城市變。',
    flavor: '島主：桐桐。工程師：爸爸。',
    url: 'https://tong.xjack.tw/',
    urlLabel: '上島玩玩看',
    image: '/images/projects/tong-cat-island.jpg',
    imageAlt: '桐桐貓貓島：桐桐用鉛筆畫的貓貓島設計圖',
    featured: true,
    en: {
      name: "Tongtong's Cat Island",
      summary:
        'Tongtong drew the plans and wrote the rules. I built the island. We started with 50 cats. Now you can adopt up to 100, race them on the track, grade their math homework and play Go. Out of energy? Grab juice at the Cat Shop. Even the weather can follow a city you pick.',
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
    summary: '把桐桐的金句和家裡的小事畫成多格漫畫，每週一、四在粉絲專頁連載。現在有了自己的漫畫網站，已收錄 {count} 話，手機上就能一話接一話翻。',
    links: [{ url: '/tongdad/read/', zh: '連續閱讀', en: 'Read in sequence (in Chinese)' }],
    flavor: '素材由桐桐無償提供，爸爸負責被吐槽。',
    url: '/tongdad/',
    urlLabel: '看全部漫畫',
    // 預覽圖：雲端「桐爸日記漫畫」典藏裡三篇已發表的（260301、260303、260312）
    image: '/images/projects/tongba-diary.jpg',
    imageAlt: '三篇桐爸日記漫畫：〈升級只差 2396 步〉、〈桐桐的人生優先順序〉、〈男子廁所守護神〉',
    en: {
      name: "Tong Dad's Diary",
      summary:
        "I turn Tongtong's one-liners and family moments into comics every Monday and Thursday on Facebook. The series now has its own reader with {count} episodes to flip through on your phone.",
      flavor: "Material provided by Tongtong, royalty-free. Dad's job is getting roasted.",
      urlLabel: 'Read all the comics (in Chinese)',
      imageAlt:
        'Three Tong Dad\'s Diary comics: "Just 2,396 Steps to Level Up," "Tongtong\'s Life Priorities," and "Guardian of the Men\'s Restroom"',
    },
  },
  {
    id: 'daily-quest',
    name: 'AI 今日任務',
    period: '2026 —',
    status: '進行中',
    quality: 'epic',
    summary: '我當 NPC，AI 每天出一題。今天可能是出門散步，明天可能是關掉手機陪家人聊天。接下任務，在現實世界做完，回來交任務、解鎖稱號，還能分享給隊友。',
    flavor: '冒險者，我這裡有個任務要交給你。',
    url: '/#daily-quest',
    urlLabel: '找叉傑克接任務',
    image: '/og-quest.jpg',
    imageAlt: '頭頂有黃色驚嘆號的叉傑克，正在派發今日任務。',
    en: {
      name: 'AI Daily Quest',
      summary: "I'm the NPC. AI writes a new quest each day. It might be a walk or a phone-free chat with family. Accept your quest, complete it in real life, then come back to turn it in, unlock titles and share with your party.",
      flavor: 'Adventurer, I have a quest for you.',
      urlLabel: "Get today's quest from XJack",
      imageAlt: 'XJack handing out a daily quest with a yellow exclamation mark over his head.',
    },
  },
  {
    id: 'free-tools',
    name: '叉傑克的免費小工具',
    period: '2026 —',
    status: '進行中',
    quality: 'rare',
    summary: '想把幾頁 PDF 存成圖片、對準開賣時間搶票，或查自己的公開 IP？這三個小工具打開就能用，免註冊、沒有廣告。轉檔時 PDF 會留在你的瀏覽器裡。',
    flavor: '自己用得到，就順手做給大家用。',
    url: '/tools/',
    urlLabel: '打開小工具箱',
    image: '/images/tools/clock.jpg',
    imageAlt: '免費小工具之一，搶票大時鐘可以對準台灣標準時間。',
    en: {
      name: "XJack's Free Tools",
      summary: 'Save PDF pages as images, check the time before ticket sales open or look up your public IP. No registration or ads. Your PDF stays in your browser during conversion.',
      flavor: 'I needed them myself. You might too.',
      urlLabel: 'Open the toolbox',
      imageAlt: 'The ticket clock, one of the free tools, shows Taiwan Standard Time.',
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

export const gearProjects = projects.filter((p) => !p.partOf);
export const toolsFor = (id: string) => projects.filter((p) => p.partOf === id);
