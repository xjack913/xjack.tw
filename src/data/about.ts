// 角色檔案（關於我）的內容。故事只用 XJack 自己公開寫過、講過的事（出處見成就頁），語氣照他平常說話。
// 英文版：每筆的 en 跟中文放在一起（英文角色檔案 /en/about/ 用），改中文時記得看英文要不要跟著改。
// 英文同樣第一人稱、口語、玩家梗；數字、日期、人名照中文，不另外加中文沒有的事。
import { person } from './site';

// 英文角色檔案開頭的導言：原本中文角色檔案底部「In English」那段簡介（已上線、是譯名的依據），公司名改成 RQ RunningQuotient（2026-12-04 雙語化）
export const introEn = `XJack Hsu (Hung-Wei Hsu) is the co-founder and CEO of RQ RunningQuotient, a running analytics and training platform he started in 2016 with coaches Kuo-Feng Hsu and Lo U Ian. Trained in computer graphics at National Dong Hwa University's GAMELab, he turns watch data into training that runners can actually use. He also draws "Tong Dad's Diary", a comic about his daughter, runs a public ten-year index-investing challenge, and has been playing World of Warcraft for twenty years.`;

export interface ProfileItem {
  label: string;
  value: string;
  /** 英文版；zhAside 是英文值後面括號附上的中文原文（例如本名），英文頁會包 lang="zh-Hant-TW" */
  en?: { label: string; value: string; zhAside?: string };
}

// 基本資料：頁面上寫出本名的只有這一頁（首頁只在搜尋標題和結構化資料裡帶本名）
export const profile: ProfileItem[] = [
  { label: '本名', value: '許紘瑋（Hung-Wei Hsu）', en: { label: 'Real name', value: 'Hung-Wei Hsu', zhAside: '許紘瑋' } },
  // 東華資工：大學 4 年＋碩士 2 年＋博士班 6 年（XJack 2026-10-28 更正）
  {
    label: '出身',
    value: '出生在臺北的雲林人，在花蓮東華練功十二年',
    en: { label: 'Origin', value: 'Born in Taipei to a Yunlin family, then spent twelve years leveling up at Dong Hwa University in Hualien' },
  },
  { label: '公會', value: 'RQ 跑力（共同創辦人暨執行長）', en: { label: 'Guild', value: 'RQ RunningQuotient (co-founder and CEO)' } },
  {
    label: '隊友',
    value: '徐國峰、羅譽寅兩位教練，還有不用睡覺的 AI',
    en: { label: 'Party', value: 'Coach Kuo-Feng Hsu, Coach Lo U Ian, and an AI that never sleeps' },
  },
  { label: '家族', value: '桐媽、桐桐', en: { label: 'Family', value: 'My wife and our daughter Tongtong' } },
  {
    label: '名字由來',
    value: '「叉傑克」原本是我的線上遊戲暱稱，後來就一路用到現在',
    en: { label: 'Name origin', value: '"XJack" started out as my online gaming handle, and it just stuck' },
  },
];

// reading：每章底下的「延伸閱讀」，填站內網址（文章、主題頁、裝備、桐爸日記），標題建置時自動帶出；網址打錯建置會失敗。
// 讓搜尋引擎和 AI 從這頁順著連到對應的文章（2026-11-09 SEO／GEO 檢查）
// en.heading 的章名照遊戲關卡：新手村 Starting Zone、轉職 Class Change、解鎖新職業 New Class Unlocked；
// en.paragraphs 段數不必跟中文一樣
export interface Chapter {
  heading: string;
  reading: string[];
  paragraphs: string[];
  en?: { heading: string; paragraphs: string[] };
}

