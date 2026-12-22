"use client";

import { useEffect, useState } from "react";
import { getAge, getZodiacSign } from "../lib/zodiac";
import { load, save } from "../lib/storage";
import type { Profile } from "../types";

const STORAGE_KEY = "profile";

function parseInterests(raw: string): string[] {
   return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
}

export default function ProfileCard() {
   const [birthDate, setBirthDate] = useState("");
   const [interests, setInterests] = useState("");
   const [ready, setReady] = useState(false);

   useEffect(() => {
      const saved = load<Profile | null>(STORAGE_KEY, null);
      if (saved) {
         setBirthDate(saved.birthDate);
         setInterests(saved.interests.join(", "));
      }
      setReady(true);
   }, []);

   useEffect(() => {
      if (!ready) return;
      save(STORAGE_KEY, {
         birthDate,
         interests: parseInterests(interests),
      });
      window.dispatchEvent(new Event("profile-updated"));
      // dispatchEvent — это перечитывание localStorage в NewsCard.
      // Объём там крошечный, на демо это невидимо.
      // Но на собеседовании, если спросят «а что будет при частых изменениях?»,
      //  можно блеснуть: «в идеале событие debounce’ится
      //  — например, через setTimeout, чтобы пересчёт не дёргался на каждую букву.

      // dispatchEvent стоит сразу после save
      // — то есть сначала данные записываются в localStorage,
      //  и только потом «кричим по громкой связи».
      //  Порядок важен: если бы событие ушло раньше записи,
      //   NewsCard перечитал(а) бы ещё старые данные.
   }, [birthDate, interests, ready]);

   const age = birthDate ? getAge(birthDate) : null;
   const sign = birthDate ? getZodiacSign(birthDate) : null;

   return (
      <section className="tile">
         <h2>Профиль</h2>
         <label className="field">
            Дата рождения:
            <input
               type="date"
               value={birthDate}
               onChange={(e) => setBirthDate(e.target.value)}
            />
         </label>
         {age !== null && (
            <p>
               Возраст: <strong>{age}</strong>, знак зодиака:{" "}
               <strong>{sign}</strong>
            </p>
         )}
         <label className="field">
            Интересы (через запятую):
            <input
               type="text"
               placeholder="космос, кулинария, frontend"
               value={interests}
               onChange={(e) => setInterests(e.target.value)}
            />
         </label>
      </section>
   );
}
