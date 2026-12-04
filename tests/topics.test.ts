import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { originsEn, topicsEn, topicName } from '../src/data/topics.ts';
import { CJK } from '../src/i18n/cjk.ts';

// 跟 src/lib/blog.ts 的 TOPIC_MIN_POSTS 一樣：文章數 4 篇以上的標籤才有主題頁
const TOPIC_MIN_POSTS = 4;
const BLOG_DIR = join(import.meta.dirname, '..', 'src', 'content', 'blog');

function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? markdownFiles(join(dir, d.name)) : d.name.endsWith('.md') ? [join(dir, d.name)] : [],
  );
}

// 讀每篇文章 frontmatter 的 tags（匯入腳本寫成一行 JSON 陣列）
function topicTagsFromContent(): string[] {
  const count = new Map<string, number>();
  for (const file of markdownFiles(BLOG_DIR)) {
    const front = readFileSync(file, 'utf8').split(/^---\s*$/m)[1] ?? '';
    const line = front.match(/^tags:\s*(\[.*\])\s*$/m);
    if (!line) continue;
    for (const tag of JSON.parse(line[1]) as string[]) count.set(tag, (count.get(tag) ?? 0) + 1);
  }
  return [...count].filter(([, n]) => n >= TOPIC_MIN_POSTS).map(([tag]) => tag);
}

test('每個有主題頁的標籤都有英文名，且英文名不含中日韓文字', () => {
  const tags = topicTagsFromContent();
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
  assert.equal(topicName('跑步', 'zh'), '跑步');
  assert.equal(topicName('跑步', 'en'), 'Running');
});

test('每個文章出處都有英文說法，且不含中日韓文字', () => {
  const origins = new Set<string>();
  for (const file of markdownFiles(BLOG_DIR)) {
    const front = readFileSync(file, 'utf8').split(/^---\s*$/m)[1] ?? '';
    const line = front.match(/^origin:\s*"(.*)"\s*$/m);
    if (line) origins.add(line[1]);
  }
  assert.ok(origins.size > 0, '沒有讀到任何出處');
  for (const origin of origins) {
    const name = originsEn[origin];
    assert.ok(name && !CJK.test(name), `出處「${origin}」缺英文說法或含中文：${name}`);
  }
});
