// 每日任務的歷史（scripts/daily-quest.mjs 每天加一則，新的在最前面）。
// 首頁顯示最新一則；每一則都有自己的分享頁 /quest/<日期>/。
import log from '../data/quest-log.json';

export interface QuestText {
  label: string;
  text: string;
  reward: string;
}

export interface QuestEntry {
  date: string;
  theme: string;
  model: string;
  zh: QuestText;
  en: QuestText;
}

export const quests: QuestEntry[] = log;

// 建置時再擋一次：date 會變成網址 /quest/<日期>/，格式不對就讓建置失敗（部署流程不跑測試，這裡是最後一道）
for (const q of quests) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(q.date)) throw new Error(`quest-log.json 的日期格式不對：${q.date}`);
}
if (quests.length === 0) throw new Error('quest-log.json 沒有任何任務');

/** 最新一則（首頁的「給你的今日任務」） */
export function latestQuest(): QuestEntry {
  return quests[0];
}
