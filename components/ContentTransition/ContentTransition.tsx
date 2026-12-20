'use client'
import { AnimatePresence, motion } from "framer-motion"

type ContentTransitionProps = {
   triggerKey: any;
   type: "fade" | "swipe" | "blur";
   children: React.ReactNode;
   duration?: number;
}

export default function ContentTransition ({ triggerKey, children, duration, type }: ContentTransitionProps) {
   const transitionsTypes: Record<ContentTransitionProps['type'], any> = {
      "fade": {
         initial: { opacity: 0 },
         animate: { opacity: 1 },
         exit: { opacity: 0 },
         transition: { duration: duration ?? 0.4, ease: [0.22, 1, 0.36, 1] },
      },
      "swipe": {
         initial: { opacity: 0, x: 50 },
         animate: { opacity: 1, x: 0 },
         exit: { opacity: 0, x: -50 },
         transition: { duration: duration ?? 0.4, ease: [0.22, 1, 0.36, 1] },
      },
      "blur": {
         initial: { backdropFilter: "16px" },
         animate: { backdropFilter: "0px" },
         exit: { backdropFilter: "16px" },
         transition: { duration: duration ?? 0.4, ease: [0.22, 1, 0.36, 1] },
      },
   }


   return (
      <AnimatePresence mode="wait" initial={false}>
         <motion.div key={triggerKey} className="box full" {...transitionsTypes[type]}>
            {children}
         </motion.div>
      </AnimatePresence>
   )
}
