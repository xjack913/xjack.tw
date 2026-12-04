import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pick } from '../src/i18n/localize.ts';

test('pick 英文有值', () => {
  assert.deepEqual(pick({ title: '中', en: { title: 'EN' } }, 'title', 'en'), { value: 'EN', fallback: false });
});

test('pick 英文缺值或空字串回中文並標 fallback', () => {
  assert.deepEqual(pick({ title: '中' } as { title: string; en?: { title?: string } }, 'title', 'en'), { value: '中', fallback: true });
  assert.deepEqual(pick({ title: '中', en: { title: '' } }, 'title', 'en'), { value: '中', fallback: true });
});

test('pick 中文永遠回中文', () => {
  assert.deepEqual(pick({ title: '中', en: { title: 'EN' } }, 'title', 'zh'), { value: '中', fallback: false });
});
