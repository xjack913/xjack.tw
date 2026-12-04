// 建置後檢查（雙語）：hreflang 成對、英文頁不夾帶中文、列出還缺英文的資料。
// 有兩種語言的中文頁（EN_PAGES、區段列表頁）要有三個 hreflang，其他（含單篇內容頁）不能有；英文單篇內容頁 canonical 指中文頁且不放 hreflang；英文頁的可見文字不得有中日韓字，
// 除非包在 lang="zh-Hant-TW" 的元素裡（例如「in Chinese」標示的中文連結）。
// 英文頁是逐頁加的，所以中文頁指到的英文頁還不存在時預設只警告，I18N_STRICT=1 才算錯誤。
// 另外檢查：og:url 跟 canonical 一致；單篇內容頁的另一種語言版本存在（canonical 與語言切換鈕不會指到 404）；
// 英文頁的站內連結不得連回有英文版的中文頁（語言切換鈕與 .xml 除外），連到的 /en/… 頁面要存在。
// 不加新套件：站上 HTML 是自己產的、結構固定，用正規表示式拆標籤即可。

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  langFromPath, zhPathOf, enPathOf, alternates, isContentPage, isEnContentPath, localePath, switchTarget,
} from '../src/i18n/lang.ts';
import { CJK } from '../src/i18n/cjk.ts';

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const TOKEN = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|[^<]+|</g;
const ATTR = /([^\s=\/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

function parseAttrs(src) {
  const attrs = {};
  for (const m of src.matchAll(ATTR)) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return attrs;
}

const pathOfUrl = (href) => {
  // 解碼百分比編碼：主題頁網址含中文（/blog/tag/跑步/），dist 目錄名是原字、hreflang／canonical 是編碼過的
  try { return decodeURI(new URL(href, 'https://xjack.tw').pathname); } catch { return href; }
};
const withSlash = (p) => (p === '/404' || p.endsWith('/') ? p : p + '/');

// 走訪標籤，回傳 html lang、alternate／canonical 連結、非中文範圍內的中日韓字串、data-missing-en 清單。
// relaxMeta：英文單篇內容頁的 <title> 與 meta content 用中文原文標題、摘要（canonical 指中文頁），這兩處不檢查中文。
// 只放寬 <head> 裡的 <title>；body 裡 SVG 的 <title> 照樣檢查（2026-12-04 最終審查 M2）。
function scan(html, relaxMeta = false) {
  const lower = html.toLowerCase();
  const out = { htmlLang: null, links: [], canonical: undefined, ogUrl: undefined, anchors: [], cjkHits: [], missing: [] };
  const stack = []; // { tag, zh }
  let inHead = false;
  const inZh = () => stack.length > 0 && stack[stack.length - 1].zh;
  const hit = (where, text, zh) => {
    if (CJK.test(text) && !zh) out.cjkHits.push({ where, text: text.trim().slice(0, 30) });
  };

  let m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(html))) {
    const [raw, closing, tagRaw, attrSrc] = m;
    if (!tagRaw) {
      if (raw.startsWith('<!--') || raw === '<') continue;
      hit('文字', raw.replace(/&[#\w]+;/g, ' '), inZh());
      continue;
    }
    const tag = tagRaw.toLowerCase();
    if (tag === 'head') inHead = !closing;
    if (closing) {
      // 往回找對應的開標籤，容忍沒闔上的標籤
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) { stack.length = i; break; }
      }
      continue;
    }
    const attrs = parseAttrs(attrSrc);
    const zh = inZh() || (attrs.lang ?? '').toLowerCase() === 'zh-hant-tw';
    const rel = (attrs.rel ?? '').toLowerCase();
    if (tag === 'html') out.htmlLang = attrs.lang ?? null;
    if ('data-missing-en' in attrs) out.missing.push(attrs['data-missing-en']);
    if (tag === 'link' && rel === 'alternate' && attrs.hreflang) {
      out.links.push({ hreflang: attrs.hreflang, href: attrs.href ?? '' });
    }
    if (tag === 'link' && rel === 'canonical') out.canonical = attrs.href ?? '';
    if (tag === 'meta' && (attrs.property ?? '').toLowerCase() === 'og:url') out.ogUrl = attrs.content ?? '';
    if (tag === 'a' && attrs.href !== undefined) out.anchors.push({ href: attrs.href, hreflang: attrs.hreflang ?? '' });

    // 屬性：alt、aria-label、title、meta content（元素自己帶 lang="zh-Hant-TW" 也算在中文範圍內）
    for (const name of ['alt', 'aria-label', 'title']) if (attrs[name]) hit(`${name} 屬性`, attrs[name], zh);
    if (tag === 'meta' && attrs.content) hit('meta content', attrs.content, zh || relaxMeta);

    if (tag === 'script' || tag === 'style') {
      // 取到對應的結尾標籤為止，內容不當一般文字；只檢查 data-i18n 的 JSON
      const end = lower.indexOf(`</${tag}`, TOKEN.lastIndex);
      const body = end === -1 ? html.slice(TOKEN.lastIndex) : html.slice(TOKEN.lastIndex, end);
      TOKEN.lastIndex = end === -1 ? html.length : end;
      if (tag === 'script' && 'data-i18n' in attrs) hit('data-i18n JSON', body, zh);
      continue;
    }
    if (!VOID.has(tag) && !attrSrc.trimEnd().endsWith('/')) stack.push({ tag, zh: zh || (relaxMeta && tag === 'title' && inHead) });
  }
  return out;
}

export function checkPage({ path: pagePath, html, exists }) {
  const errors = [];
  const warnings = [];
  const strict = process.env.I18N_STRICT === '1';
  const isEn = langFromPath(pagePath) === 'en';
  const zhSelf = zhPathOf(pagePath);
  // 英文單篇內容頁（文章、單話漫畫）：canonical 指回中文頁、不放 hreflang
  const enContent = isEnContentPath(pagePath);
  const info = scan(html, enContent);
  const enSelf = enPathOf(zhSelf);
  const byLang = new Map(info.links.map((l) => [l.hreflang, pathOfUrl(l.href)]));
  const seen = new Set();
  for (const l of info.links) {
    if (seen.has(l.hreflang)) errors.push(`hreflang="${l.hreflang}" 重複出現`);
    seen.add(l.hreflang);
  }
  // 分享預覽（og:url）跟 canonical 要指同一頁
  if (info.canonical !== undefined && info.ogUrl !== info.canonical) {
    errors.push(`og:url（${info.ogUrl ?? '沒有'}）跟 canonical（${info.canonical}）不一致`);
  }

  if (isEn) {
    if (info.htmlLang !== 'en') errors.push(`英文頁的 <html lang> 應為 "en"，實際是 ${JSON.stringify(info.htmlLang)}`);
    if (info.canonical === undefined) errors.push('英文頁缺 canonical');
    else if (enContent) {
      if (withSlash(pathOfUrl(info.canonical)) !== zhSelf) {
        errors.push(`英文單篇頁的 canonical 應指向對應中文頁（${zhSelf}），實際是 ${info.canonical}`);
      }
    } else if (withSlash(pathOfUrl(info.canonical)) !== withSlash(pagePath)) {
      errors.push(`英文頁的 canonical 應指向自己（${pagePath}），實際是 ${info.canonical}`);
    }
    if (enContent) {
      if (info.links.length) errors.push(`英文單篇頁不該有 hreflang（找到 ${info.links.map((l) => l.hreflang).join('、')}）`);
      if (!exists(zhSelf)) errors.push(`英文單篇頁對應的中文頁不存在：${zhSelf}`);
    } else for (const key of ['zh-Hant-TW', 'en', 'x-default']) {
      const target = byLang.get(key);
      if (target === undefined) { errors.push(`英文頁缺 hreflang="${key}"`); continue; }
      const want = key === 'en' ? pagePath : zhSelf;
      if (withSlash(target) !== withSlash(want)) errors.push(`hreflang="${key}" 應指向 ${want}，實際是 ${target}`);
      if (!exists(target)) errors.push(`hreflang="${key}" 指到的頁面不存在：${target}`);
    }
    for (const { where, text } of info.cjkHits) errors.push(`英文頁夾帶中文（${where}）：「${text}」`);
    // 站內連結：這頁有英文版卻連到中文版，就是把讀者帶回中文介面。
    // 例外：語言切換鈕（指向本頁的中文版、帶 hreflang="zh-Hant-TW"）與 RSS 之類的 .xml
    const switchTo = switchTarget(pagePath);
    for (const { href, hreflang } of info.anchors) {
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      const raw = pathOfUrl(href);
      if (raw.endsWith('.xml')) continue;
      const p = withSlash(raw);
      if (localePath('en', p) === p) continue;
      if (p === switchTo && hreflang.toLowerCase() === 'zh-hant-tw') continue;
      errors.push(`英文頁連回中文介面：${href}`);
    }
    // 站內 /en/… 連結的目標頁要真的存在：enPathOf 只看區段規則，區段底下沒產生的頁面（例如轉址頁）也會算出英文網址，
    // 連過去就是 404（2026-12-04 code review 第 5 項）
    for (const { href } of info.anchors) {
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      const raw = pathOfUrl(href);
      if (langFromPath(raw) !== 'en' || raw.endsWith('.xml')) continue;
      if (!exists(withSlash(raw))) errors.push(`英文頁的站內連結指到不存在的英文頁：${href}`);
    }
  } else {
    if (info.htmlLang !== 'zh-Hant-TW') errors.push(`中文頁的 <html lang> 應為 "zh-Hant-TW"，實際是 ${JSON.stringify(info.htmlLang)}`);
    // 中文單篇頁沒有 hreflang，但語言切換鈕仍連到英文版，所以英文版一定要存在
    if (isContentPage(zhSelf)) {
      const enTwin = enPathOf(zhSelf);
      if (enTwin && !exists(enTwin)) errors.push(`中文單篇頁的英文版不存在（語言切換鈕會 404）：${enTwin}`);
    }
    const shouldHave = alternates(zhSelf) !== null && pagePath !== '/404';
    if (!shouldHave) {
      if (info.links.length) errors.push(`中文單篇頁與沒有英文版的頁面不該有 hreflang（找到 ${info.links.map((l) => l.hreflang).join('、')}）`);
    } else {
      for (const key of ['zh-Hant-TW', 'en', 'x-default']) {
        const target = byLang.get(key);
        if (target === undefined) { errors.push(`中文頁缺 hreflang="${key}"`); continue; }
        const want = key === 'en' ? enSelf : zhSelf;
        if (withSlash(target) !== withSlash(want)) errors.push(`hreflang="${key}" 應指向 ${want}，實際是 ${target}`);
        if (!exists(target)) {
          const msg = `hreflang="${key}" 指到的頁面還不存在：${target}`;
          (strict ? errors : warnings).push(msg);
        }
      }
    }
  }
  return { errors, missing: info.missing, warnings };
}

// 以下是直接執行時的入口
async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(full);
    else if (entry.name.endsWith('.html')) yield full;
  }
}

