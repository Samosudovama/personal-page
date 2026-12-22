// Адаптация новостей: поднимаем совпадения с интересами и новости,
// отмеченные «интересно», опускаем отмеченные «не интересно».
// К каждой новости добавляем причину — её видно в интерфейсе.

import type { NewsItem } from "../components/NewsTypes";

// Новость + объяснение, почему она стоит на этом месте.
export type AdaptedNews = NewsItem & { reason?: string };

// Приводим список строк к нижнему регистру и убираем лишние пробелы.
function normalize(list: Array<string>): Array<string> {
   return list
      .map(function (s) {
         return s.trim().toLowerCase();
      })
      .filter(Boolean);
}

export function matchesInterests(
   item: NewsItem,
   interests: Array<string>,
): boolean {
   if (!Array.isArray(item.tags)) return false;
   const norm = normalize(interests);
   return item.tags.some(function (t) {
      return norm.includes(t.toLowerCase());
   });
}

export function adaptNews(
   news: Array<NewsItem>,
   interests: Array<string>,
   favorites: Array<string>,
   disliked: Array<string>,
): Array<AdaptedNews> {
   const norm = normalize(interests);
   const top: Array<AdaptedNews> = [];
   const middle: Array<AdaptedNews> = [];
   const bottom: Array<AdaptedNews> = [];

   news.forEach(function (item) {
      // Копия новости + место для причины (не мутируем исходный массив).
      const adapted: AdaptedNews = { ...item };
      const isFav = favorites.includes(item.id);
      const isDis = disliked.includes(item.id);

      // Какие именно интересы совпали — пойдёт в причину.
      const matched = norm.filter(function (tag) {
         return (
            Array.isArray(item.tags) &&
            item.tags.some(function (t) {
               return t.toLowerCase() === tag;
            })
         );
      });

      if (isDis) {
         adapted.reason = "вы отметили «не интересно»";
         bottom.push(adapted);
      } else if (isFav || matched.length > 0) {
         const parts: Array<string> = [];
         if (matched.length > 0) {
            parts.push("совпадает с интересами: " + matched.join(", "));
         }
         if (isFav) {
            parts.push("вы отметили «интересно»");
         }
         adapted.reason = parts.join("; ");
         top.push(adapted);
      } else {
         middle.push(adapted);
      }
   });

   // Внутри групп сохраняем исходный порядок — sort() не нужен.
   return top.concat(middle, bottom);
}
