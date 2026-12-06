import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cidr,
  compareTimezones,
  formatOffset,
  isIPv4,
  isIPv6,
  normalizeIp,
  osName,
  parseTrace,
  parseUserAgent,
  placeLine,
  srflxIp,
  twPlace,
  tzOffsetMinutes,
  webrtcLeaks,
  windowsName,
} from '../src/lib/my-ip.ts';
import worker, { corsHeaders, describe } from '../workers/ip-api/src/index.js';

test('IP 格式：IPv4、IPv6 認得，HTML 之類的錯誤回應不算', () => {
  assert.ok(isIPv4('59.125.185.12'));
  assert.ok(!isIPv4('256.1.1.1'));
  assert.ok(!isIPv4('1.2.3'));
  assert.ok(isIPv6('2001:b011:4006:1b2c::1'));
  assert.ok(!isIPv6('<html>'));
  assert.ok(!isIPv6('59.125.185.12'));
});

test('白名單寫法：IPv4 加 /32、IPv6 加 /128', () => {
  assert.equal(cidr('203.0.113.7'), '203.0.113.7/32');
  assert.equal(cidr('2001:db8::1'), '2001:db8::1/128');
});

test('parseTrace：讀 1.1.1.1 的 /cdn-cgi/trace', () => {
  const t = parseTrace('fl=123\nh=1.1.1.1\nip=203.0.113.7\nloc=TW\ncolo=TPE\n');
  assert.equal(t.ip, '203.0.113.7');
  assert.equal(t.loc, 'TW');
});

test('時區：台北、上海時差一樣算一致；台北和東京不一致；認不得的時區回 unknown', () => {
  const at = new Date('2026-12-06T00:00:00Z');
  assert.equal(tzOffsetMinutes('Asia/Taipei', at), 480);
  assert.equal(tzOffsetMinutes('Asia/Kolkata', at), 330);
  assert.equal(tzOffsetMinutes('America/New_York', at), -300);
  assert.equal(tzOffsetMinutes('UTC', at), 0);
  assert.equal(compareTimezones('Asia/Taipei', 'Asia/Taipei', at), 'same');
  assert.equal(compareTimezones('Asia/Taipei', 'Asia/Shanghai', at), 'same');
  assert.equal(compareTimezones('Asia/Taipei', 'Asia/Tokyo', at), 'diff');
  assert.equal(compareTimezones('Asia/Taipei', 'Not/AZone', at), 'unknown');
  assert.equal(compareTimezones('Asia/Taipei', null, at), 'unknown');
  assert.equal(formatOffset(480), 'UTC+8');
  assert.equal(formatOffset(330), 'UTC+5:30');
  assert.equal(formatOffset(-300), 'UTC-5');
});

test('WebRTC：只取 srflx 的公開 IP；VPN 外漏才算', () => {
  assert.equal(srflxIp('candidate:842163049 1 udp 1677729535 203.0.113.7 54321 typ srflx raddr 0.0.0.0 rport 0 generation 0'), '203.0.113.7');
  assert.equal(srflxIp('a=candidate:1 1 udp 2122260223 abcd-1234.local 54321 typ host generation 0'), null);
  assert.equal(srflxIp('candidate:1 1 udp 1 2001:DB8::7 5000 typ srflx raddr :: rport 0'), '2001:db8::7');
  assert.equal(normalizeIp('2001:0DB8:0000::0001'), normalizeIp('2001:db8::1'));
  assert.deepEqual(webrtcLeaks(['203.0.113.7'], ['203.0.113.7', null]), []);
  assert.deepEqual(webrtcLeaks(['198.51.100.9', '203.0.113.7'], ['203.0.113.7']), ['198.51.100.9']);
  assert.deepEqual(webrtcLeaks(['2001:db8::1'], ['2001:0db8:0:0::1']), []);
  // 外漏的 IP 照原本的寫法顯示，不要變成展開的 0:0:0
  assert.deepEqual(webrtcLeaks(['2001:db8:1:2::aaaa', '2001:DB8:1:2:0:0:0:AAAA'], ['203.0.113.7']), ['2001:db8:1:2::aaaa']);
});

