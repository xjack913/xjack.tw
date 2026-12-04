import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { checkPage } from '../scripts/check-i18n.mjs';

// 這些測試預設是一般模式：殘留在 shell 的 I18N_STRICT=1 會讓「一般模式只警告」的測試失敗，所以開頭清掉、結束還原
const savedStrict = process.env.I18N_STRICT;
delete process.env.I18N_STRICT;
after(() => {
  if (savedStrict === undefined) delete process.env.I18N_STRICT;
  else process.env.I18N_STRICT = savedStrict;
});

const ORIGIN = 'https://xjack.tw';
const alts = (zh, en, xd = true) =>
  `<link rel="alternate" hreflang="zh-Hant-TW" href="${ORIGIN}${zh}">` +
  `<link rel="alternate" hreflang="en" href="${ORIGIN}${en}">` +
  (xd ? `<link rel="alternate" hreflang="x-default" href="${ORIGIN}${zh}">` : '');

const enPage = (body, { head, lang = 'en' } = {}) =>
  `<!doctype html><html lang="${lang}"><head><title>About</title>` +
  `<link rel="canonical" href="${ORIGIN}/en/about/"><meta property="og:url" content="${ORIGIN}/en/about/">` +
  `${head ?? alts('/about/', '/en/about/')}</head>` +
  `<body>${body}</body></html>`;

const all = () => true;
const run = (path, html, exists = all) => checkPage({ path, html, exists });

test('合格的英文頁沒有錯誤', () => {
  const r = run('/en/about/', enPage('<p>Hello</p>'));
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.missing, []);
});

test('英文頁缺 x-default 算一個錯誤', () => {
  const r = run('/en/about/', enPage('<p>Hello</p>', { head: alts('/about/', '/en/about/', false) }));
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /x-default/);
});

test('英文頁的 html lang 不是 en 算錯誤', () => {
  const r = run('/en/about/', enPage('<p>Hello</p>', { lang: 'zh-Hant-TW' }));
  assert.ok(r.errors.some((e) => /lang/.test(e)));
});

test('英文頁 canonical 不是自己算錯誤', () => {
  const html = enPage('<p>Hello</p>').replace('/en/about/">', '/about/">');
  const r = run('/en/about/', html);
  assert.ok(r.errors.some((e) => /canonical/.test(e)));
});

test('hreflang 指到不存在的中文頁算錯誤', () => {
  const r = run('/en/about/', enPage('<p>Hello</p>'), (p) => p !== '/about/');
  assert.ok(r.errors.some((e) => /不存在/.test(e)));
});

test('英文頁夾帶中文可見文字算錯誤，訊息帶前 30 字', () => {
  const r = run('/en/about/', enPage('<p>你好</p>'));
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /你好/);
});

test('lang="zh-Hant-TW" 裡的中文不算錯誤（含子孫）', () => {
  const r = run('/en/about/', enPage('<span lang="zh-Hant-TW">冒險日誌<b>內層</b></span>'));
  assert.deepEqual(r.errors, []);
});

test('alt 帶中文算錯誤', () => {
  const r = run('/en/about/', enPage('<img alt="叉傑克" src="/a.png">'));
  assert.equal(r.errors.length, 1);
});

test('aria-label、title、meta content 帶中文算錯誤', () => {
  const r = run('/en/about/', enPage('<button aria-label="選單" title="切換">x</button>',
    { head: alts('/about/', '/en/about/') + '<meta name="description" content="中文描述">' }));
  assert.equal(r.errors.length, 3);
});

test('data-i18n JSON 內的中文算錯誤，ld+json 不檢查', () => {
  const bad = run('/en/about/', enPage('<script type="application/json" data-i18n>{"a":"中文"}</script>'));
  assert.equal(bad.errors.length, 1);
  const ok = run('/en/about/', enPage('<script type="application/ld+json">{"name":"叉傑克"}</script>'));
  assert.deepEqual(ok.errors, []);
});

