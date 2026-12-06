// 小工具「我的 IP」用到的純函式：網頁腳本和 Node 測試（tests/my-ip.test.ts）共用，所以不碰 DOM、import 也寫明 .ts。

// ── IP 格式 ──
const V4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
export const isIPv4 = (s: unknown): s is string => typeof s === 'string' && V4.test(s);
// IPv6 只做寬鬆檢查（十六進位、冒號和點、最多 45 字（含 IPv4 結尾的寫法）、至少兩個冒號），擋掉服務出錯時回來的 HTML 之類就夠了
export const isIPv6 = (s: unknown): s is string =>
  typeof s === 'string' && s.length <= 45 && /^[0-9a-f:.]+$/i.test(s) && (s.match(/:/g) ?? []).length >= 2;

// 白名單常要填的單一 IP 網段寫法：IPv4 加 /32、IPv6 加 /128
export const cidr = (ip: string) => `${ip}/${ip.includes(':') ? 128 : 32}`;

// Cloudflare /cdn-cgi/trace 的回應：一行一個 key=value
export function parseTrace(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of text.split('\n')) {
    const i = line.indexOf('=');
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

// ── 時區 ──
// 某個時區此刻比 UTC 快幾分鐘；時區名稱不認得就回 null
export function tzOffsetMinutes(tz: string, at = new Date()): number | null {
  try {
    const name = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' })
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName')?.value;
    if (!name) return null;
    if (name === 'GMT') return 0;
    const m = name.match(/^GMT([+-])(\d{1,2})(?::(\d{2}))?$/);
    if (!m) return null;
    return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
  } catch {
    return null;
  }
}

// 裝置設定的時區跟 IP 所在地的時區一不一致：名稱一樣、或此刻時差一樣都算一致（Asia/Taipei 和 Asia/Shanghai 不會誤判）
export function compareTimezones(deviceTz: string | null | undefined, ipTz: string | null | undefined, at = new Date()) {
  if (!deviceTz || !ipTz) return 'unknown' as const;
  if (deviceTz === ipTz) return 'same' as const;
  const a = tzOffsetMinutes(deviceTz, at);
  const b = tzOffsetMinutes(ipTz, at);
  if (a === null || b === null) return 'unknown' as const;
  return a === b ? ('same' as const) : ('diff' as const);
}

export function formatOffset(min: number) {
  const sign = min < 0 ? '-' : '+';
  const a = Math.abs(min);
  const h = Math.floor(a / 60);
  const m = a % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

// ── WebRTC ──
// 從 ICE candidate 字串取出「STUN 伺服器看到的公開 IP」（typ srflx）；其他種類回 null
// 例：candidate:842163049 1 udp 1677729535 203.0.113.7 54321 typ srflx raddr 0.0.0.0 rport 0 generation 0
export function srflxIp(candidate: string): string | null {
  const f = candidate.replace(/^a=/, '').trim().split(/\s+/);
  const t = f.indexOf('typ');
  if (t < 0 || f[t + 1] !== 'srflx') return null;
  const ip = f[4];
  return isIPv4(ip) || isIPv6(ip) ? ip.toLowerCase() : null;
}

// IPv6 寫法可能有大小寫、省略零的差別，比對前先統一成完整的小寫
export function normalizeIp(ip: string) {
  if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.toLowerCase().split('::');
  const h = head ? head.split(':') : [];
  const t = tail ? tail.split(':') : [];
  const fill = ip.includes('::') ? Array(Math.max(0, 8 - h.length - t.length)).fill('0') : [];
  return [...h, ...fill, ...t].map((g) => g.replace(/^0+(?=.)/, '')).join(':');
}

// WebRTC 拿到的公開 IP 裡，有沒有「一般網頁連線看不到」的：有就是 VPN 外漏了真實 IP
// 比對用統一後的寫法，回傳照原本的寫法（畫面上才不會出現 0:0:0 這種展開格式）
export function webrtcLeaks(stunIps: string[], knownIps: (string | null | undefined)[]) {
  const seen = new Set(knownIps.filter((x): x is string => !!x).map(normalizeIp));
  const out: string[] = [];
  for (const ip of stunIps) {
    const key = normalizeIp(ip);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(ip);
  }
  return out;
}

// ── 瀏覽器和作業系統 ──
export interface UaInfo {
  browser: string | null;
  version: string | null;
  os: string | null;
}

// 只認常見的幾種；順序有關係：Edge、Opera、Samsung 的字串裡也有 Chrome，Chrome 的字串裡也有 Safari
const BROWSERS: [string, RegExp][] = [
  ['Edge', /Edg(?:e|A|iOS)?\/([\d.]+)/],
  ['Opera', /(?:OPR|Opera)\/([\d.]+)/],
  ['Samsung Internet', /SamsungBrowser\/([\d.]+)/],
  ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/],
  ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/],
  ['Safari', /Version\/([\d.]+).*Safari\//],
];

// 瀏覽器為了隱私把 UA 裡的系統版本凍結了，這些值看不出真正版本，只顯示系統名稱：
// Mac 一律 10_15_7；Android 的 Chrome 一律「Android 10; K」；iOS 26 起一律 18_6。
// Chrome 系的真正版本由網頁腳本另外問 userAgentData（osName）。touchPoints 是 navigator.maxTouchPoints，用來認出 iPad。
export function parseUserAgent(ua: string, touchPoints = 0): UaInfo {
  let browser: string | null = null;
  let version: string | null = null;
  for (const [name, re] of BROWSERS) {
    const m = ua.match(re);
    if (m) {
      browser = name;
      version = m[1].split('.')[0];
      break;
    }
  }
  // App 內建瀏覽器：名稱和版本都換成 App 自己的
  const app = ua.match(/\bLine\/(\d+)/) ?? ua.match(/FBAV\/(\d+)/);
  if (app) {
    browser = app[0].startsWith('Line') ? 'LINE' : 'Facebook';
    version = app[1];
  } else if (/FBAN/.test(ua)) {
    browser = 'Facebook';
    version = null;
  }

  // Safari 的 Version/ 主版號和 iOS、iPadOS 同號（Safari 26 = iOS 26）
  const safariMajor = ua.match(/Version\/(\d+)/)?.[1] ?? null;
  const apple = (name: string, uaMajor: string | null, uaMinor: string | null) => {
    if (safariMajor) return `${name} ${safariMajor}`;
    if (!uaMajor || (uaMajor === '18' && uaMinor === '6')) return name; // 凍結值
    return `${name} ${uaMajor}`;
  };

  let os: string | null = null;
  let m: RegExpMatchArray | null;
  if (/iPhone|iPod/.test(ua)) {
    m = ua.match(/OS (\d+)_(\d+)/);
    os = apple('iOS', m?.[1] ?? null, m?.[2] ?? null);
  } else if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)) {
    m = ua.match(/CPU OS (\d+)_(\d+)/);
    os = apple('iPadOS', m?.[1] ?? null, m?.[2] ?? null);
  } else if ((m = ua.match(/Android (\d+)/))) os = /Android 10; K\)/.test(ua) ? 'Android' : `Android ${m[1]}`;
  else if (/Windows NT 10\.0/.test(ua)) os = 'Windows 10/11'; // UA 分不出 10 和 11，網頁腳本會再用 userAgentData 問
  else if ((m = ua.match(/Windows NT (\d+\.\d+)/))) os = `Windows NT ${m[1]}`;
  else if ((m = ua.match(/Mac OS X (\d+)[_.](\d+)/))) os = m[1] === '10' && m[2] === '15' ? 'macOS' : `macOS ${m[1]}${m[1] === '10' ? `.${m[2]}` : ''}`;
  else if (/CrOS/.test(ua)) os = 'ChromeOS';
  else if (/Linux/.test(ua)) os = 'Linux';
  return { browser, version, os };
}