test('parseUserAgent：常見的瀏覽器和系統', () => {
  const cases: [string, { browser: string; version: string; os: string }][] = [
    [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
      { browser: 'Chrome', version: '142', os: 'Windows 10/11' },
    ],
    [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0',
      { browser: 'Edge', version: '142', os: 'Windows 10/11' },
    ],
    [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1',
      { browser: 'Safari', version: '26', os: 'iOS 26' },
    ],
    // Mac 的 Safari、Chrome 都把系統版本凍結在 10_15_7，看不出真正版本就只寫 macOS
    [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15',
      { browser: 'Safari', version: '26', os: 'macOS' },
    ],
    [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
      { browser: 'Chrome', version: '142', os: 'macOS' },
    ],
    // Android 的 Chrome 一律送「Android 10; K」，也看不出版本
    [
      'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36',
      { browser: 'Chrome', version: '142', os: 'Android' },
    ],
    [
      'Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36',
      { browser: 'Samsung Internet', version: '28', os: 'Android 14' },
    ],
    // iOS 26 起系統版本凍結在 18_6：Safari 用 Version/ 的主版號（和 iOS 同號），其他瀏覽器只寫 iOS
    [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1',
      { browser: 'Safari', version: '26', os: 'iOS 26' },
    ],
    [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/142.0.0.0 Mobile/15E148 Safari/604.1',
      { browser: 'Chrome', version: '142', os: 'iOS' },
    ],
    [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
      { browser: 'Safari', version: '17', os: 'iOS 17' },
    ],
    ['Mozilla/5.0 (X11; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0', { browser: 'Firefox', version: '145', os: 'Linux' }],
  ];
  for (const [ua, want] of cases) assert.deepEqual(parseUserAgent(ua), want, ua);

  // iPad 的 Safari 送的是 Mac 的字串，只能靠觸控點數分辨
  const ipad = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15';
  assert.equal(parseUserAgent(ipad, 5).os, 'iPadOS 26');
  assert.equal(parseUserAgent(ipad, 0).os, 'macOS');

  // App 內建瀏覽器：版本是 App 自己的，不是 Chrome 的
  const line = parseUserAgent('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36 Line/15.20.1');
  assert.deepEqual([line.browser, line.version], ['LINE', '15']);
  const fb = parseUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/530.0.0.40.98;]');
  assert.deepEqual([fb.browser, fb.version], ['Facebook', '530']);
});

test('osName：Chrome 系 userAgentData 的 platformVersion 換成系統版本', () => {
  assert.equal(windowsName('19.0.0'), 'Windows 11');
  assert.equal(windowsName('10.0.0'), 'Windows 10');
  assert.equal(windowsName(undefined), null);
  assert.equal(osName('Windows', '15.0.0'), 'Windows 11');
  assert.equal(osName('macOS', '15.3.0'), 'macOS 15');
  assert.equal(osName('macOS', '26.1.0'), 'macOS 26');
  assert.equal(osName('Android', '14.0.0'), 'Android 14');
  assert.equal(osName('Android', ''), null);
  assert.equal(osName('Linux', '6.1.0'), null);
});

test('地名：台灣城市換中文，重複的只留一個', () => {
  assert.equal(twPlace('Taipei'), '台北市');
  assert.equal(twPlace('Taipei City'), '台北市');
  assert.equal(twPlace('New Taipei'), '新北市');
  assert.equal(twPlace('Tokyo'), 'Tokyo');
  assert.deepEqual(placeLine([twPlace('Taipei'), twPlace('Taipei City'), '台灣']), ['台北市', '台灣']);
  assert.deepEqual(placeLine([twPlace('Banqiao'), twPlace('New Taipei'), '台灣']), ['新北市板橋區', '台灣']);
  assert.deepEqual(placeLine(['Taipei', 'Taipei City', 'Taiwan']), ['Taipei', 'Taiwan']);
  // Cloudflare 的 region 有時直接是國名
  assert.deepEqual(placeLine([twPlace('Taoyuan'), twPlace('Taiwan'), '台灣']), ['桃園市', '台灣']);
  assert.deepEqual(placeLine(['Taoyuan', 'Taiwan', 'Taiwan']), ['Taoyuan', 'Taiwan']);
});

test('Worker：只對 xjack.tw 和本機開放 CORS，回應不快取', () => {
  assert.equal(corsHeaders('https://xjack.tw')['Access-Control-Allow-Origin'], 'https://xjack.tw');
  assert.equal(corsHeaders('http://localhost:4321')['Access-Control-Allow-Origin'], 'http://localhost:4321');
  assert.equal(corsHeaders('https://evil.example')['Access-Control-Allow-Origin'], undefined);
  assert.equal(corsHeaders('https://xjack.tw.evil.example')['Access-Control-Allow-Origin'], undefined);
  assert.equal(corsHeaders(null)['Cache-Control'], 'no-store');
});

test('Worker：回傳 IP、版本、位置與業者；缺的欄位是 null', async () => {
  const d = describe('2001:db8::1', { country: 'TW', city: 'Taipei', asn: 3462, asOrganization: 'Chunghwa Telecom', latitude: '25.05', timezone: 'Asia/Taipei' });
  assert.equal(d.version, 6);
  assert.equal(d.asn, 3462);
  assert.equal(d.latitude, 25.05);
  assert.equal(d.longitude, null);
  assert.equal(d.region, null);
  // 頁面用不到的郵遞區號、機房代碼不回（資料最小化）
  assert.equal('postalCode' in d, false);
  assert.equal('colo' in d, false);

  const req = new Request('https://ip-api.xjack.tw/ip', { headers: { 'CF-Connecting-IP': '203.0.113.7', Origin: 'https://xjack.tw' } });
  const res = await worker.fetch(req);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://xjack.tw');
  const body = await res.json();
  assert.equal(body.ip, '203.0.113.7');
  assert.equal(body.version, 4);
  assert.equal((await worker.fetch(new Request('https://ip-api.xjack.tw/'))).status, 404);
  assert.equal((await worker.fetch(new Request('https://ip-api.xjack.tw/ip', { method: 'POST' }))).status, 405);
});
