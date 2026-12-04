// 成就英文版：每一筆都要有英文標題；中文有 text／short／linkLabel 的，英文也要有；英文不得夾中日韓字。
// 新增只有中文的成就時這個測試會失敗，是刻意提醒補英文；建置不受影響（英文頁缺英文時會退回中文並標示）。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { milestones } from '../src/data/milestones.ts';
import { CJK } from '../src/i18n/cjk.ts';

const scope = milestones;

test('成就資料不是空的', () => {
  assert.ok(scope.length > 0);
});

test('每一筆都有 en.title', () => {
  for (const m of scope) assert.ok(m.en?.title, `${m.date}「${m.title}」缺 en.title`);
});

test('有 text 的都有 en.text', () => {
  for (const m of scope) if (m.text) assert.ok(m.en?.text, `${m.date}「${m.title}」缺 en.text`);
});

test('有 short 的都有 en.short', () => {
  for (const m of scope) if (m.short) assert.ok(m.en?.short, `${m.date}「${m.title}」缺 en.short`);
});

test('有 linkLabel 的都有 en.linkLabel', () => {
  for (const m of scope) if (m.link && m.linkLabel) assert.ok(m.en?.linkLabel, `${m.date}「${m.title}」缺 en.linkLabel`);
});

test('en 各欄位不含中日韓文字', () => {
  for (const m of scope) {
    for (const [k, v] of Object.entries(m.en ?? {})) {
      assert.ok(!CJK.test(String(v)), `${m.date}「${m.title}」en.${k} 含中日韓文字：${v}`);
    }
  }
});

test('en.text 裡的連結網址和中文 text 一樣', () => {
  const hrefs = (s?: string) => [...(s ?? '').matchAll(/href="([^"]*)"/g)].map((x) => x[1]).join(' ');
  for (const m of scope) if (m.en?.text) assert.equal(hrefs(m.en.text), hrefs(m.text), `${m.date}「${m.title}」連結不一致`);
});
