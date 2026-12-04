// 注意：本檔與它 import 的 src/data/site.ts、src/data/tools.ts 都寫明 .ts 副檔名，讓 Node 測試（tests/tools.test.ts）能直接執行。
import { person } from '../data/site.ts';
import { type Tool, toolUrl } from '../data/tools.ts';
import { localePath, type Lang } from '../i18n/lang.ts';
import { pick, type Localized } from '../i18n/localize.ts';

export interface Faq {
  q: string;
  a: string;
}

// 英文缺值時 <title>、meta description 用的代稱：這兩處不能包 lang，所以不得含中文（2026-12-04 code review 第 2 項）
export const TOOL_TITLE_MISSING_EN = 'Free Online Tool';
export const TOOL_DESCRIPTION_MISSING_EN = 'A free online tool by XJack Hsu. This page is not fully translated into English yet.';

// 小工具的文字依語言取。
// 畫面上的文字（name、blurb、features）回 Localized：英文缺值時退回中文並標 fallback，交給 Tx 包 lang 與 data-missing-en；
// <title>、meta 用的 title、description 回字串：英文缺值時用上面不含中文的代稱，建置照樣通過，I18N_STRICT=1 才從畫面上的標記報缺漏。
export function toolText(tool: Tool, lang: Lang) {
  const en = lang === 'en';
  const title = pick(tool, 'title', lang);
  const description = pick(tool, 'description', lang);
  const enFeatures = (tool.en?.features ?? []).filter((f) => typeof f === 'string' && f.trim() !== '');
  const features: Localized[] =
    en && enFeatures.length
      ? enFeatures.map((value) => ({ value, fallback: false }))
      : tool.features.map((value) => ({ value, fallback: en }));
  return {
    name: pick(tool, 'name', lang),
    title: title.fallback ? TOOL_TITLE_MISSING_EN : title.value,
    description: description.fallback ? TOOL_DESCRIPTION_MISSING_EN : description.value,
    blurb: pick(tool, 'blurb', lang),
    features,
  };
}

// 小工具頁的結構化資料：WebApplication（免費、免安裝）＋麵包屑＋常見問題。
// 常見問題的文字跟畫面上的一模一樣，AI 摘要和搜尋引擎引用時才不會對不上。
// 英文頁（lang 'en'）：名稱、描述、常見問題用英文，inLanguage 'en'，網址指 /en/tools/...
export function toolJsonLd(tool: Tool, site: URL | undefined, faq: Faq[], lang: Lang = 'zh') {
  const en = lang === 'en';
  const abs = (path: string) => new URL(path, site).href;
  const url = abs(toolUrl(tool, lang));
  const text = toolText(tool, lang);
  return [
    {
      '@type': 'WebApplication',
      '@id': `${url}#app`,
      name: text.name.value,
      alternateName: text.title,
      description: text.description,
      url,
      image: abs(tool.image),
      applicationCategory: tool.category,
      operatingSystem: en
        ? 'Windows, macOS, iOS, Android, ChromeOS (any modern browser)'
        : 'Windows, macOS, iOS, Android, ChromeOS（任何新版瀏覽器）',
      browserRequirements: en ? 'Requires JavaScript' : '需要啟用 JavaScript',
      inLanguage: en ? 'en' : 'zh-Hant-TW',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'TWD' },
      // 英文缺 features 時不放中文進英文頁的結構化資料，整個欄位省略
      ...(text.features.some((f) => !f.fallback) ? { featureList: text.features.filter((f) => !f.fallback).map((f) => f.value) } : {}),
      datePublished: tool.published,
      dateModified: tool.updated,
      author: { '@id': abs('/#person') },
      publisher: { '@id': abs('/#person') },
      isPartOf: { '@id': abs(en ? '/en/#website' : '/#website') },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: en ? person.nameEn : `${person.name} ${person.nameEn}`,
          item: abs(localePath(lang, '/')),
        },
        { '@type': 'ListItem', position: 2, name: en ? 'Tools' : '小工具', item: abs(localePath(lang, '/tools/')) },
        { '@type': 'ListItem', position: 3, name: text.name.value, item: url },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      ...(en ? { inLanguage: 'en' } : {}),
      mainEntity: faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];
}
