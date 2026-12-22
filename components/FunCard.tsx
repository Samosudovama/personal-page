"use client";

import { useEffect, useState } from "react";
import { load } from "../lib/storage";
import { getZodiacSign } from "../lib/zodiac";
import type { Profile } from "../types";

const FACTS = [
   "Мёд не портится: археологи находили съедобный мёд возрастом в тысячи лет.",
   "Осьминоги имеют три сердца и голубую кровь.",
   "Банан — это ягода, а земляника — нет.",
   "Первый компьютерный баг был настоящим: мотылёк застрял в реле в 1947 году.",
   "Слово «алгоритм» произошло от имени математика аль-Хорезми.",
   "У улитки около 25 тысяч зубов — на языке-тёрке.",
   "Самая короткая война в истории длилась около 40 минут.",
   "Твои навыки фронтенда растут каждый день — это проверенный факт.",
];

const HOROSCOPE = [
   "Сегодня звёзды советуют делать по чуть-чуть: маленький шаг — и день уже удался.",
   "Вас ждёт приятная неожиданность. Возможно, она уже стоит у двери с тортом.",
   "Отличный день, чтобы похвалить себя. Да-да, прямо сейчас.",
   "Энергия сегодня щедрая: потратьте её на то, что по-настоящему радует.",
   "Кто-то сегодня будет рад вас видеть. Может, даже ваш код. Он наконец заработал.",
   "Сегодня всё складывается легче, чем кажется утром. Доверяйте течению.",
   "Звёзды рекомендуют чай и хорошее настроение. Совместимо и очень эффективно.",
   "Удача любит настойчивых — а вы именно такие. Дальше будет только интереснее.",
];

export default function FunCard() {
   const [fact, setFact] = useState("");
   const [horoscope, setHoroscope] = useState("");
   const [sign, setSign] = useState("");

   useEffect(function () {
      const profile = load<Profile | null>("profile", null);
      if (profile && profile.birthDate) {
         setSign(getZodiacSign(profile.birthDate));
      }
   }, []);

   const pickFact = () => {
      const randomIndex = Math.floor(Math.random() * FACTS.length);
      setFact(FACTS[randomIndex]);
   };

   const pickHoroscope = () => {
      const randomIndex = Math.floor(Math.random() * HOROSCOPE.length);
      setHoroscope(HOROSCOPE[randomIndex]);
   };

   return (
      <section className="tile">
         <h2>Развлечения</h2>

         <div className="fun-block">
            <div className="fun-title">Случайный факт</div>
            <p className="fun-text">
               {fact || "Нажмите кнопку — узнаете что-то новое."}
            </p>
            <button type="button" className="add-btn" onClick={pickFact}>
               Ещё факт
            </button>
         </div>

         <div className="fun-block">
            <div className="fun-title">
               Гороскоп{sign ? " (" + sign + ")" : ""}
            </div>
            <p className="fun-text">
               {horoscope || "Нажмите кнопку — и получите только хорошее."}
            </p>
            <button type="button" className="add-btn" onClick={pickHoroscope}>
               Узнать гороскоп
            </button>
         </div>
      </section>
   );
}
