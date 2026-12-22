// здесь - новости адаптируются к тегам разделе интересы ( новости по тегам - поднимаются наверх )
import type { NewsItem } from "../components/NewsTypes";

export function matchesInterests(
   item: NewsItem,
   interests: Array<string>,
): boolean {
   if (!Array.isArray(item.tags)) return false;
   const norm = interests
      .map(function (s) {
         return s.trim().toLowerCase();
      })
      .filter(Boolean);
   return item.tags.some(function (t) {
      return norm.includes(t.toLowerCase());
   });
}

export function adaptNews(
   news: Array<NewsItem>,
   interests: Array<string>,
): Array<NewsItem> {
   if (!interests || interests.length === 0) return news;
   const matching = news.filter(function (item) {
      return matchesInterests(item, interests);
   });
   const rest = news.filter(function (item) {
      return !matchesInterests(item, interests);
   });
   return matching.concat(rest);
}
