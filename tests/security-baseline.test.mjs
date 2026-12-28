import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
const packages = Object.entries(lock.packages).filter(([path]) => path !== '');

test('鎖檔中的套件都從 npm 官方 HTTPS 來源取得，並附 SHA-512 完整性資料', () => {
  assert.ok(packages.length > 0);
  for (const [path, pkg] of packages) {
    assert.equal(new URL(pkg.resolved).origin, 'https://registry.npmjs.org', path);
    assert.match(pkg.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/, path);
  }
});

// 只防止這批已修補的版本回退。新的公告仍由 Dependabot 追蹤。
test('包含巢狀相依套件在內，保留已處理的 Dependabot 警告修補版本', () => {
  const minimum = new Map([
    ['astro', [7, 4, 7]],             // #3、#5
    ['vite', [8, 3, 7]],              // #9
    ['fast-xml-parser', [5, 12, 1]],  // #1、#6
    ['css-what', [8, 1, 0]],          // #7、#8、#10
    ['semver', [7, 8, 6]],            // #11
    ['domutils', [4, 1, 2]],          // #12、#13
  ]);
  for (const [path, pkg] of packages) {
    const min = minimum.get(pkg.name ?? path.split('/').at(-1));
    if (!min) continue;
    assert.match(pkg.version, /^\d+\.\d+\.\d+$/, path);
    const parts = pkg.version.split('.').map(Number);
    const diff = parts.findIndex((part, i) => part !== min[i]);
    assert.ok(diff === -1 || parts[diff] > min[diff], `${path}@${pkg.version} 需要 >= ${min.join('.')}`);
  }
});

test('SVGO 更新 CSS 選擇器後仍能將巢狀圖形的樣式正確寫入元素', async () => {
  const { optimize } = await import('svgo');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"><style>g > rect.a { fill: red; }</style><g><rect class="a" width="50" height="30"/></g></svg>';
  const { data } = optimize(svg, { plugins: ['inlineStyles'] });
  assert.match(data, /<rect\b[^>]*style="fill:\s*red;?"/);
  assert.doesNotMatch(data, /<style\b/);
});

test('部署建置不保留 checkout 權杖，安裝時停用套件腳本，測試通過才建置', () => {
  const workflow = readFileSync(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
  const build = workflow.split(/^  deploy:/m)[0].replace(/#.*$/gm, '');
  assert.match(build, /^permissions:\s+contents: read\s*$/m);
  for (const step of workflow.matchAll(/^\s*(?:- )?uses:\s+(\S+)/gm)) {
    assert.match(step[1], /@[a-f0-9]{40}$/, step[1]);
  }
  assert.doesNotMatch(build, /:\s*write\b|\bsecrets\b/);
  assert.match(build, /uses: actions\/checkout@[a-f0-9]{40}\s+with:\s+persist-credentials: false\s/);
  assert.match(build, /run: npm ci --ignore-scripts\s+- run: npm test\s+[\s\S]*run: npm run build\s/);
});
