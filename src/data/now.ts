// 首頁「任務日誌」（原本的「最近在忙」）。每次有大變化就改這裡，並更新 nowUpdated。
// kind：主線任務／裝備製作／支線任務／每週任務／長期任務／休閒活動
// en：英文首頁用，欄位跟中文一一對應（text 一樣可以放連結）；nowUpdated 中英共用

export interface Quest {
  kind: string;
  label: string;
  text: string;
  progress: string;
  en?: { kind?: string; label?: string; text?: string; progress?: string };
}

export const nowUpdated = '2026.12.17';

export const now: Quest[] = [
  {
    kind: '主線任務',
    label: 'RQ 跑力：第 11 年',
    text: '「徐國峰 × AI」AI 教練在十週年上線了。接下來把待辦清單上的五百多條任務，一條一條打完。',
    progress: '進行中',
    en: {
      kind: 'Main quest',
      label: 'RQ RunningQuotient: year 11',
      text: '"Kuo-Feng Hsu × AI," our AI coach, went live for our 10th anniversary. Next up: clearing the 500-plus quests on my to-do list, one at a time.',
      progress: 'In progress',
    },
  },
  {
    kind: '裝備製作',
    label: '從一步到一場馬拉松',
    text: '這次做了兩件跑步裝備。用<a href="/projects/#form-camera">跑姿相機</a>把一步拆成幾十格，再用<a href="/projects/#race-simulator">RQ 賽道模擬器</a>讓分身去跑完 42.195 公里。',
    progress: '兩件都能玩了',
    en: {
      kind: 'Crafting',
      label: 'From one stride to a marathon',
      text: 'I made two pieces of running gear. Break down a single stride frame by frame with <a href="/en/projects/#form-camera">RQ Form Camera</a>, then send your avatar out for all 42.195 km with <a href="/en/projects/#race-simulator">RQ Race Simulator</a>.',
      progress: 'Both ready to try',
    },
  },
  {
    kind: '支線任務',
    label: '跟 AI 組隊寫程式',
    text: '2026 年 6 月第二次從博士班休學，改跟 AI 組隊開發 RQ。三週做完以前三個月的進度，隊友不用睡覺。',
    progress: '進行中',
    en: {
      kind: 'Side quest',
      label: 'Partying up with AI to code',
      text: 'In June 2026 I took my second leave of absence from my PhD and partied up with AI to build RQ instead. We cleared three months of work in three weeks. My teammate never sleeps.',
      progress: 'In progress',
    },
  },
  {
    kind: '每週任務',
    label: '桐爸日記',
    text: '每週一、四在<a href="https://www.facebook.com/rqxjack" target="_blank" rel="noopener">粉絲專頁</a>更新桐桐的家庭漫畫，素材由桐桐無償提供。LINE 貼圖也上架了。',
    progress: '每週一、四',
    en: {
      kind: 'Weekly quest',
      label: "Tong Dad's Diary",
      text: 'Every Monday and Thursday I post a new family comic about Tongtong on my <a href="https://www.facebook.com/rqxjack" target="_blank" rel="noopener">Facebook page</a>. All material provided by Tongtong, royalty-free. LINE stickers are out too.',
      progress: 'Mon & Thu',
    },
  },
  {
    kind: '長期任務',
    label: '跟岳母的十年之約',
    text: '大盤市值仔對上波段操作派，各拿 100 萬比十年。第一局 12 月 31 日結算。<a href="https://bet.xjack.tw/" target="_blank" rel="noopener">看比數</a>',
    progress: '第 1 局／共 20 局',
    en: {
      kind: 'Long-term quest',
      label: 'Ten-year bet with my mother-in-law',
      text: 'Index investor vs. swing trader: we each put in NT$1 million and see who wins after ten years. Round 1 settles on December 31. <a href="https://bet.xjack.tw/" target="_blank" rel="noopener">See the score</a>',
      progress: 'Round 1 of 20',
    },
  },
  {
    kind: '休閒活動',
    label: '魔獸世界',
    text: '二十年前就在艾澤拉斯開團，現在還在打 M+，桐媽也一起玩。',
    progress: '永不畢業',
    en: {
      kind: 'Just for fun',
      label: 'World of Warcraft',
      text: 'I started leading raids in Azeroth 20 years ago and still run Mythic+ keys today. My wife plays too.',
      progress: 'Never graduating',
    },
  },
];