export const story: Chapter[] = [
  {
    heading: '新手村：東華 GAMELab',
    reading: ['/blog/fb-186246639725915/', '/blog/tag/遊戲/'],
    paragraphs: [
      '我在花蓮東華唸資工，進了戴文凱教授的 GAMELab。實驗室說是研究電腦繪圖學，但最好的應用就是遊戲，所以我們一起研究、一起寫程式，也一起打電動到深夜，連隔壁實驗室的教授都跑來關切。',
      '做完第一個多人連線遊戲「東華 Online」，我還覺得自己可以直接去暴雪上班。研究所時第一次幫鐵人隊教練徐國峰寫程式：一個環島募款的即時追蹤網站，17 天、1,017 公里。',
    ],
    en: {
      heading: 'Starting Zone: NDHU GAMELab',
      paragraphs: [
        "I studied computer science at National Dong Hwa University in Hualien and joined Prof. Wen-Kai Tai's GAMELab. Officially, the lab studied computer graphics. But let's be honest, the best thing you can do with computer graphics is make games. So we researched together, coded together, and gamed together late into the night, so late that even a professor from the lab next door came by to see what was going on.",
        'After finishing my first multiplayer online game, Dong Hwa Online, I figured I was ready to walk straight into a job at Blizzard. In grad school I wrote my first program for triathlon team coach Kuo-Feng Hsu: a live tracking site for a round-Taiwan fundraising trip. 17 days, 1,017 kilometers.',
      ],
    },
  },
  {
    heading: '轉職：從博士班出走去創業',
    reading: [
      '/blog/fb-1408141917993695/',
      '/blog/tag/全馬PB班/',
      '/blog/b-201702-garminpb-2017/',
      '/blog/b-201711-2017pb-15301/',
      '/projects/#form-camera',
      '/projects/#race-simulator',
    ],
    paragraphs: [
      '2013 年底，我跟國峰一起做了「跑力計算器」；2014 年，我從博士班休學去創業。那時候的我，是連操場一圈都跑不完、400 公尺就喘到懷疑人生的工程師宅宅。',
      '2016 年 3 月 15 日，我跟徐國峰、羅譽寅兩位教練一起創立 RQ 跑力。當年只是想幫國峰寫個程式算跑力，沒想到這功能寫成了一家公司。後來辦了 Garmin 全馬 PB 班、獨家代理 STRYD、把訓練營搬到線上，一路打到十週年，十幾萬跑者用過。',
      '搞懂科學化訓練之後，我的半馬從第一場的 3 小時 15 分，進步到 1 小時 53 分。人生第一場全馬是 2017 年的渣打，5 小時 09 分，在寒流裡跑完。',
      '跑了五個多小時，每一步踩在地上的時間卻只有零點幾秒。後來我做了兩件跑步裝備，剛好一件看一步，一件看一場。用跑姿相機，可以停在腳落地的那一格。換成 RQ 賽道模擬器，就讓分身照著我的跑力，花上好幾個小時跑完一場馬拉松。',
    ],
    en: {
      heading: 'Class Change: Leaving the PhD to Start a Company',
      paragraphs: [
        "At the end of 2013, Kuo-Feng and I built the Runlevel calculator. In 2014 I took leave from my PhD program to start a company. Back then I was a nerdy engineer who couldn't run a single lap of the track. 400 meters and I was gasping and questioning my life choices.",
        'On March 15, 2016, I co-founded RQ RunningQuotient with Coach Kuo-Feng Hsu and Coach Lo U Ian. I just wanted to write Kuo-Feng a program to calculate Runlevel, and that one feature turned into a company. Then came the Garmin Marathon PB Class, the exclusive STRYD distributorship, and our training camps moving online. We fought our way to our 10th anniversary, and well over 100,000 runners have used RQ.',
        'Once I figured out science-based training, my half marathon went from 3 hours 15 minutes in my first race to 1 hour 53 minutes. My first full marathon was the 2017 Taipei Standard Chartered Marathon: 5 hours 9 minutes, run in the middle of a cold snap.',
        'Over five hours of running, yet each foot spent only a fraction of a second on the ground per step. I’ve since built two pieces of running gear, one for a single stride and one for a whole race. With RQ Form Camera I can freeze the frame where my foot touches down. With RQ Race Simulator I can watch my avatar spend hours running a marathon at my Runlevel.',
      ],
    },
  },
  {
    heading: '解鎖新職業：桐爸',
    reading: ['/tongdad/', '/blog/fb-1620725693401982/', '/blog/tag/家庭與桐爸/'],
    paragraphs: [
      '2019 年底我和在東華認識的桐媽結婚，婚禮用一場路跑當主軸。2020 年桐桐出生，那一年我更強烈感受到生命很脆弱，也決定把推廣有氧訓練當成這輩子的志業。',
      '現在我把桐桐每天冒出來的金句畫成「桐爸日記」，素材她無償提供，被吐槽的是我。她自己畫了一座貓貓島，我就把它做成真的可以玩的遊戲。',
    ],
    en: {
      heading: 'New Class Unlocked: Tong Dad',
      paragraphs: [
        'At the end of 2019 I married my wife, whom I met at Dong Hwa, and we built our wedding around a road race. Tongtong was born in 2020. That year I felt more strongly than ever how fragile life is, and I decided to make promoting aerobic training my life\'s work.',
        "These days I turn the one-liners Tongtong comes up with every day into comics I call Tong Dad's Diary. She provides the material royalty-free, and I'm the one getting roasted. She drew her own cat island, so I turned it into a game you can actually play.",
      ],
    },
  },
  {
    heading: '現在：繼續出去闖',
    reading: ['/blog/tag/投資/', '/blog/fb-1492194812921738/', '/blog/tag/AI-與開發/', '/blog/fb-1452805726860647/'],
    paragraphs: [
      '2025 年底，我把粉絲專頁改名「叉傑克 XJack」，不只聊跑步數據，也寫創業、家庭和投資。2026 年開始公開跟家人比十年的投資績效，我是那個買了就不動的大盤市值仔。',
      '2025 年我又考回戴老師的博士班，2026 年 6 月決定再休學一次，把時間花在真正熱愛的事上：跟 AI 組隊把 RQ 的待辦清單一條一條打完。晚上有空，就回艾澤拉斯打 M+。',
    ],
    en: {
      heading: 'Now: Still Out Adventuring',
      paragraphs: [
        "At the end of 2025 I renamed my Facebook page to XJack and stopped writing only about running data. Now it's startups, family and investing too. In 2026 I started a public ten-year investing showdown with my family. I'm the index investor who buys the whole market and never touches it.",
        "In 2025 I got back into Prof. Tai's PhD program, and in June 2026 I decided to take leave again and spend my time on what I truly love: partying up with AI to clear RQ's to-do list, one quest at a time. On free evenings, I head back to Azeroth to run Mythic+ keys.",
      ],
    },
  },
];

