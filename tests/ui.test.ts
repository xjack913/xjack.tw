import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ui, t } from '../src/i18n/ui.ts';

const CJK = /[㐀-鿿豈-﫿　-〿＀-￯]/;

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
