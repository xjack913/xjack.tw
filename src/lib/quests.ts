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

/** 最新一則（首頁的「給你的今日任務」） */
export function latestQuest(): QuestEntry {
  return quests[0];
}