// 前兩條跟 site.ts 的 belief、motto 是同一句話，英文直接用 person.en 那邊的，不寫第二份
export const beliefs: { title: string; text: string; en?: { title: string; text: string } }[] = [
  {
    title: '最好 20 年前開始；第二好的開始時間，就是現在。',
    text: '跑步訓練和指數投資其實是同一件事：時間 × 複利 × 紀律。越早開始複利越大，但任何時候開始都不嫌晚。',
    en: {
      title: person.en.belief,
      text: "Running training and index investing are really the same thing: time × compounding × discipline. The earlier you start, the more it compounds, but it's never too late to start.",
    },
  },
  {
    title: '我相信生命的每一秒都有意義。',
    text: '這也是 RQ 的口號：Make Every Second Count.',
    en: { title: person.en.motto, text: "It's also RQ's slogan: Make Every Second Count." },
  },
  {
    title: '跑步可以很感性，訓練一定要理性。',
    text: '我做的事情，說穿了就是把數據翻譯成訓練。',
    en: { title: 'Running can be emotional. Training has to be rational.', text: 'Boiled down, my job is translating data into training.' },
  },
  {
    title: '錢交給市場，時間留給真正重要的事。',
    text: '投資上真正的超能力，就是不要太努力。',
    // 跟裝備欄「十年之約」的 flavor 是同一句，英文也一樣
    en: { title: 'Let the market handle the money. Save your time for what really matters.', text: 'The real superpower in investing is not trying too hard.' },
  },
];

