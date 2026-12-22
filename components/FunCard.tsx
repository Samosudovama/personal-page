"use client";

import { useEffect, useState } from "react";
import { getZodiacSign } from "../lib/zodiac";
import { getDailyHoroscope } from "../lib/horoscope";
import { drawTarotCard, rollDice } from "../lib/fun";
import type { TarotCard } from "../lib/fun";
import { load } from "../lib/storage";
import type { Profile } from "../types";

const FACTS: string[] = [
   "Мёд не портится: археологи находили съедобный мёд возрастом в тысячи лет.",
   "Осьминоги имеют три сердца и голубую кровь.",
   "Банан — это ягода, а земляника — нет.",
   "Первый компьютерный баг был настоящим: мотылёк застрял в реле в 1947 году.",
   "Слово «алгоритм» произошло от имени математика аль-Хорезми.",
   "У улитки около 25 тысяч зубов — на языке-тёрке.",
   "Самая короткая война в истории длилась около 40 минут.",
   "Твои навыки фронтенда растут каждый день — это проверенный факт.",
];

export default function FunCard({ selectedDate }: { selectedDate: string }) {
   // Профиль нужен, чтобы вычислить знак зодиака.
   const [profile, setProfile] = useState<Profile | null>(null);

   // Три развлекательных результата — по одному состоянию на каждый.
   // null = «ещё не вытягивали»: показываем приглашение, а не пустоту.
   const [card, setCard] = useState<TarotCard | null>(null);
   const [dice, setDice] = useState<number | null>(null);
   const [fact, setFact] = useState<string | null>(null);

   // Читаем профиль с диска один раз при появлении карточки.
   useEffect(() => {
      setProfile(load<Profile | null>("profile", null));
   }, []);

   // Производные значения — считаются на лету, не хранятся:
   const sign = profile?.birthDate ? getZodiacSign(profile.birthDate) : null;
   // Гороскоп — функция от знака и ДНЯ: сменился день в календаре →
   // текст пересчитался сам, без единого useEffect. Точно как adaptNews.
   const horoscope = sign ? getDailyHoroscope(sign, selectedDate) : null;

   return (
      <section className="tile">
         <h2>Развлечения</h2>
         <small>Развлекательный элемент: не руководство к действию.</small>

         {/* Гороскоп на день — показывается сразу, без кнопки */}

         {sign && horoscope ? (
            <>
               <p className="fun-horoscope">
                  Гороскоп для <strong>{sign}</strong> на {selectedDate}:
               </p>
               <p className="fun-horoscope-text">
                  <strong>{horoscope}</strong>
               </p>
            </>
         ) : (
            <p>
               Заполните дату рождения в профиле — появится гороскоп на день.
            </p>
         )}

         <div className="fun-actions">
            {/* Таро: результат появляется только после нажатия */}
            <button onClick={() => setCard(drawTarotCard())}>
               Вытянуть карту Таро
            </button>
            {card && (
               <p className="fun-result">
                  <strong>{card.name}</strong> — {card.meaning}
               </p>
            )}

            {/* Кубик: то же самое */}
            <button onClick={() => setDice(rollDice())}>Бросить кубик</button>
            {dice !== null && (
               <p className="fun-result">
                  Выпало: <strong>{dice}</strong>
               </p>
            )}

            {/* Факт — как и было: случайный по клику */}
            <button
               onClick={() =>
                  setFact(FACTS[Math.floor(Math.random() * FACTS.length)])
               }
            >
               Ещё факт
            </button>
            {fact && <p className="fun-result">{fact}</p>}
         </div>
      </section>
   );
}
