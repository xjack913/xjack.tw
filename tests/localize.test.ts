import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isZhTarget, pick, ZH_SUFFIX } from '../src/i18n/localize.ts';
import { CJK, hasCjk } from '../src/i18n/cjk.ts';

test('pick 英文有值', () => {
  assert.deepEqual(pick({ title: '中', en: { title: 'EN' } }, 'title', 'en'), { value: 'EN', fallback: false });
});

test('pick 英文缺值或空字串回中文並標 fallback', () => {
  assert.deepEqual(pick({ title: '中' } as { title: string; en?: { title?: string } }, 'title', 'en'), { value: '中', fallback: true });
  assert.deepEqual(pick({ title: '中', en: { title: '' } }, 'title', 'en'), { value: '中', fallback: true });
});

test('pick 英文只有空白也算缺（2026-12-04 code review 第 6 項）', () => {
  assert.deepEqual(pick({ title: '中', en: { title: '   ' } }, 'title', 'en'), { value: '中', fallback: true });
  assert.deepEqual(pick({ title: '中', en: { title: '\n\t' } }, 'title', 'en'), { value: '中', fallback: true });
  // 前後有空白但有內容：照原樣回英文
  assert.deepEqual(pick({ title: '中', en: { title: ' EN ' } }, 'title', 'en'), { value: ' EN ', fallback: false });
});

test('pick 中文值是 undefined／null 時回空字串，不是 "undefined"', () => {
  type Item = { title?: string | null; en?: { title?: string } };
  assert.deepEqual(pick({} as Item, 'title', 'zh'), { value: '', fallback: false });
  assert.deepEqual(pick({ title: null } as Item, 'title', 'zh'), { value: '', fallback: false });
  assert.deepEqual(pick({} as Item, 'title', 'en'), { value: '', fallback: true });
  assert.deepEqual(pick({ en: { title: 'EN' } } as Item, 'title', 'en'), { value: 'EN', fallback: false });
});

test('pick 中文永遠回中文', () => {
  assert.deepEqual(pick({ title: '中', en: { title: 'EN' } }, 'title', 'zh'), { value: '中', fallback: false });
});

test('isZhTarget：英文連結文字以 (in Chinese) 結尾或缺英文才算連到中文；中文頁一律不算', () => {
  assert.equal(isZhTarget('en', { value: `Post ${ZH_SUFFIX}`, fallback: false }), true);
  assert.equal(isZhTarget('en', { value: '看貼文', fallback: true }), true);
  assert.equal(isZhTarget('en', { value: 'Visit the site', fallback: false }), false);
  assert.equal(isZhTarget('zh', { value: `看貼文 ${ZH_SUFFIX}`, fallback: false }), false);
});

test('isZhTarget：連到英文介面（/en/…）的中文文章，文字仍標 (in Chinese)，但不算連到中文頁', () => {
  const label = { value: `Read the post ${ZH_SUFFIX}`, fallback: false };
  assert.equal(isZhTarget('en', label, '/en/blog/1310/'), false);
  assert.equal(isZhTarget('en', label, '/blog/1310/'), true);
  assert.equal(isZhTarget('en', label, 'https://medium.com/@xjack'), true);
  assert.equal(isZhTarget('en', { value: '看貼文', fallback: true }, '/en/blog/'), false);
});

test('CJK：抓得到漢字、全形標點、假名、注音、韓文，英文與半形符號不算', () => {
  for (const s of ['中', '，', '「', 'ア', 'ㄅ', '한']) assert.equal(hasCjk(s), true, s);
  for (const s of ['Tong Dad', '1:53:08 → PB', 'café ±0.1 s', '—']) assert.equal(hasCjk(s), false, s);
  assert.equal(CJK.test('中'), true);
});

test('CJK：相容漢字算、emoji 與彝文不算（範圍用跳脫序列，不會被正規化成 8C48 起跳）', () => {
  assert.equal(hasCjk('\uF900'), true, 'U+F900 相容漢字');
  assert.equal(hasCjk('\uFAFF'), true, 'U+FAFF');
  assert.equal(hasCjk('Run \u{1F3C3}'), false, 'Run + 跑步 emoji');
  assert.equal(hasCjk('\u{1F972}'), false, '含淚微笑 emoji');
  assert.equal(hasCjk('\uA000'), false, 'U+A000 彝文');
  assert.equal(hasCjk('\uD83C'), false, '單獨的高代理');
});

test('CJK 的原始碼只有跳脫序列，沒有中日韓字面值', () => {
  assert.match(CJK.source, /^\[(\\u[0-9a-f]{4}-\\u[0-9a-f]{4})+\]$/);
});
