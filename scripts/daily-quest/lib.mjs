// 每日任務的純函式（不碰網路、不碰檔案），scripts/daily-quest.mjs 和 tests/daily-quest.test.mjs 共用。
// 注意：只能 import 專案內的相對路徑檔，不得 import 任何 npm 套件——產生任務的 job 拿得到 API 金鑰，
// 而且刻意不跑 npm ci（docs/PLAN.md 第 8 節：權杖不跟 npm 套件跑在同一個 job）。
import { CJK } from '../../src/i18n/cjk.ts';

// 主題每天輪替，對應叉傑克的幾個身分；跑步只是其中之一（docs/PLAN.md 第 1 節：不要包裝成「愛跑步的人」）。
// 刻意是 6 個不是 7 個：每週同一天不會固定同一個主題。
export const THEMES = [
  { id: 'startup', hint: '創業與做產品：把一件拖很久的小事做完、問使用者一個好問題、整理待辦清單這類' },
  { id: 'ai', hint: '跟 AI 組隊：用 AI 學一個新東西、讓 AI 幫忙省下一件瑣事、寫一小段程式這類' },
  { id: 'family', hint: '家庭與陪伴：陪家人或朋友做一件小事、放下手機好好聊天這類（不要提到任何真實人物的名字或細節）' },
  { id: 'gaming', hint: '遊戲人生：把日常小挑戰包裝成魔獸世界風格的副本或成就（不要求真的去打電動）' },
  { id: 'running', hint: '跑步與運動：輕鬆、安全、任何程度都能完成，不指定配速，也不要求長距離' },
  { id: 'learning', hint: '學習與閱讀：讀幾頁書、學一個新概念、把學到的東西講給別人聽這類' },
];

export const MODEL = 'claude-sonnet-5-5';
export const RECENT_MAX = 7;

// 長度上限：卡片排版放得下；下限：擋掉空字串或只有一兩個字的怪答案
export const LIMITS = {
  zh: { label: [4, 24], text: [10, 90], reward: [2, 24] },
  en: { label: [4, 60], text: [10, 220], reward: [2, 60] },
};

/** 台灣時間的日期字串 YYYY-MM-DD（排程在 UTC 16:05 跑，等於台灣 00:05） */
export function taipeiDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(now);
}

/** 依日期決定主題：從 1970-01-01 起算的天數取餘數，同一天重跑會拿到同一個主題 */
export function themeFor(date) {
  const days = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000);
  return THEMES[((days % THEMES.length) + THEMES.length) % THEMES.length];
}

export const SYSTEM_PROMPT = `你是「叉傑克 XJack」個人網站的任務發布官。網站設計成一份魔獸世界風格的冒險者角色檔案，首頁每天放一則「今日任務」給讀者挑戰。

規則：
- 任務是給「讀者」今天做的，不是叉傑克的經歷。不要描述叉傑克或他家人做過、正在做的任何事，也不要提到任何真實人物的名字。
- 一天之內做得完、安全、不花錢或幾乎不花錢，任何年齡與體能的人都能完成。
- 語氣輕鬆、有一點幽默。遊戲梗（副本、成就、經驗值、裝備、坐騎……）用在標題與獎勵就好，任務內容要具體、讀了就知道要做什麼。
- 不要提到任何學校、社區、地址或具體地點，也不要放 email、電話、帳號或任何聯絡方式。
- 不要放網址、網域名稱、HTML、emoji、表情符號，也不要換行。
- 中文用台灣慣用的繁體中文與全形標點；中文與英文、數字之間加半形空格。
- 英文版是同一則任務的自然英文版本，不是逐字翻譯，而且不能出現任何中文字。

長度：
- label_zh：任務名稱，4～20 個字；label_en：60 個字元以內
- text_zh：任務內容，一到兩句，80 個字以內；text_en：200 個字元以內
- reward_zh：遊戲風格的獎勵，例如「好心情 +10」，20 個字以內；reward_en：50 個字元以內`;

export function buildUserPrompt(date, theme, recent) {
  const avoid = recent.length ? `\n最近幾天出過的任務（不要重複或太像）：\n${recent.map((r) => `- ${r}`).join('\n')}` : '';
  return `今天是 ${date}。今天的主題：${theme.hint}。${avoid}\n\n請出一則今日任務。`;
}