test('data-missing-en 記一筆 missing，且不算錯誤', () => {
  const r = run('/en/about/', enPage('<span data-missing-en="now[0].text" lang="zh-Hant-TW">…中文…</span>'));
  assert.deepEqual(r.missing, ['now[0].text']);
  assert.deepEqual(r.errors, []);
});

test('不在 EN_PAGES 的中文頁有 hreflang 算錯誤', () => {
  const html = `<html lang="zh-Hant-TW"><head>${alts('/blog/1/', '/en/blog/1/')}</head><body>文章</body></html>`;
  const r = run('/blog/1/', html);
  assert.ok(r.errors.some((e) => /hreflang/.test(e)));
});

test('不在 EN_PAGES 的中文頁沒有 hreflang 沒有錯誤；404 同理', () => {
  const html = '<html lang="zh-Hant-TW"><head></head><body>文章</body></html>';
  assert.deepEqual(run('/blog/1/', html).errors, []);
  assert.deepEqual(run('/404', html).errors, []);
});

test('在 EN_PAGES 的中文頁缺 hreflang 算錯誤', () => {
  const r = run('/about/', '<html lang="zh-Hant-TW"><head></head><body>關於</body></html>');
  assert.ok(r.errors.length >= 1);
});

test('在 EN_PAGES 的中文頁 hreflang 齊全且英文頁存在：沒有錯誤', () => {
  const html = `<html lang="zh-Hant-TW"><head>${alts('/about/', '/en/about/')}</head><body>關於</body></html>`;
  assert.deepEqual(run('/about/', html).errors, []);
});

test('中文頁指到的英文頁不存在：一般模式警告，嚴格模式才是錯誤', () => {
  const html = `<html lang="zh-Hant-TW"><head>${alts('/about/', '/en/about/')}</head><body>關於</body></html>`;
  const noEn = (p) => p !== '/en/about/';
  const lax = run('/about/', html, noEn);
  assert.deepEqual(lax.errors, []);
  assert.equal(lax.warnings.length, 1);
  const prev = process.env.I18N_STRICT;
  process.env.I18N_STRICT = '1';
  try {
    const strict = run('/about/', html, noEn);
    assert.equal(strict.errors.length, 1);
  } finally {
    if (prev === undefined) delete process.env.I18N_STRICT;
    else process.env.I18N_STRICT = prev;
  }
});

test('lang 範圍結束後的中文算錯誤', () => {
  assert.equal(run('/en/about/', enPage('<span lang="zh-Hant-TW">中</span><p>你好</p>')).errors.length, 1);
});

test('中文範圍內有 void 標籤不會提早離開範圍', () => {
  assert.deepEqual(run('/en/about/', enPage('<span lang="zh-Hant-TW"><br>中文</span>')).errors, []);
});

test('巢狀同名標籤：內層結束仍在中文範圍，外層結束後離開', () => {
  const r = run('/en/about/', enPage('<div lang="zh-Hant-TW"><div>x</div>中文</div><p>中</p>'));
  assert.equal(r.errors.length, 1);
});

test('沒有 data-i18n 的 script 內容忽略，字串裡的結尾標籤不影響', () => {
  const r = run('/en/about/', enPage('<script>var s="</span>中";</script><p>ok</p>'));
  assert.deepEqual(r.errors, []);
});

test('自閉合 img 的 alt 帶中文算錯誤', () => {
  assert.equal(run('/en/about/', enPage('<img src="a.png" alt="中" />')).errors.length, 1);
});

test('中文頁的 html lang 不是 zh-Hant-TW 算錯誤', () => {
  const r = run('/blog/1/', '<html lang="en"><head></head><body>文章</body></html>');
  assert.ok(r.errors.some((e) => /lang/.test(e)));
});

test('同一語言的 hreflang 重複算錯誤', () => {
  const dup = '<link rel="alternate" hreflang="en" href="https://xjack.tw/en/about/">';
  const r = run('/en/about/', enPage('<p>Hello</p>', { head: alts('/about/', '/en/about/') + dup }));
  assert.ok(r.errors.some((e) => /重複/.test(e)));
});

