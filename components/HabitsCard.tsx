"use client";

import { useEffect, useState } from "react";
import { load, save } from "../lib/storage";

const STORAGE_KEY = "habits_by_date";

type Habit = { id: string; text: string; done: boolean };
type HabitsByDate = Record<string, Array<Habit>>;

const EMPTY_HABITS: Array<Habit> = Array.of();

export default function HabitsCard({ currentDate }: { currentDate?: string }) {
   const [habits, setHabits] = useState<Array<Habit>>(EMPTY_HABITS);
   const [ready, setReady] = useState(false);

   useEffect(() => {
      if (!currentDate) {
         setHabits(EMPTY_HABITS);
         setReady(true);
         return;
      }
      const allData = load<HabitsByDate>(STORAGE_KEY, {});
      const dayList = allData[currentDate];
      setHabits(Array.isArray(dayList) ? dayList : EMPTY_HABITS);
      setReady(true);
   }, [currentDate]);

   useEffect(() => {
      if (!ready || !currentDate) return;
      const allData = load<HabitsByDate>(STORAGE_KEY, {});
      allData[currentDate] = habits;
      save(STORAGE_KEY, allData);
   }, [habits, currentDate, ready]);

   const toggleHabit = (id: string) => {
      setHabits((prev) =>
         prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h)),
      );
   };

   const addHabit = () => {
      if (!currentDate) return;
      const newHabit: Habit = {
         id: crypto.randomUUID(),
         text: "Новая привычка",
         done: false,
      };
      setHabits((prev) => prev.concat(newHabit));
   };

   const renameHabit = (id: string, text: string) => {
      setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, text } : h)));
   };

   const removeHabit = (id: string) => {
      setHabits((prev) => prev.filter((h) => h.id !== id));
   };

   const doneCount = habits.filter((h) => h.done).length;
   const totalCount = habits.length;
   const percent =
      totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

   const allDone = totalCount > 0 && doneCount === totalCount;

   const dateLabel = currentDate
      ? "Для даты: " + new Date(currentDate).toLocaleDateString("ru-RU")
      : "Выберите дату в календаре";

   return (
      <section className="tile">
         <h2>Привычки</h2>
         <p style={{ fontSize: "13px", color: "#888", marginBottom: "8px" }}>
            {dateLabel}
         </p>

         {currentDate && totalCount > 0 && (
            <div className="habit-stats">
               <div className="habit-stats-text">
                  {allDone ? "🎉 Всё выполнено! " : ""}Выполнено {doneCount} из{" "}
                  {totalCount}
               </div>
               <div className="habit-progress">
                  <div
                     className="habit-progress-fill"
                     style={{ width: percent + "%" }}
                  />
               </div>
            </div>
         )}

         <button
            type="button"
            onClick={addHabit}
            className="add-btn"
            disabled={!currentDate}
         >
            + Добавить привычку
         </button>
         <ul style={{ listStyle: "none", padding: 0, marginTop: "12px" }}>
            {!currentDate ? (
               <li className="placeholder">
                  Сначала выберите дату в календаре
               </li>
            ) : habits.length === 0 ? (
               <li className="placeholder">
                  Привычек на этот день нет — добавьте первую!
               </li>
            ) : (
               habits.map((habit) => (
                  <li
                     key={habit.id}
                     style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "8px",
                     }}
                  >
                     <input
                        type="checkbox"
                        checked={habit.done}
                        onChange={() => toggleHabit(habit.id)}
                        style={{ cursor: "pointer" }}
                     />
                     <input
                        type="text"
                        value={habit.text}
                        onChange={(e) => renameHabit(habit.id, e.target.value)}
                        className="habit-text"
                        style={{
                           flex: 1,
                           border: "1px solid #d8d4cc",
                           borderRadius: "6px",
                           padding: "6px 8px",
                           fontSize: "14px",
                           color: habit.done ? "#a09a90" : "#2b2b2b",
                           textDecoration: habit.done ? "line-through" : "none",
                        }}
                     />
                     <button
                        type="button"
                        onClick={() => removeHabit(habit.id)}
                        className="remove-btn"
                        title="Удалить привычку"
                     >
                        ✕
                     </button>
                  </li>
               ))
            )}
         </ul>
      </section>
   );
}
