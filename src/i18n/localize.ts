// 資料取英文：英文缺值或空字串一律回中文並標記 fallback。
import type { Lang } from './lang';

export type Localized = { value: string; fallback: boolean };

export function pick<T extends object, K extends keyof T>(
  item: T & { en?: Partial<Pick<T, K>> },
  key: K,
  lang: Lang,
): Localized {
  const zh = String(item[key]);
  if (lang === 'zh') return { value: zh, fallback: false };
  const en = item.en?.[key];
  if (typeof en === 'string' && en !== '') return { value: en, fallback: false };
  return { value: zh, fallback: true };
}
