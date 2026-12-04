import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ui, t, tParts } from '../src/i18n/ui.ts';
import { CJK } from '../src/i18n/cjk.ts';

test('ui.en 與 ui.zh 的 key 完全相同', () => {
  assert.deepEqual(Object.keys(ui.en).sort(), Object.keys(ui.zh).sort());
});

test('ui.en 的值不含中日韓文字，且不是空字串', () => {
  for (const [k, v] of Object.entries(ui.en)) {
    assert.ok(v !== '', `ui.en.${k} 是空字串`);
    assert.ok(!CJK.test(v), `ui.en.${k} 含中日韓文字：${v}`);
  }
});

test('t() 依語言取值', () => {
  assert.equal(t('zh', 'navTools'), ui.zh.navTools);
  assert.equal(t('en', 'navTools'), ui.en.navTools);
});

test('有數字位置的句子，中英文的 {0}、{1} 一樣多（tParts 切出來的段數相同）', () => {
  for (const k of Object.keys(ui.zh) as (keyof typeof ui.zh)[]) {
    const holes = (s: string) => (s.match(/\{\d\}/g) ?? []).sort().join(',');
    assert.equal(holes(ui.en[k]), holes(ui.zh[k]), `ui.*.${k} 的數字位置不一致`);
  }
});

test('tParts 依 {0} 切段', () => {
  assert.deepEqual(tParts('zh', 'homeUpdated'), ['更新於 ', '']);
  assert.deepEqual(tParts('en', 'homeAchCount').length, 3);
});
