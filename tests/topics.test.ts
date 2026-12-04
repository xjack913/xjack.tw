import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import {
  originsEn, originsEnShort, topicsEn, topicName, topicMetaName, TOPIC_MIN_POSTS, TOPIC_NAME_MISSING_EN,
} from '../src/data/topics.ts';
import { t } from '../src/i18n/ui.ts';
import { checkPage } from '../scripts/check-i18n.mjs';
import { CJK } from '../src/i18n/cjk.ts';

const BLOG_DIR = join(import.meta.dirname, '..', 'src', 'content', 'blog');

function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? markdownFiles(join(dir, d.name)) : d.name.endsWith('.md') ? [join(dir, d.name)] : [],
  );
}

const unquote = (s: string): string => {
  const v = s.trim();
  if (v.startsWith('"')) return JSON.parse(v) as string;
  if (v.startsWith("'")) {
    if (v.length < 2 || !v.endsWith("'")) throw new Error(`引號沒有收尾：${v}`);
    return v.slice(1, -1).replace(/''/g, "'");
  }
  return v;
};

// 讀 frontmatter 的一個鍵：一行陣列（tags: ["a", "b"]）、YAML 區塊清單（tags: 換行接「  - a」）、純量（origin: "x" 或 origin: x）。
// 有這個鍵但讀不懂就丟錯，讓測試失敗，免得新文章的標籤或出處被默默略過（2026-12-04 Task 2 審查 M1）
function readFrontKey(source: string, key: string, where = ''): string[] | string | undefined {
  const parts = source.split(/^---\s*$/m);
  if (parts.length < 3) throw new Error(`${where} 沒有 frontmatter`);
  const lines = parts[1].split(/\r?\n/);
  const i = lines.findIndex((l) => l.startsWith(`${key}:`));
  if (i < 0) return undefined;
  const rest = lines[i].slice(key.length + 1).trim();
  const fail = (): never => {
    throw new Error(`${where} 的 ${key} 讀不懂：「${lines[i]}」。請寫成一行 JSON 陣列、YAML 區塊清單或引號字串`);
  };
  if (rest.startsWith('[')) {
    try {
      const arr = JSON.parse(rest);
      if (Array.isArray(arr) && arr.every((x) => typeof x === 'string')) return arr;
    } catch {
      // 落到下面 fail
    }
    return fail();
  }
  if (rest === '') {
    const items: string[] = [];
    for (const l of lines.slice(i + 1)) {
      if (/^\s*$/.test(l)) continue;
      const m = l.match(/^\s+-\s+(.+?)\s*$/);
      if (!m) break;
      items.push(unquote(m[1]));
    }
    return items.length ? items : fail();
  }
  if (/^["']/.test(rest)) {
    try {
      return unquote(rest);
    } catch {
      return fail();
    }
  }
  return rest;
}

const posts = markdownFiles(BLOG_DIR).map((file) => {
  const where = relative(BLOG_DIR, file);
  const source = readFileSync(file, 'utf8');
  const tags = readFrontKey(source, 'tags', where) ?? [];
  const origin = readFrontKey(source, 'origin', where);
  assert.ok(Array.isArray(tags), `${where} 的 tags 不是清單`);
  assert.ok(origin === undefined || typeof origin === 'string', `${where} 的 origin 不是字串`);
  return { tags, origin };
});

test('frontmatter 讀法：一行陣列、區塊清單、純量都讀得懂，讀不懂就丟錯', () => {
  const doc = (body: string) => `---\ntitle: "x"\n${body}\n---\n內文`;
  assert.deepEqual(readFrontKey(doc('tags: ["跑步", "馬拉松"]'), 'tags'), ['跑步', '馬拉松']);
  assert.deepEqual(readFrontKey(doc('tags:\n  - 跑步\n  - "AI 與開發"\norigin: Medium'), 'tags'), ['跑步', 'AI 與開發']);
  assert.equal(readFrontKey(doc('origin: Medium'), 'origin'), 'Medium');
  assert.equal(readFrontKey(doc("origin: 'xjack.tw 舊站'"), 'origin'), 'xjack.tw 舊站');
  assert.equal(readFrontKey(doc('origin: "運動筆記"'), 'origin'), '運動筆記');
  assert.equal(readFrontKey(doc('title2: y'), 'tags'), undefined);
  assert.throws(() => readFrontKey(doc("tags: ['跑步', 馬拉松]"), 'tags'));
  assert.throws(() => readFrontKey(doc('tags:\norigin: x'), 'tags'));
  // 單引號開頭卻沒有收尾也要丟錯（2026-12-04 最終審查 M7）
  assert.throws(() => readFrontKey(doc("origin: 'abc"), 'origin'));
  assert.throws(() => readFrontKey(doc("tags:\n  - 'abc"), 'tags'));
});

test('每個有主題頁的標籤都有英文名，且英文名不含中日韓文字', () => {
  const count = new Map<string, number>();
  for (const p of posts) for (const tag of p.tags as string[]) count.set(tag, (count.get(tag) ?? 0) + 1);
  const tags = [...count].filter(([, n]) => n >= TOPIC_MIN_POSTS).map(([tag]) => tag);
  assert.ok(tags.length > 0, '沒有讀到任何主題標籤');
  for (const tag of tags) {
    const name = topicsEn[tag];
    assert.ok(typeof name === 'string' && name.trim() !== '', `主題「${tag}」缺英文名`);
    assert.ok(!CJK.test(name), `主題「${tag}」的英文名含中日韓文字：${name}`);
  }
});

test('英文名不重複（兩個主題不能顯示成同一個名字）', () => {
  const names = Object.values(topicsEn);
  assert.equal(new Set(names).size, names.length);
});

test('topicName：中文頁回原標籤，英文頁回英文名', () => {
  assert.deepEqual(topicName('跑步', 'zh'), { value: '跑步', fallback: false });
  assert.deepEqual(topicName('跑步', 'en'), { value: 'Running', fallback: false });
  assert.equal(topicMetaName('跑步', 'zh'), '跑步');
  assert.equal(topicMetaName('跑步', 'en'), 'Running');
});

// ---- 2026-12-04 code review 第 1 項：主題缺英文名時，英文頁不能讓建置失敗 ----
const NO_EN_TAG = '還沒翻的主題';

test('topicName：英文缺名時回原標籤並標 fallback；topicMetaName 回不含中文的代稱', () => {
  assert.equal(topicsEn[NO_EN_TAG], undefined);
  assert.deepEqual(topicName(NO_EN_TAG, 'en'), { value: NO_EN_TAG, fallback: true });
  assert.equal(topicMetaName(NO_EN_TAG, 'en'), TOPIC_NAME_MISSING_EN);
  assert.ok(!CJK.test(TOPIC_NAME_MISSING_EN));
  // 中文頁不受影響
  assert.deepEqual(topicName(NO_EN_TAG, 'zh'), { value: NO_EN_TAG, fallback: false });
  assert.equal(topicMetaName(NO_EN_TAG, 'zh'), NO_EN_TAG);
});

test('主題缺英文名：照 BlogTagView／TopicLinks／AboutView 組出的英文頁，check-i18n 一般模式通過、只記缺漏', () => {
  const ORIGIN = 'https://xjack.tw';
  const tag = NO_EN_TAG;
  const path = `/en/blog/tag/${tag}/`;
  const href = encodeURI(path);
  // 跟 BlogTagView 同一套組法：<title>、meta 用 topicMetaName；畫面上的名字是 Tx 缺英文時的輸出（包 lang＋data-missing-en＋小標示）
  const metaName = topicMetaName(tag, 'en');
  const title = t('en', 'blogTagTitle').replace('{0}', metaName);
  const description = `Posts XJack wrote about ${metaName}: 4 in all, written in Chinese.`;
  const name = topicName(tag, 'en');
  assert.equal(name.fallback, true);
  const tx = `<span lang="zh-Hant-TW" data-missing-en="topics.${tag}">${name.value}</span><small class="tx-note"> (in Chinese)</small>`;
  const html =
    `<!doctype html><html lang="en"><head><title>${title} | XJack</title>` +
    `<meta name="description" content="${description}"><meta property="og:title" content="${title}">` +
    `<link rel="canonical" href="${ORIGIN}${href}"><meta property="og:url" content="${ORIGIN}${href}">` +
    `<link rel="alternate" hreflang="zh-Hant-TW" href="${ORIGIN}${encodeURI(`/blog/tag/${tag}/`)}">` +
    `<link rel="alternate" hreflang="en" href="${ORIGIN}${href}">` +
    `<link rel="alternate" hreflang="x-default" href="${ORIGIN}${encodeURI(`/blog/tag/${tag}/`)}">` +
    `</head><body><h1>${tx}</h1>` +
    // TopicLinks 的按鈕、AboutView 延伸閱讀的「Topic: 名稱」
    `<nav aria-label="Topics"><a href="${href}" aria-current="page">${tx}</a></nav>` +
    `<p>Further reading: <a href="${href}">${t('en', 'aboutTopic').split('{0}')[0]}${tx}</a></p>` +
    `</body></html>`;
  const saved = process.env.I18N_STRICT;
  delete process.env.I18N_STRICT;
  try {
    const r = checkPage({ path, html, exists: () => true });
    assert.deepEqual(r.errors, []);
    assert.deepEqual(r.missing, [`topics.${tag}`, `topics.${tag}`, `topics.${tag}`]);
  } finally {
    if (saved === undefined) delete process.env.I18N_STRICT;
    else process.env.I18N_STRICT = saved;
  }
  // 對照：舊做法（名字直接放進 <title> 和畫面、沒有標記）會被當成英文頁夾帶中文
  const old = html.replaceAll(metaName, tag).replaceAll(tx, tag);
  assert.ok(checkPage({ path, html: old, exists: () => true }).errors.some((e) => /夾帶中文/.test(e)));
});

test('每個文章出處都有英文全名與短名，且不含中日韓文字', () => {
  const origins = new Set(posts.map((p) => p.origin).filter((o): o is string => typeof o === 'string'));
  assert.ok(origins.size > 0, '沒有讀到任何出處');
  for (const origin of origins) {
    for (const [label, map] of [['全名', originsEn], ['短名', originsEnShort]] as const) {
      const name = map[origin];
      assert.ok(name && !CJK.test(name), `出處「${origin}」缺英文${label}或含中文：${name}`);
    }
  }
});
