// 小工具：XJack 自己常用、做成網頁免費給大家用的工具（2026-11-28 XJack 開的區）。
// 列表頁、各工具頁的搜尋描述、結構化資料、llms.txt、網站地圖的更新日期都讀這裡。
// 標題和描述要寫進大家實際會搜的字（例如「PDF 轉圖片」「中原標準時間」「現在時間」），搜尋引擎才配對得到；
// 但要讀起來像正常句子，不要硬塞關鍵字。
import { localePath, type Lang } from '../i18n/lang.ts';

export interface Tool {
  slug: string;
  /** 列表和麵包屑用的短名字 */
  name: string;
  /** 搜尋結果的標題（會再接「｜叉傑克 XJack」）；重要的字放前面，太長時後面會被搜尋結果截掉 */
  title: string;
  /** 搜尋結果、分享預覽的描述 */
  description: string;
  /** 列表頁的一句話 */
  blurb: string;
  /** 結構化資料的 featureList，也是 AI 摘要會引用的重點 */
  features: string[];
  /** 結構化資料的 applicationCategory（schema.org 建議用的值） */
  category: string;
  image: string;
  /** 上線日 */
  published: string;
  /** 最後一次改內容或功能的日期：網站地圖的 lastmod、結構化資料的 dateModified 都用這個，改了工具記得更新 */
  updated: string;
  /** 英文頁用（/en/tools/）；放在 updated 後面，astro.config.mjs 用正規表示式從 slug 讀到 updated，中間不能再出現 updated */
  en?: { name: string; title: string; description: string; blurb: string; features: string[] };
}

