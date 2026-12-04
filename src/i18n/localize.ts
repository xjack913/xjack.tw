// 資料取英文：英文缺值、空字串或只有空白一律回中文並標記 fallback。
// 中文值是 undefined／null 時回空字串，不會變成字串 "undefined"（2026-12-04 code review 第 6 項）。
import type { Lang } from './lang';

export type Localized = { value: string; fallback: boolean };

export function pick<T extends object, K extends keyof T>(
  item: T & { en?: Partial<Pick<T, K>> },
  key: K,
  lang: Lang,
): Localized {
  const zh = item[key] == null ? '' : String(item[key]);
  if (lang === 'zh') return { value: zh, fallback: false };
  const en = item.en?.[key];
  if (typeof en === 'string' && en.trim() !== '') return { value: en, fallback: false };
  return { value: zh, fallback: true };
}

// 英文連結文字連到中文內容時的結尾標示（成就、裝備的 en.linkLabel／urlLabel 都照這個寫法）
export const ZH_SUFFIX = '(in Chinese)';

// 英文頁的連結是否連到中文頁：連結文字缺英文（退回中文），或英文文字以「(in Chinese)」結尾。
// 是的話連結要標 hreflang="zh-Hant-TW"（成就頁、裝備頁共用這套規則）。
// 第二期起冒險日誌有英文介面（/en/blog/…）：文章內容仍是中文，連結文字照樣標 (in Chinese)，
// 但連過去的頁面是英文介面（<html lang="en">），所以 href 以 /en/ 開頭時不算，<a> 不帶 hreflang
export function isZhTarget(lang: Lang, label: Localized, href?: string): boolean {
  if (href !== undefined && (href === '/en' || href.startsWith('/en/'))) return false;
  return lang === 'en' && (label.fallback || label.value.endsWith(ZH_SUFFIX));
}
