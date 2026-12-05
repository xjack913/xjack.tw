import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  THEMES, RECENT_MAX, buildRequest, nextData, parseResponse, taipeiDate, themeFor, validateQuest,
} from '../scripts/daily-quest/lib.mjs';

const good = {
  zh: { label: '圖書館的隱藏副本', text: '今天讀完一本書的 10 頁，挑一句最有感的句子講給別人聽。', reward: '智力 +5' },
  en: { label: "The Library's Hidden Dungeon", text: 'Read 10 pages of any book and share your favorite line.', reward: 'Intellect +5' },
};
const resp = (obj, stop = 'end_turn') => ({
  stop_reason: stop,
  content: [{ type: 'text', text: JSON.stringify(obj) }],
});
const flat = (q) => ({
  label_zh: q.zh.label, text_zh: q.zh.text, reward_zh: q.zh.reward,
  label_en: q.en.label, text_en: q.en.text, reward_en: q.en.reward,
});
const withField = (lang, field, value) => ({ ...good, [lang]: { ...good[lang], [field]: value } });

test('taipeiDate 用台灣時區：UTC 16:05 已經是台灣隔天', () => {
  assert.equal(taipeiDate(new Date('2026-12-05T16:05:00Z')), '2026-12-06');
  assert.equal(taipeiDate(new Date('2026-12-05T15:59:00Z')), '2026-12-05');
});

test('主題每天輪替，6 天一輪，同一天固定', () => {
  const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'];
  const ids = days.map((d) => themeFor(d).id);
  assert.equal(new Set(ids).size, THEMES.length);
  assert.equal(themeFor('2026-12-07').id, ids[0]);
  assert.equal(themeFor('2026-12-03').id, themeFor('2026-12-03').id);
});

test('跑步只是主題之一', () => {
  assert.equal(THEMES.filter((t) => t.id === 'running').length, 1);
  assert.ok(THEMES.length >= 5);
});

test('合格的回覆會被接受', () => {
  const { quest, error } = parseResponse(resp(flat(good)));
  assert.equal(error, undefined);
  assert.deepEqual(quest, good);
});

test('被截斷或拒答的回覆不接受', () => {
  assert.match(parseResponse(resp(flat(good), 'max_tokens')).error, /max_tokens/);
  assert.match(parseResponse(resp(flat(good), 'refusal')).error, /refusal/);
});

test('不是 JSON、缺欄位都不接受', () => {
  assert.ok(parseResponse({ stop_reason: 'end_turn', content: [{ type: 'text', text: '不是 JSON' }] }).error);
  const missing = flat(good);
  delete missing.reward_en;
  assert.ok(parseResponse(resp(missing)).error);
  assert.ok(parseResponse({ stop_reason: 'end_turn', content: [] }).error);
});

test('英文版含中文、中文版沒有中文都不接受', () => {
  assert.match(validateQuest(withField('en', 'text', 'Read 10 pages 今天')), /text_en/);
  assert.match(validateQuest(withField('zh', 'label', 'Hidden Dungeon')), /label_zh/);
});

test('HTML、網址、換行、emoji 都不接受', () => {
  assert.ok(validateQuest(withField('zh', 'text', '讀十頁書<script>alert(1)</script>')));
  assert.ok(validateQuest(withField('en', 'text', 'Read this at https://example.com today')));
  assert.ok(validateQuest(withField('zh', 'text', '讀十頁書\n然後睡覺吧')));
  assert.ok(validateQuest(withField('en', 'reward', 'Intellect +5 🎉')));
});

test('太長、太短都不接受', () => {
  assert.match(validateQuest(withField('zh', 'label', '副本')), /label_zh 長度 2/);
  assert.match(validateQuest(withField('zh', 'text', '跑'.repeat(91))), /text_zh 長度 91/);
  assert.match(validateQuest(withField('en', 'text', 'a'.repeat(221))), /text_en 長度 221/);
});

test('nextData 記下最近的任務名，最多 RECENT_MAX 則，新的在前', () => {
  const prev = { recent: Array.from({ length: RECENT_MAX }, (_, i) => `舊任務 ${i}`) };
  const d = nextData(prev, '2026-12-06', THEMES[0], good);
  assert.equal(d.date, '2026-12-06');
  assert.equal(d.theme, THEMES[0].id);
  assert.equal(d.recent.length, RECENT_MAX);
  assert.equal(d.recent[0], good.zh.label);
  assert.equal(d.recent.at(-1), `舊任務 ${RECENT_MAX - 2}`);
});

test('請求：Sonnet 5.5、JSON schema 輸出、最近任務放進提示避免重複', () => {
  const req = buildRequest('2026-12-06', THEMES[0], ['圖書館的隱藏副本']);
  assert.equal(req.model, 'claude-sonnet-5-5');
  assert.equal(req.output_config.format.type, 'json_schema');
  assert.ok(req.max_tokens <= 4000);
  assert.match(req.messages[0].content, /圖書館的隱藏副本/);
  assert.match(req.messages[0].content, /2026-12-06/);
  assert.equal(req.thinking, undefined);
});

test('repo 裡的任務檔本身合格（網站建置用的就是它）', async () => {
  const data = JSON.parse(await readFile(new URL('../src/data/daily-quest.json', import.meta.url), 'utf8'));
  assert.match(data.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(validateQuest(data), null);
  assert.ok(Array.isArray(data.recent));
});

test('產生任務的腳本不 import 任何 npm 套件（拿得到金鑰的 job 不載入第三方程式）', async () => {
  for (const f of ['../scripts/daily-quest.mjs', '../scripts/daily-quest/lib.mjs']) {
    const src = await readFile(new URL(f, import.meta.url), 'utf8');
    for (const m of src.matchAll(/^import\s[^;]*?from\s+'([^']+)'/gm)) {
      assert.ok(m[1].startsWith('.') || m[1].startsWith('node:'), `${f} import 了 ${m[1]}`);
    }
  }
});
