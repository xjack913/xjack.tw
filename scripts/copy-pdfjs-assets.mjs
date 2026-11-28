// 把 PDF.js 執行時要用的資料（中文字對照表、標準字型、圖片解碼 wasm、色彩設定檔）從套件複製到 public/pdfjs/<版本>/。
// 由網站自己提供，不從外部 CDN 載：wasm 是會執行的程式，放在別人的主機上，CDN 出事就等於在訪客的瀏覽器裡跑別人的程式，
// 「檔案不會離開你的瀏覽器」也只能靠 CDN 保證。npm run dev／build 前自動執行；public/pdfjs/ 不進 git。
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const pkg = path.join(root, 'node_modules', 'pdfjs-dist');
const { version } = JSON.parse(readFileSync(path.join(pkg, 'package.json'), 'utf8'));
const outRoot = path.join(root, 'public', 'pdfjs');
const out = path.join(outRoot, version);

if (!existsSync(out)) {
  // 換版本時把舊版的整包清掉
  rmSync(outRoot, { recursive: true, force: true });
  for (const dir of ['cmaps', 'standard_fonts', 'wasm', 'iccs']) {
    cpSync(path.join(pkg, dir), path.join(out, dir), { recursive: true });
  }
}
console.log(`[pdfjs] 執行資料在 /pdfjs/${version}/`);
