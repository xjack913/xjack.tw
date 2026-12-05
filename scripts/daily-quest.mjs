// 產生首頁「今日任務」：每天由 .github/workflows/daily-quest.yml 執行一次，結果加進 src/data/quest-log.json（新的在最前面）。
// 用法：ANTHROPIC_API_KEY=... node scripts/daily-quest.mjs [--force]
//   --force：今天已經產生過也重新產生（手動觸發 workflow 時用）
// 失敗（API 錯誤、回覆不合格）時不寫檔、以非 0 結束：網站繼續顯示上一則任務，GitHub 會寄 workflow 失敗通知。
// 金鑰只從環境變數讀，不印出、不寫檔；記錄只印 token 用量。
import { readFile, writeFile } from 'node:fs/promises';
import { buildRequest, nextLog, parseResponse, recentLabels, taipeiDate, themeFor } from './daily-quest/lib.mjs';

const FILE = new URL('../src/data/quest-log.json', import.meta.url);

// 不用 process.exit()：Windows 上 fetch 完馬上 exit 會讓 Node 當掉（libuv UV_HANDLE_CLOSING，2026-12-05 實測），
// 改成設定 exitCode、讓程式自然結束
process.exitCode = await main(process.argv.includes('--force'));

async function main(force) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    console.error('缺少 ANTHROPIC_API_KEY');
    return 1;
  }

  const log = JSON.parse(await readFile(FILE, 'utf8'));
  const date = taipeiDate();
  if (log[0]?.date === date && !force) {
    console.log(`${date} 的任務已經產生過，略過（要重產請加 --force）`);
    return 0;
  }

  const theme = themeFor(date);
  const recent = recentLabels(log, date);

  let lastError = '';
  for (let attempt = 1; attempt <= 2; attempt++) {
    // 第二次前先等一下：429（太頻繁）、529（服務忙碌）馬上重試多半還是失敗
    if (attempt > 1) await new Promise((r) => setTimeout(r, 20_000));
    let resp;
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2026-10-21',
        },
        body: JSON.stringify(buildRequest(date, theme, recent)),
        signal: AbortSignal.timeout(90_000),
      });
      // 先留下狀態碼：5xx 有時回 HTML，解析 JSON 失敗也要看得到是哪個狀態
      resp = await res.json().catch(() => null);
      if (!res.ok || !resp) {
        // 只印錯誤類型與訊息，不印請求內容
        lastError = `HTTP ${res.status} ${resp?.error?.type ?? ''} ${resp?.error?.message ?? ''}`.trim();
        console.error(`第 ${attempt} 次失敗：${lastError}`);
        continue;
      }
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
      console.error(`第 ${attempt} 次失敗：${lastError}`);
      continue;
    }

    const u = resp.usage ?? {};
    console.log(`主題 ${theme.id}；用量 input=${u.input_tokens} output=${u.output_tokens}`);
    const { quest, error } = parseResponse(resp);
    if (error) {
      lastError = error;
      console.error(`第 ${attempt} 次回覆不合格：${error}`);
      continue;
    }

    const next = nextLog(log, date, theme, quest);
    await writeFile(FILE, JSON.stringify(next, null, 2) + '\n', 'utf8');
    console.log(`已寫入 ${date}：${next[0].zh.label}／${next[0].en.label}`);
    return 0;
  }

  console.error(`放棄，保留上一則任務。最後的錯誤：${lastError}`);
  return 1;
}
