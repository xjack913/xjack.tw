// 舊網址轉址表：astro.config.mjs 的 redirects 直接讀這裡，src/i18n/lang.ts 也讀，
// 讓「轉址頁沒有英文版」只有一份規則（2026-12-04 code review 第 5 項）。
// 注意：本檔不得有任何 import，讓 astro.config.mjs 與 Node 測試能直接載入。
export const REDIRECTS: Record<string, string> = {
  // 舊站（RQ 官網系統）的固定頁面網址，換網域後仍要能點得到；
  // 舊首頁 /web/xjack/index.html 是 public/web/xjack/index.html 的轉址頁
  '/web/xjack/home': '/',
  '/web/xjack/member': '/about/',
  '/web/xjack/contact': '/about/#contact',
  // 〈從開團到開公司〉下集原本在漫畫區，2026-11-02 改放冒險日誌；Google 已收過舊網址（2026-11-09 Search Console 回報 404）
  '/tongdad/260508': '/blog/fb-1453616180112935/',
};
