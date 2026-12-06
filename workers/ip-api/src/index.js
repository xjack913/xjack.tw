// xjack.tw 小工具「我的 IP」的後端（Cloudflare Worker，個人帳號，網址 https://ip-api.xjack.tw）
//
// GET /ip → 回傳這次連線的 IP，以及 Cloudflare 本來就附在連線上的大概位置與網路業者（request.cf）
//   { ip, version, country, region, city, latitude, longitude, timezone, asn, org }
//   只回頁面用得到的欄位（郵遞區號、機房代碼不回，資料最小化）。
//
// 不記錄、不保存任何東西：沒有資料庫、沒有 console.log，回應一律 no-store。
// CORS 只放行 xjack.tw（和本機、預覽站）：別的網站的網頁讀不到結果。
// 但 CORS 擋不住額度被吃：curl、伺服器腳本照樣呼叫得到、也照算請求次數（回的是呼叫者自己的資料，不算外洩）。
// 要防被大量呼叫得靠 Cloudflare 的速率限制，不是 CORS。
//
// 注意：這裡看到的是「瀏覽器連到 Cloudflare 走哪一條」，有 IPv6 的網路通常會走 IPv6。
// 純 IPv4 由網頁另外連 1.1.1.1 取得（Cloudflare 免費方案不能把單一網址設成只有 IPv4）。

// 只在 /ip 回答，其他路徑一律 404。
// 速率限制：xjack.tw 的 Cloudflare 速率限制規則「API rate limit」（免費方案只能一條，和 bet-api、tong-api 共用）
// 依網域比對，同一 IP 每 10 秒超過 10 次就封鎖 10 秒（2026-12-06 把 ip-api.xjack.tw 加進去）。
export const PATH = '/ip';

const ALLOWED = [/^https:\/\/xjack\.tw$/, /^http:\/\/localhost:\d+$/, /^https:\/\/[a-z0-9-]+\.xjack913\.workers\.dev$/];

export function corsHeaders(origin) {
  const ok = origin && ALLOWED.some((re) => re.test(origin));
  return {
    ...(ok ? { 'Access-Control-Allow-Origin': origin } : {}),
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
    'Cache-Control': 'no-store',
  };
}

const num = (v) => {
  const n = Number(v);
  return v === undefined || v === null || v === '' || Number.isNaN(n) ? null : n;
};
const str = (v) => (typeof v === 'string' && v.trim() !== '' ? v : null);

export function describe(ip, cf = {}) {
  return {
    ip: ip ?? null,
    version: ip ? (ip.includes(':') ? 6 : 4) : null,
    country: str(cf.country),
    region: str(cf.region),
    city: str(cf.city),
    latitude: num(cf.latitude),
    longitude: num(cf.longitude),
    timezone: str(cf.timezone),
    asn: num(cf.asn),
    org: str(cf.asOrganization),
  };
}

export default {
  async fetch(request) {
    const headers = corsHeaders(request.headers.get('Origin'));
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers });
    if (new URL(request.url).pathname !== PATH) return new Response('Not found', { status: 404, headers });
    const body = describe(request.headers.get('CF-Connecting-IP'), request.cf);
    return new Response(JSON.stringify(body), {
      headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8', 'X-Robots-Tag': 'noindex' },
    });
  },
};
