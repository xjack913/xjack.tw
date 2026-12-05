import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACHIEVEMENTS, countCompleted, nextIndex, crossedIndex, type StorageLike } from '../src/lib/quest-achievements.ts';
import { ui } from '../src/i18n/ui.ts';

function fakeStorage(entries: Record<string, string>): StorageLike {
  const keys = Object.keys(entries);
  return {
    length: keys.length,
    key: (i: number) => keys[i] ?? null,
    getItem: (k: string) => entries[k] ?? null,
  };
}

test('門檻與稱號照設計：1、3、5、10、20、30、50、100', () => {
  assert.deepEqual(ACHIEVEMENTS.map((a) => a.count), [1, 3, 5, 10, 20, 30, 50, 100]);
  assert.equal(ui.zh[ACHIEVEMENTS[6].key], '傳說');
  assert.equal(ui.zh[ACHIEVEMENTS[7].key], '神話');
});

test('每個成就的稱號鍵都在 ui.zh 與 ui.en', () => {
  for (const a of ACHIEVEMENTS) {
    assert.ok(a.key in ui.zh, `ui.zh 缺 ${a.key}`);
    assert.ok(a.key in ui.en, `ui.en 缺 ${a.key}`);
  }
});

test('countCompleted 只算 done 與 shared', () => {
  const s = fakeStorage({
    'xjack-quest:2026-12-01': 'done',
    'xjack-quest:2026-12-02': 'shared',
    'xjack-quest:2026-12-03': 'accepted',
    'xjack-quest:2026-12-04': 'declined',
    'xjack-quest:2026-12-05': 'garbage',
  });
  assert.equal(countCompleted(s), 2);
});

test('countCompleted 略過格式不對的鍵', () => {
  const s = fakeStorage({
    'xjack-quest:foo': 'done',
    'other:2026-12-05': 'done',
    'xjack-quest:2026-12-05:x': 'done',
    'xjack-quest:2026-12-06': 'done',
  });
  assert.equal(countCompleted(s), 1);
});

test('countCompleted 不算 exceptDate 那天', () => {
  const s = fakeStorage({ 'xjack-quest:2026-12-05': 'done', 'xjack-quest:2026-12-06': 'shared' });
  assert.equal(countCompleted(s, '2026-12-06'), 1);
});

test('countCompleted 讀不到 storage 回傳 0', () => {
  assert.equal(countCompleted(null), 0);
  assert.equal(countCompleted(undefined), 0);
  const broken: StorageLike = {
    length: 3,
    key: () => {
      throw new Error('SecurityError');
    },
    getItem: () => null,
  };
  assert.equal(countCompleted(broken), 0);
});

test('nextIndex：下一個還沒拿到的成就', () => {
  assert.equal(nextIndex(0), 0);
  assert.equal(nextIndex(1), 1);
  assert.equal(nextIndex(2), 1);
  assert.equal(nextIndex(99), 7);
  assert.equal(nextIndex(100), -1);
  assert.equal(nextIndex(150), -1);
});

test('crossedIndex：這次剛好跨過的門檻', () => {
  assert.equal(crossedIndex(0, 1), 0);
  assert.equal(crossedIndex(1, 2), -1);
  assert.equal(crossedIndex(2, 3), 1);
  assert.equal(crossedIndex(99, 100), 7);
  assert.equal(crossedIndex(100, 101), -1);
  assert.equal(crossedIndex(3, 3), -1);
});
