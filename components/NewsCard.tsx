"use client";

import { useEffect, useState } from "react";
import { load, save } from "../lib/storage";
import { adaptNews, matchesInterests } from "../lib/adaptation";
import type { NewsItem } from "./NewsTypes";

const FAV_KEY = "news_favorites";

export default function NewsCard() {
   const [news, setNews] = useState<Array<NewsItem>>([]);
   const [interests, setInterests] = useState<Array<string>>([]);
   const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
   const [favorites, setFavorites] = useState<Array<string>>([]);
   const [ready, setReady] = useState(false);

   useEffect(function onMount() {
      const profile = load<{
         birthDate: string;
         interests: Array<string>;
      } | null>("profile", null);
      if (profile && Array.isArray(profile.interests)) {
         setInterests(profile.interests);
      }
      const saved = load<Array<string>>(FAV_KEY, []);
      setFavorites(Array.isArray(saved) ? saved : []);
      setReady(true);
   }, []);

   useEffect(
      function persist() {
         if (!ready) return;
         save(FAV_KEY, favorites);
      },
      [favorites, ready],
   );

   useEffect(function fetchNews() {
      fetch("/api/news")
         .then(function (res) {
            if (!res.ok) throw new Error("bad response");
            return res.json();
         })
         .then(function (data: { items: Array<NewsItem> }) {
            setNews(Array.isArray(data.items) ? data.items : []);
            setStatus("ok");
         })
         .catch(function () {
            setStatus("error");
         });
   }, []);

   const toggleFavorite = function (id: string) {
      setFavorites(function (prev) {
         if (prev.includes(id)) {
            return prev.filter(function (f) {
               return f !== id;
            });
         }
         return prev.concat(id);
      });
   };

   const visibleNews = adaptNews(news, interests);

   return (
      <section className="tile">
         <h2>Новости</h2>

         {status === "loading" && (
            <p className="placeholder">Загружаем новости…</p>
         )}
         {status === "error" && (
            <p className="placeholder">Новостей нет — сервер не отвечает.</p>
         )}

         {status === "ok" && (
            <ul className="news-list">
               {visibleNews.map(function (item) {
                  const isFav = favorites.includes(item.id);
                  const forYou =
                     interests.length > 0 && matchesInterests(item, interests);
                  return (
                     <li key={item.id} className="news-item">
                        <div className="news-head">
                           <span className="news-date">{item.date}</span>
                           <button
                              type="button"
                              className="fav-btn"
                              onClick={function () {
                                 toggleFavorite(item.id);
                              }}
                              title={
                                 isFav
                                    ? "Убрать отметку"
                                    : "Отметить как интересное"
                              }
                           >
                              {isFav ? "★" : "☆"}
                           </button>
                        </div>
                        <div className="news-title">
                           {item.title}
                           {forYou && (
                              <span className="news-badge"> для вас</span>
                           )}
                        </div>
                        <p className="news-text">{item.text}</p>
                     </li>
                  );
               })}
            </ul>
         )}
      </section>
   );
}
