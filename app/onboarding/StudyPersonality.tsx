"use client";
import { motion, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { getStudyPersonality, type Answers } from "./studyPersonalityConfig";

type Props = {
   answers: Answers;
   name: string;
   animations: Record<string, React.ReactNode>;
   onContinue: () => void;
};

const container: Variants = {
   hidden: {
      opacity: 0
   },
   visible: {
      opacity: 1,
      transition: {
         staggerChildren: 0.15
      }
   }
};

const item: Variants = {
   hidden: { opacity: 0, y: 20 },
   visible: {
      opacity: 1, y: 0,
      transition: { duration: 0.4, ease: "easeOut"}
   }
};

export function StudyPersonality({ answers, name, animations, onContinue }: Props) {
   const personality = getStudyPersonality(answers, name);

   return (
      <motion.div
         variants={container}
         initial="hidden"
         animate="visible"
         className="study-personality"
      >
         <motion.div variants={item} className="text-s bold-600 text-center">
            🧬 YOUR STUDY DNA
         </motion.div>

         <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
               type: "spring",
               stiffness: 180,
               damping: 12
            }}
            className="box full dfb justify-center"
         >
            {animations[personality.animation]}
         </motion.div>

         <motion.div variants={item} className="text-xl bold-700 text-center accent-color-gradient-dark-text">
            You're {personality.title} {personality.emoji}
         </motion.div>

         <motion.div variants={item} className="personality-traits">
            {personality.traits.map(trait => (
               <span
                  key={trait}
                  style={{
                     background: personality.background,
                     color: personality.color
                  }}
               >
                  {trait}
               </span>
            ))}
         </motion.div>

         <motion.div variants={item} className="text-xs text-center">
            <strong>{personality.goalMessage}</strong>
            {" "}
            {personality.description}
            {" "}
            {personality.solution}
         </motion.div>

         {personality.days > 0 && personality.minutes > 0 && (
            <motion.div variants={item} className="box full dfb column gap-10">
               <div className="text-m bold-700">Your study commitment</div>
               <div className="personality-stats">
                  <div>
                     <span>📅</span>
                     <strong>{personality.days}</strong>
                     <small>Days a week</small>
                  </div>

                  <div>
                     <span>⏱️</span>
                     <strong>
                        {personality.minutes}
                        {personality.minutes === 180 ? "+" : ""}
                     </strong>
                     <small>Mins per session</small>
                  </div>

                  <div>
                     <span>📚</span>
                     <strong>
                        {personality.monthlyHours}
                        {personality.minutes === 180 ? "+" : ""}
                     </strong>
                     <small>Hours in 4 weeks</small>
                  </div>
               </div>
            </motion.div>
         )}

         <motion.div variants={item} className="box full dfb column gap-10">
            <div className="text-m bold-700">How Grxnd will help you</div>
            {personality.features.map(feature => (
               <motion.div
                  key={feature.title}
                  variants={item}
                  className="personality-feature"
               >
                  <div className="personality-feature-icon">{feature.emoji}</div>
                  <div className="dfb column gap-05">
                     <div className="text-s bold-600">{feature.title}</div>
                     <div className="text-xxs">{feature.description}</div>
                  </div>
               </motion.div>
            ))}
         </motion.div>

         <motion.div variants={item} className="text-xxs personality-message">
            💙 <strong>{personality.firstName},</strong>{" "}
            {personality.encouragement}
         </motion.div>

         <motion.div variants={item} className="box full">
            <button
               className="s full radius-30 pd-15 accent-hover"
               onClick={onContinue}
            >
               {personality.buttonLabel} <ArrowRight size={20} />
            </button>
         </motion.div>
      </motion.div>
   );
}