export const tools: Tool[] = [
  {
    slug: 'pdf-to-png',
    name: 'PDF 轉 PNG',
    title: 'PDF 轉圖片（PNG）線上免費轉檔：高解析、多頁一次下載',
    description:
      '免費 PDF 轉圖片工具：選一個 PDF，每一頁轉成一張高解析 PNG（預設 300 DPI，可選 600 DPI），多頁一次打包 ZIP 下載。手機、電腦都能用，檔案只在你的瀏覽器裡轉，不會上傳。',
    blurb: 'PDF 轉圖片，每一頁一張高解析 PNG，多頁一次打包下載。檔案不會上傳。',
    features: [
      'PDF 轉圖片：每一頁輸出一張 PNG',
      '解析度可選 150、300、600 DPI，預設 300 DPI',
      '多頁一次打包成 ZIP 下載，也能單張下載',
      '手機可以直接存到相簿',
      '支援有密碼的 PDF',
      '在瀏覽器裡轉檔，檔案不會上傳到任何伺服器',
      '免註冊、免安裝、沒有浮水印',
    ],
    category: 'MultimediaApplication',
    image: '/images/tools/pdf-to-png.jpg',
    published: '2026-11-28',
    updated: '2026-11-28',
    en: {
      name: 'PDF to PNG',
      title: 'PDF to PNG Converter: Free, High-Res, Every Page in One Download',
      description:
        'Free PDF to PNG converter: pick a PDF and every page becomes a high-resolution PNG (300 DPI by default, up to 600 DPI), with all pages bundled into one ZIP. Works on phones and computers. Your file is converted right in your browser and never uploaded.',
      blurb: 'Turn every page of a PDF into a high-res PNG and grab them all at once. Nothing gets uploaded.',
      features: [
        'PDF to images: every page becomes one PNG',
        'Choose 150, 300 or 600 DPI (300 DPI by default)',
        'Download every page at once as a ZIP, or one at a time',
        'Save straight to your photo library on a phone',
        'Works with password-protected PDFs',
        'Converts in your browser, so your file is never uploaded to any server',
        'No sign-up, no install, no watermark',
      ],
    },
  },
  {
    slug: 'clock',
    name: '搶票大時鐘',
    title: '線上大時鐘：中原標準時間（台灣時間）校時到 0.1 秒，搶票用',
    description:
      '搶票用的線上時鐘：顯示現在時間（中原標準時間、台灣時間 UTC+8），精準到 0.1 秒，告訴你手機或電腦快了還是慢了幾秒。演唱會、高鐵、熱門課程開賣前可以設倒數，支援全螢幕、螢幕不休眠。',
    blurb: '對準中原標準時間，看你的手機快幾秒，開賣前倒數。',
    features: [
      '顯示現在的中原標準時間（台灣時間 UTC+8），精準到 0.1 秒',
      '圓形時鐘＋數字時鐘，秒針平滑走動',
      '告訴你這台裝置的時鐘快或慢多少秒',
      '設定開賣時間，倒數到 0.1 秒，最後 10 秒變色提醒',
      '倒數時間可以做成網址分享給朋友',
      '全螢幕顯示、開著時螢幕不休眠',
      '手機、平板、電腦都能用，免安裝',
    ],
    category: 'UtilitiesApplication',
    image: '/images/tools/clock.jpg',
    published: '2026-11-28',
    updated: '2026-11-28',
    en: {
      name: 'Ticket Drop Clock',
      title: 'Online Clock with Seconds: Taiwan Time (UTC+8), Synced to 0.1s',
      description:
        "An online clock synced to Taiwan time (UTC+8), accurate to 0.1 seconds, that tells you how many seconds fast or slow your phone or computer is. Set a countdown before concert tickets, high-speed rail tickets or a popular class go on sale, go full screen, and the screen stays awake.",
      blurb: "Synced to Taiwan time. See how far off your phone is, then count down to the drop.",
      features: [
        'Shows the current Taiwan time (UTC+8), accurate to 0.1 seconds',
        'Analog and digital clock, with a smooth sweeping second hand',
        "Tells you how many seconds this device's clock is fast or slow",
        'Set the on-sale time and count down to 0.1 seconds, with a color change for the last 10 seconds',
        'Share the countdown with friends as a link',
        "Full-screen mode, and the screen stays awake while it's open",
        'Works on phones, tablets and computers, nothing to install',
      ],
    },
  },
  {
    // XJack 到處遠端工作，每到新地點要把 IPv4 加進伺服器白名單（2026-12-06 開的工具）
    slug: 'my-ip',
    name: '我的 IP',
    title: '我的 IP 是多少？查詢 IP 位址與位置，IPv4 一鍵複製',
    description:
      '免費查詢我的 IP：打開就顯示你現在的對外 IPv4 和 IPv6，一鍵複製貼到伺服器白名單（也能複製 /32 格式）。同時看 IP 所在位置、網路業者，檢查 VPN 有沒有生效、WebRTC 有沒有外洩真實 IP。',
    blurb: '打開就是你的 IPv4，一鍵複製貼白名單，順便看位置和 VPN 有沒有生效。',
    features: [
      '打開就顯示現在的對外 IPv4，有網路支援也顯示 IPv6',
      '一鍵複製 IP，或複製 /32 格式給雲端防火牆用',
      'IP 所在城市、網路業者（含 AS 編號）、時區，附地圖',
      'VPN 檢查：比對 IP 時區和裝置時區、測 WebRTC 有沒有外洩真實 IP',
      '這台裝置的瀏覽器、作業系統、螢幕、語言',
      '回到這頁或網路重新連上時自動重查，也能手動重新查詢',
      '不記錄 IP、免註冊、手機電腦都能用',
    ],
    category: 'UtilitiesApplication',
    image: '/images/tools/my-ip.jpg',
    published: '2026-12-06',
    updated: '2026-12-06',
    en: {
      name: 'What Is My IP',
      title: 'What Is My IP Address? IPv4 & IPv6, Location and ISP, One-Click Copy',
      description:
        "Free IP lookup: open the page to see your current public IPv4 and IPv6 address, and copy it into a server allowlist with one click (or copy it as /32). It also shows your IP's location and internet provider, and checks whether your VPN is working and whether WebRTC leaks your real IP.",
      blurb: 'Your IPv4 address right away, one click to copy for an allowlist, plus location and a VPN check.',
      features: [
        'Shows your current public IPv4 address, plus IPv6 if your network has it',
        'Copy the IP with one click, or copy it as /32 for cloud firewalls',
        "Your IP's city, internet provider (with AS number) and time zone, with a map",
        "VPN check: compares the IP's time zone with your device's and tests for WebRTC leaks",
        "This device's browser, operating system, screen and language",
        'Checks again automatically when you come back to the page or reconnect, or on demand',
        "Doesn't log your IP, no sign-up, works on phones and computers",
      ],
    },
  },
];

// 英文頁傳 lang 'en'，連到 /en/tools/...
export const toolUrl = (t: Tool, lang: Lang = 'zh') => localePath(lang, `/tools/${t.slug}/`);
export const getTool = (slug: string) => {
  const t = tools.find((x) => x.slug === slug);
  if (!t) throw new Error(`找不到小工具 ${slug}`);
  return t;
};
