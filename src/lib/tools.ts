import { person } from '../data/site';
import { type Tool, toolUrl } from '../data/tools';
import { localePath, type Lang } from '../i18n/lang';
import { pick } from '../i18n/localize';

export interface Faq {
  q: string;
  a: string;
}

// 小工具的文字依語言取：英文缺值時退回中文（pick 的規則），features 是陣列另外處理
export function toolText(tool: Tool, lang: Lang) {
  const en = lang === 'en';
  return {
    name: pick(tool, 'name', lang),
    title: pick(tool, 'title', lang).value,
    description: pick(tool, 'description', lang).value,
    blurb: pick(tool, 'blurb', lang),
    features: en && tool.en?.features?.length ? tool.en.features : tool.features,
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
      featureList: text.features,
      datePublished: tool.published,
      dateModified: tool.updated,
      author: { '@id': abs('/#person') },
      publisher: { '@id': abs('/#person') },
      isPartOf: { '@id': abs('/#website') },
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
