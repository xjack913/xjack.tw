import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { projects, gearProjects, toolsFor } from '../src/data/projects.ts';
import { milestones } from '../src/data/milestones.ts';
import { stories, storyForMilestone, storySteps } from '../src/data/stories.ts';
import { hasCjk } from '../src/i18n/cjk.ts';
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
  assert.equal(dates.get('race-checkup'), '2026-11-15');
  assert.equal(dates.get('free-tools'), '2026-11-28');
  assert.equal(dates.get('runlevel-calculator'), '2026-11-29');
  assert.equal(dates.get('daily-quest'), '2026-12-05');
});

test('成就錨點唯一，作品改版可從裝備卡連回時間軸', () => {
  const ids = new Set<string>();
  for (const m of milestones) {
    if (m.gear) {
      assert.ok(m.id && projects.some((p) => p.id === m.gear), m.title);
    }
    const id = m.id ?? m.launchOf;
    if (!id) continue;
    assert.ok(!(m.id && m.launchOf));
    assert.ok(!ids.has(id), id);
    ids.add(id);
  }
  for (const story of stories) {
    assert.ok(!ids.has(story.id), story.id);
    ids.add(story.id);
    for (const id of story.projects) assert.ok(projects.some((p) => p.id === id), id);
  }
});

test('圍棋、跑力和玩家故事依日期排列，連到成就後可循原路返回', () => {
  for (const id of ['story-go', 'story-rq', 'story-npc']) {
    const story = stories.find((s) => s.id === id);
    assert.ok(story);
    const steps = storySteps(story);
    assert.ok(steps.length >= 3);
    const dates = steps.map((step) => step.date);
    assert.deepEqual(dates, [...dates].sort());
    for (const step of steps) {
      assert.ok(step.zh && step.en && !hasCjk(step.en));
      if (step.href.startsWith('#')) {
        assert.equal(storyForMilestone(step.href.slice(1)), story);
      } else {
        assert.ok(step.href.startsWith('/blog/'));
      }
    }
  }
});

test('新裝備與額外連結均提供中英文文案', () => {
  for (const p of projects) {
    for (const field of ['name', 'summary', 'imageAlt', 'urlLabel'] as const) {
      assert.ok(p[field] && p.en?.[field] && !hasCjk(p.en[field]), p.id);
    }
    for (const link of p.links ?? []) assert.ok(link.zh && link.en && !hasCjk(link.en));
  }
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

test('RQ 兩個工具只在主卡列出，所有裝備舊錨點各保留一次', () => {
  const rq = gearProjects.find((p) => p.id === 'rq');
  assert.ok(rq?.featured && rq.url);
  assert.deepEqual(toolsFor('rq').map((p) => p.id), ['runlevel-calculator', 'race-checkup']);
  assert.deepEqual(rq.related, ['form-camera', 'race-simulator']);
  for (const id of [...rq.related, 'midnight-meow']) {
    assert.ok(gearProjects.some((p) => p.id === id), id);
  }
  const anchors = gearProjects.flatMap((p) => [p.id, ...toolsFor(p.id).map((tool) => tool.id)]);
  assert.deepEqual(anchors.sort(), projects.map((p) => p.id).sort());
});

test('RQ 作品保留語言參數，來源只加一次', () => {
  for (const id of ['form-camera', 'race-simulator', 'runlevel-calculator', 'race-checkup']) {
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
