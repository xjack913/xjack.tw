import { person } from '../data/site';
import { type Tool, toolUrl } from '../data/tools';

export interface Faq {
  q: string;
  a: string;
}

// 小工具頁的結構化資料：WebApplication（免費、免安裝）＋麵包屑＋常見問題。
// 常見問題的文字跟畫面上的一模一樣，AI 摘要和搜尋引擎引用時才不會對不上。
export function toolJsonLd(tool: Tool, site: URL | undefined, faq: Faq[]) {
  const abs = (path: string) => new URL(path, site).href;
  const url = abs(toolUrl(tool));
  return [
    {
      '@type': 'WebApplication',
      '@id': `${url}#app`,
      name: tool.name,
      alternateName: tool.title,
      description: tool.description,
      url,
      image: abs(tool.image),
      applicationCategory: tool.category,
      operatingSystem: 'Windows, macOS, iOS, Android, ChromeOS（任何新版瀏覽器）',
      browserRequirements: '需要啟用 JavaScript',
      inLanguage: 'zh-Hant-TW',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'TWD' },
      featureList: tool.features,
      datePublished: tool.published,
      dateModified: tool.updated,
      author: { '@id': abs('/#person') },
      publisher: { '@id': abs('/#person') },
      isPartOf: { '@id': abs('/#website') },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: `${person.name} ${person.nameEn}`, item: abs('/') },
        { '@type': 'ListItem', position: 2, name: '小工具', item: abs('/tools/') },
        { '@type': 'ListItem', position: 3, name: tool.name, item: url },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];
}
