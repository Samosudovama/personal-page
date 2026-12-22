"use client";

import { useState } from "react";
import ProfileCard from "../components/ProfileCard";
import CalendarCard from "../components/CalendarCard";
import HabitsCard from "../components/HabitsCard";
import NewsCard from "../components/NewsCard";
import FunCard from "../components/FunCard";

export default function Home() {
   const [currentDate, setCurrentDate] = useState<string>("");

   return (
      <main>
         <h1>Мой личный кабинет</h1>
         <div className="tiles">
            <ProfileCard />
            <CalendarCard onDateChange={setCurrentDate} />
            <HabitsCard currentDate={currentDate} />
            <NewsCard />
            <FunCard selectedDate={currentDate} />
         </div>
      </main>
   );
}
