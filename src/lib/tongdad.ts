import { getCollection, type CollectionEntry } from 'astro:content';
import { getPosts } from './blog';
import type { Lang } from '../i18n/lang';

export type Comic = CollectionEntry<'tongdad'>;

// 英文介面的網址加 /en 前綴（漫畫本身照中文原文，英文單話頁 canonical 指回中文頁）
const prefix = (lang: Lang) => (lang === 'en' ? '/en' : '');

export const comicUrl = (comic: Comic, lang: Lang = 'zh') => `${prefix(lang)}/tongdad/${comic.id}/`;

/** 結構化資料裡「桐爸日記」這個連載的固定 @id：列表頁定義，每一話的 isPartOf 指回來 */
export const seriesId = (site: URL | undefined) => new URL('/tongdad/#series', site).href;

/** 新的在前；同一天照網址排，第二張（-2）在第一張前面 */
export async function getComics() {
  const comics = await getCollection('tongdad');
  return comics.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || b.id.localeCompare(a.id));
}

/** 連續閱讀用：舊的在前，最早的一篇是第 1 話。之後補收更早的漫畫，後面的話數會跟著往後移 */
export async function getEpisodes() {
  return (await getComics()).reverse().map((comic, i) => ({ comic, no: i + 1 }));
}

/** 連續閱讀頁裡某一話的位置 */
export const readUrl = (comic: Comic, lang: Lang = 'zh') => `${prefix(lang)}/tongdad/read/#${comic.id}`;

/** 單話頁的 getStaticPaths：中文 src/pages/tongdad/[slug].astro、英文 src/pages/en/tongdad/[slug].astro 共用 */
export async function comicPaths() {
  const comics = await getComics();
  const posts = await getPosts();
  return comics.map((comic, i) => ({
    params: { slug: comic.id },
    props: {
      comic,
      newer: comics[i - 1],
      older: comics[i + 1],
      // 同一篇貼文也收進冒險日誌的（長文），這裡只放開頭，全文連過去
      article: posts.find((p) => p.data.originalUrl === comic.data.originalUrl),
    },
  }));
}

/** 貼文文字切段：空行分段，段內的換行保留 */
export const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.split('\n').map((l) => l.trim()).filter(Boolean))
    .filter((p) => p.length);

/** 搜尋描述、RSS、llms.txt 用的摘要：貼文開頭 max 字，沒有文字就用標題 */
export function comicSummary(comic: Comic, max = 120) {
  const flat = paragraphs(comic.data.text).flat().join(' ');
  if (!flat) return `桐爸日記漫畫〈${comic.data.title}〉`;
  return [...flat].length > max ? `${[...flat].slice(0, max - 1).join('')}…` : flat;
}

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// 中文「2026 年 3 月」；英文「March 2026」
export const monthLabel = (d: Date, lang: Lang = 'zh') =>
  lang === 'en' ? `${MONTHS_EN[d.getMonth()]} ${d.getFullYear()}` : `${d.getFullYear()} 年 ${d.getMonth() + 1} 月`;
