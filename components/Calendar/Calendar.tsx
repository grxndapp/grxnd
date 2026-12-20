"use client";
import styles from "./Calendar.module.css";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const dateLabel = new Intl.DateTimeFormat("en-GB", { dateStyle: "full" });

type CalendarProps = {
   onSelect?: (date: Date) => void;
};

export default function Calendar({ onSelect }: CalendarProps) {
   const [month, setMonth] = useState<Date | null>(null);
   const [selected, setSelected] = useState<Date | null>(null);

   // Start in the visitor's local month, including when the server is in another timezone.
   useEffect(() => {
      const now = new Date();
      setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
   }, []);

   if (!month) return null;

   const year = month.getFullYear();
   const monthIndex = month.getMonth();
   const offset = (month.getDay() + 6) % 7;
   const days = new Date(year, monthIndex + 1, 0).getDate();
   const today = new Date().toDateString();

   return (
      <section className={styles.calendar} aria-label="Calendar">
         <header className={styles.header}>
            <button type="button" aria-label="Previous month" onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}>
               <ChevronLeft size={22} />
            </button>
            <strong aria-live="polite" className="text-s full text-center">{monthLabel.format(month)}</strong>
            <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}>
               <ChevronRight size={22} />
            </button>
         </header>
         <div className={styles.grid}>
            {weekdays.map(day => <span key={day} className={styles.weekday}>{day}</span>)}
            {Array.from({ length: days }, (_, index) => {
               const date = new Date(year, monthIndex, index + 1);
               return (
                  <button
                     key={index}
                     type="button"
                     className={styles.day}
                     style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}
                     aria-label={dateLabel.format(date)}
                     aria-current={date.toDateString() === today ? "date" : undefined}
                     aria-pressed={date.getTime() === selected?.getTime()}
                     onClick={() => {
                        setSelected(date);
                        onSelect?.(new Date(date.getTime()));
                     }}
                  >
                  {index + 1}
                  </button>
               );
            })}
         </div>
      </section>
   );
}
