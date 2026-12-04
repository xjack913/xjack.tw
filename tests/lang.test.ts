import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  langFromPath, zhPathOf, enPathOf, alternates, switchTarget, localePath, htmlLang, ogLocale,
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
  assert.equal(enPathOf('/blog/1310/'), null);
});

test('alternates', () => {
  assert.deepEqual(alternates('/en/timeline/'), { zh: '/timeline/', en: '/en/timeline/' });
  assert.equal(alternates('/tongdad/read/'), null);
});

test('switchTarget', () => {
  assert.equal(switchTarget('/about/'), '/en/about/');
  assert.equal(switchTarget('/en/about'), '/about/');
  assert.equal(switchTarget('/blog/fb-1/'), '/en/');
  assert.equal(switchTarget('/404'), '/en/');
});

test('localePath', () => {
  assert.equal(localePath('en', '/blog/'), '/blog/');
  assert.equal(localePath('en', '/projects/'), '/en/projects/');
  assert.equal(localePath('zh', '/projects/'), '/projects/');
});

test('htmlLang / ogLocale', () => {
  assert.equal(htmlLang('zh'), 'zh-Hant-TW');
  assert.equal(htmlLang('en'), 'en');
  assert.equal(ogLocale('zh'), 'zh_TW');
  assert.equal(ogLocale('en'), 'en_US');
});
