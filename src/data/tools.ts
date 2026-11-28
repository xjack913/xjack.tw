// 小工具：XJack 自己常用、做成網頁免費給大家用的工具（2026-11-28 XJack 開的區）。
// 列表頁、各工具頁的搜尋描述、結構化資料、llms.txt 都讀這裡。

export interface Tool {
  slug: string;
  /** 列表和麵包屑用的短名字 */
  name: string;
  /** 搜尋結果的標題（會再接「｜叉傑克 XJack」） */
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
}

export const tools: Tool[] = [
  {
    slug: 'pdf-to-png',
    name: 'PDF 轉 PNG',
    title: 'PDF 轉 PNG 線上免費轉檔（高解析、多頁一次下載）',
    description:
      '免費 PDF 轉 PNG 圖片：選一個 PDF，每一頁轉成一張高解析 PNG（預設 300 DPI，可選 600 DPI），多頁一次打包 ZIP 下載。檔案只在你的瀏覽器裡轉，不會上傳。',
    blurb: '每一頁轉成一張高解析 PNG，多頁一次打包下載。檔案不會上傳。',
    features: [
      '每一頁輸出一張 PNG',
      '解析度可選 150、300、600 DPI，預設 300 DPI',
      '多頁一次打包成 ZIP 下載，也能單張下載',
      '支援有密碼的 PDF',
      '在瀏覽器裡轉檔，檔案不會上傳到任何伺服器',
      '免註冊、免安裝、沒有浮水印',
    ],
    category: 'MultimediaApplication',
    image: '/images/tools/pdf-to-png.jpg',
  },
  {
    slug: 'clock',
    name: '搶票大時鐘',
    title: '線上大時鐘：台灣標準時間校時、精準到 0.1 秒（搶票用）',
    description:
      '搶票用的線上大時鐘：自動校正成台灣標準時間（UTC+8），精準到 0.1 秒，告訴你手機或電腦快了還是慢了幾秒。可設定開賣倒數、全螢幕、螢幕不休眠。',
    blurb: '自動對準台灣標準時間，看你的手機快幾秒，開賣前倒數。',
    features: [
      '自動校正成台灣標準時間（UTC+8），顯示到 0.1 秒',
      '告訴你這台裝置的時鐘快或慢多少秒',
      '設定開賣時間，倒數到 0.1 秒，最後 10 秒變色提醒',
      '倒數時間可以做成網址分享給朋友',
      '全螢幕顯示、開著時螢幕不休眠',
      '手機、平板、電腦都能用，免安裝',
    ],
    category: 'UtilitiesApplication',
    image: '/images/tools/clock.jpg',
  },
];

export const toolUrl = (t: Tool) => `/tools/${t.slug}/`;
export const getTool = (slug: string) => {
  const t = tools.find((x) => x.slug === slug);
  if (!t) throw new Error(`找不到小工具 ${slug}`);
  return t;
};