async function main() {
  const dist = path.resolve(import.meta.dirname, '..', 'dist');
  const pageOf = (file) => {
    const rel = path.relative(dist, file).split(path.sep).join('/');
    if (rel === '404.html') return '/404';
    if (rel === 'index.html') return '/';
    if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
    return null; // 其他散落的 html 不檢查
  };

  const pages = new Map(); // 路徑 → html
  for await (const file of htmlFiles(dist)) {
    const p = pageOf(file);
    if (!p || p.startsWith('/w/') || p.startsWith('/web/')) continue;
    const html = await readFile(file, 'utf8');
    if (/<meta[^>]+http-equiv=["']refresh["']/i.test(html)) continue; // Astro 轉址頁
    pages.set(p, html);
  }
  const exists = (p) => pages.has(p) || pages.has(withSlash(p));

  const errors = [];
  const warnings = [];
  const missingByPage = new Map();
  for (const [p, html] of pages) {
    const r = checkPage({ path: p, html, exists });
    for (const e of r.errors) errors.push(`${p}  ${e}`);
    for (const w of r.warnings) warnings.push(`${p}  ${w}`);
    if (r.missing.length) missingByPage.set(p, r.missing);
  }

  const strict = process.env.I18N_STRICT === '1';
  const missingTotal = [...missingByPage.values()].reduce((n, a) => n + a.length, 0);
  if (missingTotal) {
    const lines = [...missingByPage].map(([p, keys]) => `  ${p}：${keys.join('、')}`);
    const msg = `[check-i18n] 還缺英文的資料 ${missingTotal} 筆：\n${lines.join('\n')}`;
    if (strict) errors.push(msg); else console.log(msg);
  }
  if (warnings.length) console.warn(`[check-i18n] ${warnings.length} 項警告：\n${warnings.join('\n')}`);
  if (errors.length) {
    console.error(`[check-i18n] ${errors.length} 項錯誤：\n${errors.join('\n')}`);
    process.exit(1);
  }
  console.log(`[check-i18n] ${pages.size} 頁通過`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
