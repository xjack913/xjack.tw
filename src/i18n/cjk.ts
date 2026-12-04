// 中日韓文字的判斷：英文頁檢查（scripts/check-i18n.mjs）、角色檔案的缺英文判斷、測試共用同一份。
// 範圍：漢字（含擴充 A，3400–9FFF）、相容漢字（F900–FAFF）、全形標點與符號（3000–303F、FF00–FFEF），
// 另加假名（3040–30FF）、注音（3100–312F）、韓文音節（AC00–D7AF）。
// 範圍一律寫成跳脫序列，不放中日韓字面值：相容漢字 U+F900 在存檔、複製或工具處理時可能被 Unicode 正規化成 U+8C48，
// 範圍就會變成 8C48–FAFF，把代理對（emoji）也算成中文（2026-12-04 全分支複審抓到）。tests/localize.test.ts 會檢查原始碼只有跳脫序列。
// 注意：本檔不得有無副檔名的 import，讓 Node 測試與 .mjs 腳本能直接執行。
export const CJK = /[\u3400-\u9fff\uf900-\ufaff\u3000-\u303f\uff00-\uffef\u3040-\u30ff\u3100-\u312f\uac00-\ud7af]/;

export const hasCjk = (s: string): boolean => CJK.test(s);