export const OUTPUT_SCHEMA = {
  type: 'object',
  properties: {
    label_zh: { type: 'string' },
    text_zh: { type: 'string' },
    reward_zh: { type: 'string' },
    label_en: { type: 'string' },
    text_en: { type: 'string' },
    reward_en: { type: 'string' },
  },
  required: ['label_zh', 'text_zh', 'reward_zh', 'label_en', 'text_en', 'reward_en'],
  additionalProperties: false,
};

export function buildRequest(date, theme, recent) {
  return {
    model: MODEL,
    // Sonnet 5.5 預設會思考，思考也算輸出 token；effort 調低、上限留寬，避免答案被截斷
    max_tokens: 4000,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: OUTPUT_SCHEMA } },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserPrompt(date, theme, recent) }],
  };
}

/**
 * 檢查模型的回覆，回傳 { quest } 或 { error }。
 * 任何一項不合格都不寫檔，網站繼續顯示昨天的任務。
 */
export function parseResponse(resp) {
  if (!resp || typeof resp !== 'object') return { error: '回應不是物件' };
  if (resp.stop_reason !== 'end_turn') return { error: `stop_reason=${resp.stop_reason}` };
  const block = (resp.content ?? []).find((b) => b.type === 'text');
  if (!block) return { error: '回應沒有文字區塊' };
  let raw;
  try {
    raw = JSON.parse(block.text);
  } catch {
    return { error: '回應不是合法 JSON' };
  }
  const quest = {
    zh: { label: raw.label_zh, text: raw.text_zh, reward: raw.reward_zh },
    en: { label: raw.label_en, text: raw.text_en, reward: raw.reward_en },
  };
  const error = validateQuest(quest);
  return error ? { error } : { quest };
}

export function validateQuest(quest) {
  for (const lang of ['zh', 'en']) {
    for (const [field, [min, max]] of Object.entries(LIMITS[lang])) {
      const v = quest?.[lang]?.[field];
      const name = `${field}_${lang}`;
      if (typeof v !== 'string') return `${name} 不是字串`;
      const len = [...v.trim()].length;
      if (len < min || len > max) return `${name} 長度 ${len} 不在 ${min}～${max}`;
      if (/[\r\n<>]|https?:|www\./i.test(v)) return `${name} 含換行、角括號或網址`;
      if (/\p{Extended_Pictographic}/u.test(v)) return `${name} 含 emoji`;
      // 控制字元、零寬字元、方向控制字元（U+202E 會讓分享文字顯示錯亂）、行分隔符
      if (/[\p{Cc}\p{Cf}\u2028\u2029]/u.test(v)) return `${name} 含控制或隱藏字元`;
      // 純網域（LINE、Threads 會自動轉成連結）、email、電話號碼
      if (/@|\b[a-z0-9-]+\.(com|tw|net|org|io|ly|me|app|dev|co|info)\b/i.test(v)) return `${name} 含網域或 email`;
      if (/\d[\d\s-]{7,}\d/.test(v)) return `${name} 含疑似電話的長串數字`;
      // 任務是寫給讀者的，不該提到叉傑克或家人（docs/PLAN.md 第 5 節隱私規則）；真實姓名不列在這裡，公開 repo 列出來本身就是外洩
      if (/叉傑克|xjack|傑克|桐|岳母/i.test(v)) return `${name} 提到叉傑克或家人`;
      if (lang === 'zh' && !CJK.test(v)) return `${name} 沒有中文`;
      if (lang === 'en' && CJK.test(v)) return `${name} 含中日韓文字`;
    }
  }
  return null;
}

/** 最近幾則（不含 date 當天）的中文任務名，放進提示讓模型避開重複 */
export function recentLabels(log, date) {
  return log.filter((e) => e.date !== date).slice(0, RECENT_MAX).map((e) => e.zh.label);
}

/**
 * 組出要寫回 src/data/quest-log.json 的任務歷史：新的在最前面；同一天重產就取代那一天。
 * 每一則都會變成一頁 /quest/<日期>/，分享出去的連結永遠打得開。
 */
export function nextLog(log, date, theme, quest) {
  const trim = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.trim()]));
  const entry = { date, theme: theme.id, model: MODEL, zh: trim(quest.zh), en: trim(quest.en) };
  return [entry, ...log.filter((e) => e.date !== date)];
}

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
