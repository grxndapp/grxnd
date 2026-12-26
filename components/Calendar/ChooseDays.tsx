'use client'
import styles from "./ChooseDays.module.css"
import { useEffect, useState } from "react";

type ChooseDaysProps = {
   onSelect: (selectedDays: string[]) => void;
   /** Days already chosen, such as ["mon", "wed"]. */
   defaultDays?: string[];
}

export default function ChooseDays ({ onSelect, defaultDays = [] }: ChooseDaysProps) {
   const days = [ 'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat' ]
   const daysShorthand = days.map(day => day.toUpperCase());
   const [selectedDays, setSelectedDays] = useState<string[]>(defaultDays);

   function checkSelected (day: string) {
      if (!daysShorthand.includes(day)) return false;
      return selectedDays.includes(day.toLowerCase());
   }

   function handleToggleDay (day: string) {
      if (!daysShorthand.includes(day)) return false;
      setSelectedDays(prev => {
         if (prev.includes(day.toLowerCase())) {
            return prev.filter(d => d !== day.toLowerCase());
         } else {
            return [ ...prev, day.toLowerCase() ];
         }
      })
   }

   useEffect(() => {
      onSelect(selectedDays);
   }, [selectedDays])

   return (
      <div className="box full dfb wrap gap-10 justify-center">
         {daysShorthand.map((day, index) => (
            <div 
               key={index} 
               className={checkSelected(day) ? styles.dayChoiceSelected : styles.dayChoice}
               onClick={() => handleToggleDay(day)}
            >{day}</div>
         ))}
      </div>
   )
}
