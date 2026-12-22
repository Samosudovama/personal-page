"use client";

import { useEffect, useState } from "react";

function todayISO(): string {
   const now = new Date();
   const m = String(now.getMonth() + 1).padStart(2, "0");
   const d = String(now.getDate()).padStart(2, "0");
   return now.getFullYear() + "-" + m + "-" + d;
}

export default function CalendarCard({
   onDateChange,
}: {
   onDateChange?: (date: string) => void;
}) {
   const [selectedDate, setSelectedDate] = useState("");
   const [ready, setReady] = useState(false);

   useEffect(() => {
      const today = todayISO();
      setSelectedDate(today);
      setReady(true);
      if (onDateChange) onDateChange(today);
   }, [onDateChange]);

   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setSelectedDate(val);
      if (onDateChange) onDateChange(val);
   };

   let formatted = "";
   if (selectedDate) {
      const dateObj = new Date(selectedDate);
      formatted = dateObj.toLocaleDateString("ru-RU", {
         day: "numeric",
         month: "long",
         year: "numeric",
      });
   }

   return (
      <section className="tile">
         <h2>Календарь</h2>
         <label className="field">
            Выберите день:
            <input type="date" value={selectedDate} onChange={handleChange} />
         </label>
         {ready && selectedDate && (
            <p>
               Выбрано: <strong>{formatted}</strong>
            </p>
         )}
         <p
            className="placeholder"
            style={{ fontSize: "12px", marginTop: "8px" }}
         >
            Отметки привычек привязываются к выбранному дню
         </p>
      </section>
   );
}
