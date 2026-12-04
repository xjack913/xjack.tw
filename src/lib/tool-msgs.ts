// 小工具前端訊息：Astro 把工具頁的 <script> 打包成一份，中英文頁共用，所以腳本裡不寫任何語言的字。
// 頁面在伺服器端輸出 <script type="application/json" id="tool-msgs" data-i18n>，腳本啟動時讀進來。
// data-i18n 讓 check-i18n 檢查英文頁的這段 JSON 有沒有夾帶中文。

export type Msgs = Record<string, any>;

// 伺服器端：把訊息物件轉成可以安全放進 <script> 的 JSON（< 一律跳脫，避免字串裡出現 </script>）
export const msgsJson = (msgs: Msgs) => JSON.stringify(msgs).replace(/</g, '\\u003c');

// 瀏覽器端：讀頁面上的訊息
export function readMsgs(): Msgs {
  return JSON.parse(document.getElementById('tool-msgs')?.textContent || '{}');
}

// 把 {0}、{1} 或 {y} 這類位置換成值
export function fill(tpl: string, vals: Record<string, string | number> | (string | number)[] = []) {
  const v = vals as Record<string, string | number>;
  return tpl.replace(/\{(\w+)\}/g, (all, k) => (k in v ? String(v[k]) : all));
}

// 單複數：n 為 1 且有「key1」這個訊息就用它（英文用），否則用 key（中文只有一種）
export function plural(msgs: Msgs, key: string, n: number, vals: (string | number)[] = [n]) {
  return fill(n === 1 && msgs[`${key}1`] ? msgs[`${key}1`] : msgs[key], vals);
}
