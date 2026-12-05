import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  THEMES, RECENT_MAX, DATE_RE, buildRequest, nextLog, parseResponse, recentLabels, taipeiDate, themeFor, validateQuest,
} from '../scripts/daily-quest/lib.mjs';
import { enPathOf, alternates, canonicalPath, switchTarget } from '../src/i18n/lang.ts';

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

test('隱藏字元、網域、email、電話、提到叉傑克或家人都不接受', () => {
  assert.match(validateQuest(withField('en', 'text', 'Read 10 pages \u202etoday and share')), /隱藏字元/);
  assert.match(validateQuest(withField('zh', 'text', '讀十頁書，零寬\u200b字元也要擋下來')), /隱藏字元/);
  assert.match(validateQuest(withField('en', 'text', 'Visit evil.example.com and read ten pages')), /網域/);
  assert.match(validateQuest(withField('en', 'text', 'Email me at someone@example.org today please')), /網域或 email/);
  assert.match(validateQuest(withField('zh', 'text', '今天打給 0912-345-678 聊聊天吧')), /電話/);
  assert.match(validateQuest(withField('zh', 'text', '像叉傑克的太太一樣陪家人吃晚餐')), /叉傑克或家人/);
  assert.match(validateQuest(withField('en', 'text', 'Run like XJack did last week, easy pace')), /叉傑克或家人/);
  // 正常的任務照樣接受（獎勵的 +10、「20 分鐘」不會被誤擋）
  assert.equal(validateQuest(good), null);
  assert.equal(validateQuest(withField('zh', 'text', '今天挑一段 20 分鐘，讀完 10 頁書，獎勵 +10。')), null);
});

test('太長、太短都不接受', () => {
  assert.match(validateQuest(withField('zh', 'label', '副本')), /label_zh 長度 2/);
  assert.match(validateQuest(withField('zh', 'text', '跑'.repeat(91))), /text_zh 長度 91/);
  assert.match(validateQuest(withField('en', 'text', 'a'.repeat(221))), /text_en 長度 221/);
});

const entry = (date, label) => ({ date, theme: 'x', model: 'm', zh: { ...good.zh, label }, en: good.en });

test('nextLog：新的一天加在最前面，舊的全部保留（每則都有分享頁）', () => {
  const log = [entry('2026-12-05', '昨天的任務'), entry('2026-12-04', '前天的任務')];
  const next = nextLog(log, '2026-12-06', THEMES[0], good);
  assert.deepEqual(next.map((e) => e.date), ['2026-12-06', '2026-12-05', '2026-12-04']);
  assert.equal(next[0].theme, THEMES[0].id);
  assert.equal(next[0].zh.label, good.zh.label);
});

test('nextLog：同一天重產就取代那一天，不會多一則', () => {
  const log = [entry('2026-12-06', '先前產的'), entry('2026-12-05', '昨天的任務')];
  const next = nextLog(log, '2026-12-06', THEMES[0], good);
  assert.deepEqual(next.map((e) => e.date), ['2026-12-06', '2026-12-05']);
  assert.equal(next[0].zh.label, good.zh.label);
});

