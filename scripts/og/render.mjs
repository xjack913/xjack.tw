// 重做分享預覽圖：node scripts/og/render.mjs（需要本機裝 Chrome）
//   og.html    → public/og.jpg        全站預設（角色卡）
//   quest.html → public/og-quest.jpg  每日任務頁（2026-12-05 加）
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const chrome = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

for (const [html, jpg] of [
  ['og.html', 'og.jpg'],
  ['quest.html', 'og-quest.jpg'],
]) {
  const png = path.join(here, html.replace('.html', '.png'));
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--window-size=1200,630',
    '--virtual-time-budget=10000',
    `--screenshot=${png}`,
    pathToFileURL(path.join(here, html)).href,
  ]);
  const out = path.join(here, '..', '..', 'public', jpg);
  const info = await sharp(png).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
  rmSync(png);
  console.log(`public/${jpg}`, info.width, info.height, info.size);
}
