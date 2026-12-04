import { milestones, type Milestone, type MilestoneCategory } from '../data/milestones';
import type { Lang } from '../i18n/lang';
import { pick, type Localized } from '../i18n/localize';

export const categories: Record<MilestoneCategory, string> = {
  rq: '創業',
  study: '學業',
  running: '跑步',
  family: '家庭',
  investing: '投資',
  creative: '創作',
  fanpage: '粉絲專頁',
  media: '媒體與演講',
  life: '人生',
};

const categoriesEn: Record<MilestoneCategory, string> = {
  rq: 'Business',
  study: 'Study',
  running: 'Running',
  family: 'Family',
  investing: 'Investing',
  creative: 'Creative',
  fanpage: 'Facebook Page',
  media: 'Media & Talks',
  life: 'Life',
};

/** 成就分類的顯示名稱（篩選鈕、每筆成就的分類標籤） */
export const categoriesFor = (lang: Lang): Record<MilestoneCategory, string> => (lang === 'en' ? categoriesEn : categories);

const key = (m: Milestone) => m.date.padEnd(10, '-');

/** 由新到舊 */
export function sortedMilestones() {
  return [...milestones].sort((a, b) => key(b).localeCompare(key(a)));
}

export const yearOf = (m: Milestone) => Number(m.date.slice(0, 4));

export function byYear() {
  const map = new Map<number, Milestone[]>();
  for (const m of sortedMilestones()) {
    const y = yearOf(m);
    map.set(y, [...(map.get(y) ?? []), m]);
  }
  return map;
}

/** 成就點數：一般 10 點，重要時刻 50 點（純好玩的遊戲規則） */
export const pointsOf = (m: Milestone) => (m.major ? 50 : 10);

export function achievementStats() {
  return {
    count: milestones.length,
    points: milestones.reduce((n, m) => n + pointsOf(m), 0),
    majors: milestones.filter((m) => m.major).length,
  };
}

/** 日期顯示：2016.03.15／2016.03／2016 */
export const formatMilestoneDate = (date: string) => date.replaceAll('-', '.');

/** 分段圖從跑力計算器那年開始一年一圈，更早的東華求學時期併成一格「起跑前」 */
export const LAP_START = 2013;

/** 分段圖上那一年的代表事件要顯示的字：有短標題用短標題，英文缺短標題但有英文標題就用英文標題 */
function headlineOf(m: Milestone, lang: Lang): { what: Localized; field: string } {
  const key = m.short ? 'short' : 'title';
  const what = pick(m, key, lang);
  if (what.fallback && key === 'short') {
    const title = pick(m, 'title', lang);
    if (!title.fallback) return { what: title, field: `milestones[${m.date}].title` };
  }
  return { what, field: `milestones[${m.date}].${key}` };
}

/** 首頁分段圖：每年一圈，記錄件數與那一年的代表事件（what：要顯示的字；field：缺英文時回報的欄位名） */
export function laps(lang: Lang = 'zh') {
  const years = [...byYear().entries()].sort((a, b) => a[0] - b[0]);
  const pickHeadline = (list: Milestone[]) => {
    const chronological = [...list].reverse();
    return chronological.find((m) => m.lap) ?? chronological.find((m) => m.major) ?? chronological[0];
  };
  const before = years.filter(([y]) => y < LAP_START).flatMap(([, list]) => list);
  const prelude = before.length
    ? [
        {
          year: LAP_START - 1,
          label: `~${LAP_START - 1}`,
          count: before.length,
          majors: before.filter((m) => m.major).length,
          // 新手村這格不是單一里程碑，字直接寫在這裡（完整名稱：新手村：東華資工與 GAMELab／Starting zone: NDHU CSIE & GAMELab，分段圖只用短的）
          what: {
            value: lang === 'en' ? 'Starting zone' : '新手村：東華',
            fallback: false,
          } as Localized,
          field: 'laps.prelude',
        },
      ]
    : [];
  return [
    ...prelude,
    ...years
      .filter(([y]) => y >= LAP_START)
      .map(([year, list]) => ({
        year,
        label: String(year),
        count: list.length,
        majors: list.filter((m) => m.major).length,
        ...headlineOf(pickHeadline(list), lang),
      })),
  ];
}
