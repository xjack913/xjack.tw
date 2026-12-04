// 中日韓文字的判斷：英文頁檢查（scripts/check-i18n.mjs）、角色檔案的缺英文判斷、測試共用同一份。
// 範圍：漢字（含擴充 A）、相容漢字、全形標點與符號（3000–303F、FF00–FFEF），另加假名（3040–30FF）、注音（3100–312F）、韓文音節（AC00–D7AF）。
// 注意：本檔不得有無副檔名的 import，讓 Node 測試與 .mjs 腳本能直接執行。
export const CJK = /[㐀-鿿豈-﫿　-〿＀-￯぀-ヿ㄀-ㄯ가-힯]/;

export const hasCjk = (s: string): boolean => CJK.test(s);
