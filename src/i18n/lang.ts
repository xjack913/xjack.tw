// 語言路徑工具：中文在根路徑，英文在 /en 前綴。
// 注意：本檔不得有無副檔名的 import，讓 Node 測試能直接執行。
import { REDIRECTS } from '../data/redirects.ts';

export type Lang = 'zh' | 'en';

// 有英文版的頁面（以中文路徑表示）
export const EN_PAGES: readonly string[] = [
  '/',
  '/about/',
  '/timeline/',
  '/projects/',
  '/tools/',
  '/tools/clock/',
  '/tools/pdf-to-png/',
  '/tools/my-ip/',
];

// 每日任務頁 /quest/<日期>/（2026-12-05 加）：中英文各一頁、互為對應，hreflang 成對、canonical 指自己。
// 不放進 EN_SECTIONS：那邊的單篇頁是「中文正本＋英文介面」，英文 canonical 會指回中文；任務頁的英文是獨立的英文任務，分享到 FB 要顯示英文。
export const QUEST_PATH_RE = /^\/quest\/\d{4}-\d{2}-\d{2}\/$/;

// 整個區段底下的頁面都有英文版（第二期：冒險日誌、桐爸日記），但 /tongdad/rss.xml 不做英文版
export const EN_SECTIONS: readonly string[] = ['/blog/', '/tongdad/'];

// 區段底下「不是單篇內容」的固定第二層（主題頁在 tag/ 底下、漫畫連續閱讀 read）。
// 這是黑名單：區段底下新增固定頁（例如 /blog/archive/）時要加進來，否則會被當成單篇頁：canonical 指中文、被排除在 sitemap 外。
const NON_CONTENT_SEGMENTS = new Set(['tag', 'read']);

// 區段底下明確沒有英文版的路徑（以 zhPathOf 正規化後的形式比對）：
// /tongdad/rss.xml 不做英文版；astro.config.mjs 的轉址頁（例如 /tongdad/260508）只是轉址，也沒有英文版。
// 原本用「slug 含 . 就排除」，會把 /blog/v2.0-release/ 這種 slug 帶點的文章當成非內容頁（2026-12-04 code review 第 3、5 項）
const NO_EN_PATHS = new Set(['/tongdad/rss.xml/', ...Object.keys(REDIRECTS).map((p) => zhPathOf(p))]);
const hasNoEn = (zh: string): boolean => NO_EN_PATHS.has(zh);

export function langFromPath(pathname: string): Lang {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'zh';
}

// 去掉 /en 前綴並補結尾斜線，回傳中文路徑
export function zhPathOf(pathname: string): string {
  let p = pathname;
  if (p === '/en') p = '/';
  else if (p.startsWith('/en/')) p = p.slice(3);
  if (!p.startsWith('/')) p = '/' + p;
  return p.endsWith('/') ? p : p + '/';
}

// 單篇內容頁（文章、單話漫畫）：區段底下再多一層 slug。
// /blog/、/blog/tag/<x>/、/tongdad/、/tongdad/read/ 都不是。英文版 canonical 指回中文頁、不放 hreflang、不進 sitemap。
export function isContentPage(zhPath: string): boolean {
  const zh = zhPathOf(zhPath);
  for (const section of EN_SECTIONS) {
    if (!zh.startsWith(section)) continue;
    const rest = zh.slice(section.length).split('/').filter(Boolean);
    return rest.length === 1 && !NON_CONTENT_SEGMENTS.has(rest[0]) && !hasNoEn(zh);
  }
  return false;
}

export function enPathOf(zhPath: string): string | null {
  const zh = zhPathOf(zhPath);
  if (hasNoEn(zh)) return null;
  const inSection = EN_SECTIONS.some((s) => zh.startsWith(s));
  if (!inSection && !EN_PAGES.includes(zh) && !QUEST_PATH_RE.test(zh)) return null;
  return zh === '/' ? '/en/' : '/en' + zh;
}

// 成對的 hreflang 只給列表型頁面；單篇內容頁（正本在中文）回 null
export function alternates(pathname: string): { zh: string; en: string } | null {
  const zh = zhPathOf(pathname);
  const en = enPathOf(zh);
  return en && !isContentPage(zh) ? { zh, en } : null;
}

// 語言切換按鈕的目標：有對應頁就去對應頁（單篇內容頁沒有 hreflang，但仍互切），沒有就回英文首頁
export function switchTarget(pathname: string): string {
  const zh = zhPathOf(pathname);
  const en = enPathOf(zh);
  if (langFromPath(pathname) === 'en') return zh;
  return en ?? '/en/';
}

// 英文單篇內容頁：canonical 指回中文頁、不放 hreflang、不進 sitemap（Base、check-i18n、astro.config 共用這一個判斷）
export function isEnContentPath(pathname: string): boolean {
  return langFromPath(pathname) === 'en' && isContentPage(pathname);
}

// canonical：英文單篇內容頁指回對應中文頁（正本），其餘頁指自己
export function canonicalPath(pathname: string): string {
  return isEnContentPath(pathname) ? zhPathOf(pathname) : pathname;
}

export function htmlLang(lang: Lang): 'zh-Hant-TW' | 'en' {
  return lang === 'en' ? 'en' : 'zh-Hant-TW';
}

export function ogLocale(lang: Lang): 'zh_TW' | 'en_US' {
  return lang === 'en' ? 'en_US' : 'zh_TW';
}

// 給元件產生連結：英文且有英文版就加 /en，否則回中文路徑
export function localePath(lang: Lang, zhPath: string): string {
  if (lang === 'en') return enPathOf(zhPath) ?? zhPath;
  return zhPath;
}
