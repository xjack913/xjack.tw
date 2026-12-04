import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  langFromPath, zhPathOf, enPathOf, alternates, switchTarget, localePath, htmlLang, ogLocale,
  isContentPage, isEnContentPath, canonicalPath, EN_SECTIONS,
} from '../src/i18n/lang.ts';

test('langFromPath', () => {
  assert.equal(langFromPath('/en'), 'en');
  assert.equal(langFromPath('/en/about'), 'en');
  assert.equal(langFromPath('/blog/1310/'), 'zh');
  assert.equal(langFromPath('/enroll/'), 'zh'); // 不是 /en/ 前綴
});

test('zhPathOf', () => {
  assert.equal(zhPathOf('/en/about'), '/about/');
  assert.equal(zhPathOf('/en/'), '/');
  assert.equal(zhPathOf('/en'), '/');
  assert.equal(zhPathOf('/about'), '/about/');
});

test('enPathOf', () => {
  assert.equal(enPathOf('/tools/clock/'), '/en/tools/clock/');
  assert.equal(enPathOf('/'), '/en/');
  assert.equal(enPathOf('/blog/1310/'), '/en/blog/1310/');
  assert.equal(enPathOf('/blog/'), '/en/blog/');
  assert.equal(enPathOf('/tongdad/read/'), '/en/tongdad/read/');
  assert.equal(enPathOf('/tongdad/rss.xml'), null);
  assert.equal(enPathOf('/rss.xml'), null);
  assert.equal(enPathOf('/w/bd/1/'), null);
  // slug 帶點的文章照樣有英文版；轉址頁（astro.config.mjs 的 redirects）沒有（2026-12-04 code review 第 3、5 項）
  assert.equal(enPathOf('/blog/v2.0-release/'), '/en/blog/v2.0-release/');
  assert.equal(enPathOf('/tongdad/rss.xml/'), null);
  assert.equal(enPathOf('/tongdad/260508'), null);
  assert.equal(enPathOf('/tongdad/260508/'), null);
  assert.equal(enPathOf('/tongdad/260507/'), '/en/tongdad/260507/');
});

test('alternates', () => {
  assert.deepEqual(alternates('/en/timeline/'), { zh: '/timeline/', en: '/en/timeline/' });
  assert.deepEqual(alternates('/tongdad/read/'), { zh: '/tongdad/read/', en: '/en/tongdad/read/' });
  assert.deepEqual(alternates('/blog/'), { zh: '/blog/', en: '/en/blog/' });
  assert.deepEqual(alternates('/en/blog/tag/跑步/'), { zh: '/blog/tag/跑步/', en: '/en/blog/tag/跑步/' });
  assert.equal(alternates('/en/blog/1310/'), null);
  assert.equal(alternates('/blog/1310/'), null);
  assert.equal(alternates('/tongdad/261026/'), null);
  assert.equal(alternates('/404'), null);
});

test('switchTarget', () => {
  assert.equal(switchTarget('/about/'), '/en/about/');
  assert.equal(switchTarget('/en/about'), '/about/');
  assert.equal(switchTarget('/blog/1310/'), '/en/blog/1310/');
  assert.equal(switchTarget('/en/tongdad/261026/'), '/tongdad/261026/');
  assert.equal(switchTarget('/blog/'), '/en/blog/');
  assert.equal(switchTarget('/tongdad/rss.xml'), '/en/');
  assert.equal(switchTarget('/404'), '/en/');
  assert.equal(switchTarget('/tongdad/260508/'), '/en/');
});

test('localePath', () => {
  assert.equal(localePath('en', '/blog/'), '/en/blog/');
  assert.equal(localePath('en', '/tongdad/261026/'), '/en/tongdad/261026/');
  assert.equal(localePath('en', '/tongdad/rss.xml'), '/tongdad/rss.xml');
  assert.equal(localePath('en', '/projects/'), '/en/projects/');
  assert.equal(localePath('zh', '/projects/'), '/projects/');
});

test('htmlLang / ogLocale', () => {
  assert.equal(htmlLang('zh'), 'zh-Hant-TW');
  assert.equal(htmlLang('en'), 'en');
  assert.equal(ogLocale('zh'), 'zh_TW');
  assert.equal(ogLocale('en'), 'en_US');
});

test('EN_SECTIONS', () => {
  assert.deepEqual([...EN_SECTIONS], ['/blog/', '/tongdad/']);
});

test('isContentPage', () => {
  assert.equal(isContentPage('/blog/1310/'), true);
  assert.equal(isContentPage('/blog/1310'), true);
  assert.equal(isContentPage('/en/blog/1310/'), true);
  assert.equal(isContentPage('/tongdad/261026/'), true);
  assert.equal(isContentPage('/blog/'), false);
  assert.equal(isContentPage('/blog/tag/跑步/'), false);
  assert.equal(isContentPage('/tongdad/'), false);
  assert.equal(isContentPage('/tongdad/read/'), false);
  assert.equal(isContentPage('/tongdad/rss.xml'), false);
  assert.equal(isContentPage('/about/'), false);
  // 2026-12-04 code review 第 3 項：只排除 /tongdad/rss.xml，slug 帶點的文章、漫畫仍是內容頁
  assert.equal(isContentPage('/blog/v2.0-release/'), true);
  assert.equal(isContentPage('/en/blog/v2.0-release/'), true);
  assert.equal(isContentPage('/tongdad/ep.1/'), true);
  assert.equal(isContentPage('/tongdad/rss.xml/'), false);
  assert.equal(isContentPage('/tongdad/260508/'), false);
});

test('canonicalPath', () => {
  assert.equal(canonicalPath('/en/blog/1310/'), '/blog/1310/');
  assert.equal(canonicalPath('/en/tongdad/261026'), '/tongdad/261026/');
  assert.equal(canonicalPath('/en/blog/'), '/en/blog/');
  assert.equal(canonicalPath('/en/about/'), '/en/about/');
  assert.equal(canonicalPath('/blog/1310/'), '/blog/1310/');
});

test('isEnContentPath：只有英文單篇內容頁是 true（sitemap、canonical、check-i18n 共用）', () => {
  for (const p of ['/en/blog/1310/', '/en/tongdad/261126/', '/en/blog/1310']) assert.equal(isEnContentPath(p), true, p);
  for (const p of ['/en/blog/', '/en/blog/tag/跑步/', '/en/tongdad/', '/en/tongdad/read/', '/blog/1310/', '/en/about/']) {
    assert.equal(isEnContentPath(p), false, p);
  }
});