test('recentLabels：不含當天、最多 RECENT_MAX 則', () => {
  const log = Array.from({ length: RECENT_MAX + 3 }, (_, i) => entry(`2026-11-${String(30 - i).padStart(2, '0')}`, `任務 ${i}`));
  const labels = recentLabels(log, '2026-11-30');
  assert.equal(labels.length, RECENT_MAX);
  assert.equal(labels[0], '任務 1');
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

test('repo 裡的任務歷史本身合格：每則都過檢查、日期不重複、新的在前', async () => {
  const log = JSON.parse(await readFile(new URL('../src/data/quest-log.json', import.meta.url), 'utf8'));
  assert.ok(Array.isArray(log) && log.length > 0);
  for (const e of log) {
    assert.match(e.date, DATE_RE);
    assert.equal(validateQuest(e), null, `${e.date}：${validateQuest(e)}`);
  }
  const dates = log.map((e) => e.date);
  assert.equal(new Set(dates).size, dates.length, '日期重複');
  assert.deepEqual(dates, [...dates].sort().reverse(), '要新的在前');
});

test('任務頁 /quest/<日期>/ 中英文互為對應、canonical 指自己（分享到 FB 的英文連結顯示英文）', () => {
  assert.equal(enPathOf('/quest/2026-12-05/'), '/en/quest/2026-12-05/');
  assert.deepEqual(alternates('/en/quest/2026-12-05/'), { zh: '/quest/2026-12-05/', en: '/en/quest/2026-12-05/' });
  assert.equal(canonicalPath('/en/quest/2026-12-05/'), '/en/quest/2026-12-05/');
  assert.equal(switchTarget('/quest/2026-12-05/'), '/en/quest/2026-12-05/');
  // 不是日期格式的不算任務頁
  assert.equal(enPathOf('/quest/'), null);
  assert.equal(enPathOf('/quest/abc/'), null);
});

test('產生任務的腳本不 import 任何 npm 套件（拿得到金鑰的 job 不載入第三方程式）', async () => {
  // 從進入點沿著 import 鏈一路往下查（含 lib.mjs 匯入的 src/i18n/cjk.ts），單雙引號、動態 import、export from 都算
  const SPEC = /(?:\bimport\s*(?:[^'"()]*?\bfrom\s*)?|\bexport\s[^'"]*?\bfrom\s*|\bimport\s*\(\s*)(['"])([^'"]+)\1/g;
  const seen = new Set();
  const queue = [new URL('../scripts/daily-quest.mjs', import.meta.url)];
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file.href)) continue;
    seen.add(file.href);
    const src = await readFile(file, 'utf8');
    for (const [, , spec] of src.matchAll(SPEC)) {
      if (spec.startsWith('node:')) continue;
      assert.ok(spec.startsWith('.'), `${file.pathname} import 了 ${spec}`);
      queue.push(new URL(spec, file));
    }
  }
  // 確定真的走到了 lib.mjs 和 cjk.ts，不是一個都沒抓到就過關
  const names = [...seen].map((h) => h.split('/').at(-1));
  assert.ok(names.includes('lib.mjs') && names.includes('cjk.ts'), names.join(', '));
});

test('daily-quest.yml：不裝 npm 套件、金鑰只在產生那一步、不接 PR 事件、checkout 不留權杖', async () => {
  const yml = await readFile(new URL('../.github/workflows/daily-quest.yml', import.meta.url), 'utf8');
  const code = yml.replace(/^\s*#.*$/gm, '').replace(/\s#.*$/gm, ''); // 去掉註解再檢查
  assert.ok(!/\bnpm\b|\bnpx\b|\byarn\b|\bpnpm\b/.test(code), '不得執行 npm／npx／yarn／pnpm');
  assert.ok(!/^\s*cache:/m.test(code), 'setup-node 不得開 cache');
  assert.ok(!/pull_request/.test(code), '不得接 pull_request／pull_request_target');
  assert.equal((code.match(/secrets\.ANTHROPIC_API_KEY/g) ?? []).length, 1, '金鑰只能出現一次');
  // 金鑰那一行的上一層是「產生今日任務」這個 step 的 env
  assert.match(code, /name: 產生今日任務\s+env:\s+ANTHROPIC_API_KEY: \$\{\{ secrets\.ANTHROPIC_API_KEY \}\}/);
  assert.match(code, /persist-credentials: false/);
  // 每個 uses 都要用完整 commit SHA 固定版本
  for (const [, ref] of code.matchAll(/uses:\s*\S+@(\S+)/g)) assert.match(ref, /^[0-9a-f]{40}$/, `action 沒用 SHA 固定：${ref}`);
});
