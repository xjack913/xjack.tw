// 語言路徑工具：中文在根路徑，英文在 /en 前綴。
// 注意：本檔不得有無副檔名的 import，讓 Node 測試能直接執行。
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
];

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

export function enPathOf(zhPath: string): string | null {
  const zh = zhPathOf(zhPath);
  if (!EN_PAGES.includes(zh)) return null;
  return zh === '/' ? '/en/' : '/en' + zh;
}

export function alternates(pathname: string): { zh: string; en: string } | null {
  const zh = zhPathOf(pathname);
  const en = enPathOf(zh);
  return en ? { zh, en } : null;
}

// 語言切換按鈕的目標：有對應頁就去對應頁，沒有就回英文首頁
export function switchTarget(pathname: string): string {
  const alt = alternates(pathname);
  if (langFromPath(pathname) === 'en') return alt ? alt.zh : zhPathOf(pathname);
  return alt ? alt.en : '/en/';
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