// Chrome 系的 userAgentData：Windows 的 platformVersion 主版號 13 以上是 Windows 11
export function windowsName(platformVersion: string | undefined) {
  const major = Number((platformVersion ?? '').split('.')[0]);
  if (!Number.isFinite(major) || !platformVersion) return null;
  return major >= 13 ? 'Windows 11' : major > 0 ? 'Windows 10' : null;
}

// userAgentData 的 platform＋platformVersion 換成系統名稱和版本；問不到或不認得回 null（維持 UA 的結果）
export function osName(platform: string | undefined, platformVersion: string | undefined) {
  if (platform === 'Windows') return windowsName(platformVersion);
  const major = Number((platformVersion ?? '').split('.')[0]);
  if (!platformVersion || !Number.isFinite(major) || major <= 0) return null;
  if (platform === 'macOS') return `macOS ${major}`;
  if (platform === 'Android') return `Android ${major}`;
  return null;
}

// ── 地名 ──
// Cloudflare 給英文地名；中文頁把台灣常見的城市、縣市換成中文，其他照原文
const TW_PLACES: Record<string, string> = {
  taiwan: '台灣',
  taipei: '台北市',
  'new taipei': '新北市',
  taoyuan: '桃園市',
  taichung: '台中市',
  tainan: '台南市',
  kaohsiung: '高雄市',
  keelung: '基隆市',
  hsinchu: '新竹',
  miaoli: '苗栗縣',
  changhua: '彰化縣',
  nantou: '南投縣',
  yunlin: '雲林縣',
  chiayi: '嘉義',
  pingtung: '屏東縣',
  yilan: '宜蘭縣',
  hualien: '花蓮縣',
  taitung: '台東縣',
  penghu: '澎湖縣',
  kinmen: '金門縣',
  lienchiang: '連江縣',
  banqiao: '新北市板橋區',
  zhongli: '桃園市中壢區',
  sanchong: '新北市三重區',
  xinzhuang: '新北市新莊區',
  zhonghe: '新北市中和區',
  yonghe: '新北市永和區',
  tucheng: '新北市土城區',
  xizhi: '新北市汐止區',
  neihu: '台北市內湖區',
  'hsinchu city': '新竹市',
  'hsinchu county': '新竹縣',
  'chiayi city': '嘉義市',
  'chiayi county': '嘉義縣',
};

export function twPlace(name: string | null | undefined) {
  if (!name) return null;
  const key = name.toLowerCase().trim();
  return TW_PLACES[key] ?? TW_PLACES[key.replace(/\s+(city|county)$/, '')] ?? name;
}

// 「城市, 縣市」兩個翻完一樣（例如 Taipei／Taipei City）就只留一個
export function placeLine(parts: (string | null | undefined)[]) {
  const out: string[] = [];
  for (const p of parts) if (p && !out.some((x) => x === p || x.startsWith(p) || p.startsWith(x))) out.push(p);
  return out;
}