// ---- 第二期：冒險日誌／桐爸日記 ----
const enContentPage = (path, body, { canonical, head = '' } = {}) =>
  `<!doctype html><html lang="en"><head><title>中文標題 | XJack</title>` +
  `<meta name="description" content="中文摘要"><meta property="og:title" content="中文標題">` +
  `<link rel="canonical" href="${ORIGIN}${canonical ?? path}"><meta property="og:url" content="${ORIGIN}${canonical ?? path}">` +
  `${head}</head><body>${body}</body></html>`;

test('英文單篇頁：canonical 指中文頁、無 hreflang，title 與 meta 的中文放寬，沒有錯誤', () => {
  const r = run('/en/blog/1310/', enContentPage('/en/blog/1310/', '<p>Hi</p>', { canonical: '/blog/1310/' }));
  assert.deepEqual(r.errors, []);
});

test('英文單篇頁：canonical 指到自己算錯誤', () => {
  const r = run('/en/tongdad/261026/', enContentPage('/en/tongdad/261026/', '<p>Hi</p>'));
  assert.ok(r.errors.some((e) => /canonical/.test(e)));
});

test('英文單篇頁：有 hreflang 算錯誤', () => {
  const r = run('/en/blog/1310/', enContentPage('/en/blog/1310/', '<p>Hi</p>', {
    canonical: '/blog/1310/', head: alts('/blog/1310/', '/en/blog/1310/'),
  }));
  assert.ok(r.errors.some((e) => /hreflang/.test(e)));
});

test('英文單篇頁：可見文字夾帶沒包 lang 的中文仍算錯誤，alt 也是', () => {
  const r = run('/en/blog/1310/', enContentPage('/en/blog/1310/', '<p>你好</p><img alt="圖">', { canonical: '/blog/1310/' }));
  assert.equal(r.errors.length, 2);
});

test('英文列表頁：canonical 指自己、hreflang 成對、title 的中文不放寬', () => {
  const html = `<!doctype html><html lang="en"><head><title>中文</title>` +
    `<link rel="canonical" href="${ORIGIN}/en/blog/"><meta property="og:url" content="${ORIGIN}/en/blog/">` +
    `${alts('/blog/', '/en/blog/')}</head><body><p>Hi</p></body></html>`;
  const r = run('/en/blog/', html);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /夾帶中文/);
});

test('中文列表頁（/blog/、/tongdad/read/）要有 hreflang；缺了算錯誤', () => {
  const ok = `<html lang="zh-Hant-TW"><head>${alts('/blog/', '/en/blog/')}</head><body>日誌</body></html>`;
  assert.deepEqual(run('/blog/', ok).errors, []);
  assert.ok(run('/tongdad/read/', '<html lang="zh-Hant-TW"><head></head><body>讀</body></html>').errors.length >= 1);
});

test('中文單篇頁不得有 hreflang', () => {
  const html = `<html lang="zh-Hant-TW"><head>${alts('/tongdad/261026/', '/en/tongdad/261026/')}</head><body>漫畫</body></html>`;
  assert.ok(run('/tongdad/261026/', html).errors.some((e) => /hreflang/.test(e)));
});

test('網址含中文的主題頁：hreflang 用百分比編碼也能比對', () => {
  const enc = (p) => encodeURI(p);
  const html = `<html lang="zh-Hant-TW"><head>${alts(enc('/blog/tag/跑步/'), enc('/en/blog/tag/跑步/'))}</head><body>主題</body></html>`;
  assert.deepEqual(run('/blog/tag/跑步/', html).errors, []);
});

// ---- 2026-12-04 最終審查 M2、M3、M5 ----
test('英文單篇頁：head 的中文 <title> 放行，body 裡 SVG 的中文 <title> 仍算錯誤', () => {
  const ok = run('/en/blog/1310/', enContentPage('/en/blog/1310/', '<p>Hi</p>', { canonical: '/blog/1310/' }));
  assert.deepEqual(ok.errors, []);
  const bad = run('/en/blog/1310/', enContentPage('/en/blog/1310/', '<svg><title>中文</title></svg>', { canonical: '/blog/1310/' }));
  assert.equal(bad.errors.length, 1);
  assert.match(bad.errors[0], /夾帶中文/);
});

