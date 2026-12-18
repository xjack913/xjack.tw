import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { projects } from '../src/data/projects.ts';
import { milestones } from '../src/data/milestones.ts';
import { now } from '../src/data/now.ts';
import { trackRq } from '../src/data/site.ts';

test('上線成就一對一連回裝備，採商店與正式上線紀錄的日期', () => {
  const dates = new Map<string, string>();
  for (const m of milestones) {
    if (!m.launchOf) continue;
    const project = projects.find((p) => p.id === m.launchOf);
    assert.ok(project, m.launchOf);
    assert.ok(m.linkLabel && m.en?.linkLabel);
    assert.equal(project.period.slice(0, 4), m.date.slice(0, 4));
    assert.ok(!dates.has(m.launchOf), m.launchOf);
    dates.set(m.launchOf, m.date);
  }
  assert.equal(dates.get('form-camera'), '2026-12-05');
  assert.equal(dates.get('race-simulator'), '2026-12-15');
});

test('裝備與首頁任務連到存在的作品，相關作品有中英文名稱及用途', () => {
  const byId = new Map(projects.map((p) => [p.id, p]));
  assert.equal(byId.size, projects.length);
  for (const p of projects) {
    for (const image of [p.image, p.en?.image]) {
      if (image) assert.ok(existsSync(`public${image}`), image);
    }
    for (const id of p.related ?? []) {
      assert.notEqual(id, p.id);
      const target = byId.get(id);
      assert.ok(target?.name && target.use && target.en?.name && target.en.use, id);
    }
  }
  for (const quest of now) {
    for (const [prefix, text] of [['', quest.text], ['/en', quest.en?.text ?? '']]) {
      for (const [, path, id] of text.matchAll(/href="([^"]*\/projects\/)#([^"]+)"/g)) {
        assert.equal(path, prefix + '/projects/');
        assert.ok(byId.has(id), id);
      }
    }
  }
});

test('RQ 作品保留語言參數，來源只加一次', () => {
  for (const id of ['form-camera', 'race-simulator']) {
    const project = projects.find((p) => p.id === id);
    assert.ok(project?.url && project.en?.url);
    for (const url of [project.url, project.en.url]) {
      const tracked = trackRq(url);
      const parsed = new URL(tracked);
      assert.equal(parsed.searchParams.get('utm_source'), 'xjack.tw');
      assert.equal(parsed.searchParams.get('utm_medium'), 'referral');
      parsed.searchParams.delete('utm_source');
      parsed.searchParams.delete('utm_medium');
      assert.equal(parsed.href, url);
      assert.equal(trackRq(tracked), tracked);
    }
  }
});
