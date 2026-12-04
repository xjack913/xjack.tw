import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toolJsonLd, toolText, TOOL_TITLE_MISSING_EN, TOOL_DESCRIPTION_MISSING_EN } from '../src/lib/tools.ts';
import { tools, type Tool } from '../src/data/tools.ts';
import { CJK } from '../src/i18n/cjk.ts';

const SITE = new URL('https://xjack.tw');
// 模擬一個還沒翻英文的工具：整個 en 都沒有
const noEn: Tool = { ...tools[0], slug: 'no-en', en: undefined };

test('toolText：英文缺值時，title、description 用不含中文的代稱（給 <title>、meta 用）', () => {
  const text = toolText(noEn, 'en');
  assert.equal(text.title, TOOL_TITLE_MISSING_EN);
  assert.equal(text.description, TOOL_DESCRIPTION_MISSING_EN);
  assert.ok(!CJK.test(text.title) && !CJK.test(text.description));
});

test('toolText：英文缺值時，畫面上的 name、blurb、features 退回中文並標 fallback（交給 Tx 標示）', () => {
  const text = toolText(noEn, 'en');
  assert.deepEqual(text.name, { value: noEn.name, fallback: true });
  assert.deepEqual(text.blurb, { value: noEn.blurb, fallback: true });
  assert.equal(text.features.length, noEn.features.length);
  assert.ok(text.features.every((f, i) => f.fallback && f.value === noEn.features[i]));
});

test('toolText：英文 features 只有空白也算缺', () => {
  const blank: Tool = { ...tools[0], en: { ...tools[0].en!, features: ['  '] } };
  assert.ok(toolText(blank, 'en').features.every((f) => f.fallback));
});

test('toolText：有英文時用英文；中文頁一律中文、不標 fallback', () => {
  for (const tool of tools) {
    const en = toolText(tool, 'en');
    assert.equal(en.title, tool.en!.title);
    assert.equal(en.description, tool.en!.description);
    assert.deepEqual(en.features.map((f) => f.value), tool.en!.features);
    assert.ok(en.features.every((f) => !f.fallback));
    const zh = toolText(tool, 'zh');
    assert.equal(zh.title, tool.title);
    assert.equal(zh.description, tool.description);
    assert.deepEqual(zh.features, tool.features.map((value) => ({ value, fallback: false })));
  }
});

test('toolJsonLd：英文頁 isPartOf 指 /en/#website，中文頁指 /#website', () => {
  for (const tool of tools) {
    assert.equal(toolJsonLd(tool, SITE, [], 'en')[0].isPartOf['@id'], 'https://xjack.tw/en/#website');
    assert.equal(toolJsonLd(tool, SITE, [], 'zh')[0].isPartOf['@id'], 'https://xjack.tw/#website');
  }
});

test('toolJsonLd：featureList 中文頁照舊；英文缺 features 時整個省略，不放中文', () => {
  for (const tool of tools) {
    assert.deepEqual(toolJsonLd(tool, SITE, [], 'zh')[0].featureList, tool.features);
    assert.deepEqual(toolJsonLd(tool, SITE, [], 'en')[0].featureList, tool.en!.features);
  }
  const app = toolJsonLd(noEn, SITE, [], 'en')[0];
  assert.equal('featureList' in app, false);
  assert.ok(!CJK.test(String(app.alternateName)) && !CJK.test(String(app.description)));
});