test('og:url 跟 canonical 不一致算錯誤（中英文頁都檢查）', () => {
  const en = enPage('<p>Hello</p>').replace(`content="${ORIGIN}/en/about/"`, `content="${ORIGIN}/en/"`);
  assert.ok(run('/en/about/', en).errors.some((e) => /og:url/.test(e)));
  const zh = `<html lang="zh-Hant-TW"><head><link rel="canonical" href="${ORIGIN}/blog/1/">` +
    `<meta property="og:url" content="${ORIGIN}/blog/2/"></head><body>文章</body></html>`;
  assert.ok(run('/blog/1/', zh).errors.some((e) => /og:url/.test(e)));
});

test('英文單篇頁對應的中文頁不存在算錯誤', () => {
  const html = enContentPage('/en/blog/1310/', '<p>Hi</p>', { canonical: '/blog/1310/' });
  const r = run('/en/blog/1310/', html, (p) => p !== '/blog/1310/');
  assert.ok(r.errors.some((e) => /對應的中文頁不存在/.test(e)));
});

test('中文單篇頁的英文版不存在算錯誤（語言切換鈕會 404）', () => {
  const html = '<html lang="zh-Hant-TW"><head></head><body>文章</body></html>';
  const r = run('/blog/1310/', html, (p) => p !== '/en/blog/1310/');
  assert.ok(r.errors.some((e) => /英文版不存在/.test(e)));
});

test('英文頁的站內連結連到有英文版的中文頁算錯誤', () => {
  const html = enContentPage('/en/blog/1310/', '<a href="/blog/1310/">x</a>', { canonical: '/blog/1310/' });
  const r = run('/en/blog/1310/', html);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /連回中文介面/);
});

test('語言切換鈕（指向本頁中文版、帶 hreflang）與 .xml 連結不算錯誤；沒有英文版的頁面也不算', () => {
  const body = '<a href="/blog/1310/" hreflang="zh-Hant-TW" lang="zh-Hant-TW">中文</a>' +
    '<a href="/rss.xml">RSS</a><a href="/w/abc/">old</a><a href="https://xjack.tw/blog/1/">ext</a>';
  const r = run('/en/blog/1310/', enContentPage('/en/blog/1310/', body, { canonical: '/blog/1310/' }));
  assert.deepEqual(r.errors, []);
  // 帶 hreflang 但不是本頁的中文版：仍算錯誤
  const other = '<a href="/blog/999/" hreflang="zh-Hant-TW">x</a>';
  assert.equal(run('/en/blog/1310/', enContentPage('/en/blog/1310/', other, { canonical: '/blog/1310/' })).errors.length, 1);
});

// ---- 2026-12-04 code review 第 5 項：英文頁的 /en/… 連結目標要存在 ----
test('英文頁的 /en/… 站內連結指到不存在的頁面算錯誤；存在就沒事', () => {
  const body = '<a href="/en/tongdad/260508/">x</a><a href="/en/blog/#top">y</a><a href="/en">z</a>';
  const html = enContentPage('/en/blog/1310/', body, { canonical: '/blog/1310/' });
  const missing = (p) => p !== '/en/tongdad/260508/';
  const r = run('/en/blog/1310/', html, missing);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /不存在的英文頁.*260508/);
  assert.deepEqual(run('/en/blog/1310/', html).errors, []);
});

test('英文頁的 /en/… 連結：網址含中文（百分比編碼）也比得到', () => {
  const href = encodeURI('/en/blog/tag/跑步/');
  const html = enContentPage('/en/blog/1310/', `<a href="${href}">Running</a>`, { canonical: '/blog/1310/' });
  assert.deepEqual(run('/en/blog/1310/', html, (p) => p === '/en/blog/tag/跑步/' || p === '/blog/1310/').errors, []);
  assert.equal(run('/en/blog/1310/', html, (p) => p === '/blog/1310/').errors.length, 1);
});
