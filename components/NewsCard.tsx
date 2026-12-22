"use client";

import { useEffect, useState } from "react";
import { load, save } from "../lib/storage";
import { adaptNews } from "../lib/adaptation";
import type { NewsItem } from "./NewsTypes";

const FAV_KEY = "news_favorites";
const DISLIKE_KEY = "news_disliked";

export default function NewsCard() {
   const [news, setNews] = useState<Array<NewsItem>>([]);
   const [interests, setInterests] = useState<Array<string>>([]);
   const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
   const [favorites, setFavorites] = useState<Array<string>>([]);
   const [disliked, setDisliked] = useState<Array<string>>([]);
   const [ready, setReady] = useState(false);

   // Читаем localStorage один раз при появлении карточки.
   useEffect(function onMount() {
      const profile = load<{
         birthDate: string;
         interests: Array<string>;
      } | null>("profile", null);
      if (profile && Array.isArray(profile.interests)) {
         setInterests(profile.interests);
      }
      const savedFav = load<Array<string>>(FAV_KEY, []);
      setFavorites(Array.isArray(savedFav) ? savedFav : []);
      const savedDis = load<Array<string>>(DISLIKE_KEY, []);
      setDisliked(Array.isArray(savedDis) ? savedDis : []);
      setReady(true);
   }, []);

   // Сохраняем отметки — только когда данные с диска уже прочитаны.
   useEffect(
      function persist() {
         if (!ready) return;
         save(FAV_KEY, favorites);
         save(DISLIKE_KEY, disliked);
      },
      [favorites, disliked, ready],
   );

   // Слушаем событие "profile-updated": ProfileCard отправляет его
   // после сохранения профиля. Так изменение интересов пересчитывает
   // подборку сразу, без перезагрузки страницы.
   useEffect(function onProfileChange() {
      const handler = function () {
         const profile = load<{
            interests: Array<string>;
         } | null>("profile", null);
         setInterests(
            profile && Array.isArray(profile.interests)
               ? profile.interests
               : [],
         );
      };
      window.addEventListener("profile-updated", handler);
      return function () {
         window.removeEventListener("profile-updated", handler);
      };
   }, []);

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
      // Взаимоисключающие отметки: отметили «интересно» — снимаем «не интересно».
      setDisliked(function (prev) {
         return prev.filter(function (d) {
            return d !== id;
         });
      });
   };

   const toggleDislike = function (id: string) {
      setDisliked(function (prev) {
         if (prev.includes(id)) {
            return prev.filter(function (d) {
               return d !== id;
            });
         }
         return prev.concat(id);
      });
      setFavorites(function (prev) {
         return prev.filter(function (f) {
            return f !== id;
         });
      });
   };

   // Сброс адаптации: убираем ВСЕ отметки — порядок и причины возвращаются
   // к исходным. Интересы в профиле не трогаем: это данные пользователя,
   // а не параметры адаптации.
   const resetAdaptation = function () {
      setFavorites([]);
      setDisliked([]);
   };

   const visibleNews = adaptNews(news, interests, favorites, disliked);
   const hasMarks = favorites.length > 0 || disliked.length > 0;

   return (
      <section className="tile">
         <h2>Новости</h2>
         <small>
            Демонстрационная подборка: новости вымышленные, для проверки логики.
         </small>

         {status === "loading" && (
            <p className="placeholder">Загружаем новости…</p>
         )}
         {status === "error" && (
            <p className="placeholder">Новостей нет — сервер не отвечает.</p>
         )}

         {status === "ok" && (
            <>
               {hasMarks && (
                  <button
                     type="button"
                     className="reset-btn"
                     onClick={resetAdaptation}
                  >
                     Сбросить адаптацию
                  </button>
               )}
               <ul className="news-list">
                  {visibleNews.map(function (item) {
                     const isFav = favorites.includes(item.id);
                     const isDis = disliked.includes(item.id);
                     const isDown = item.reason?.includes("не интересно");
                     return (
                        <li key={item.id} className="news-item">
                           <div className="news-head">
                              <span className="news-date">{item.date}</span>
                              <span>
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
                                 <button
                                    type="button"
                                    className="fav-btn"
                                    onClick={function () {
                                       toggleDislike(item.id);
                                    }}
                                    title={
                                       isDis
                                          ? "Убрать отметку"
                                          : "Отметить как не интересное"
                                    }
                                 >
                                    {isDis ? "👎" : "✋"}
                                 </button>
                              </span>
                           </div>
                           <div className="news-title">
                              {item.title}
                              {!isDown && item.reason && (
                                 <span className="news-badge"> для вас</span>
                              )}
                           </div>
                           <p className="news-text">{item.text}</p>
                           {item.reason && (
                              <small className="news-reason">
                                 {isDown ? "↓ " : "↑ "}
                                 {item.reason}
                              </small>
                           )}
                        </li>
                     );
                  })}
               </ul>
            </>
         )}
      </section>
   );
}
