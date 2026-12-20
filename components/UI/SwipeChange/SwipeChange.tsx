"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./SwipeChange.module.css";

type Direction = "up" | "down" | "left" | "right";

export type SwipeChangeProps = {
   /** Change this key to trigger a swipe. Numeric keys determine automatic direction. */
   itemKey: string | number;
   children: ReactNode;
   direction?: Direction | "auto";
   /** Animation duration in milliseconds. */
   duration?: number;
   /** Blur radius in pixels. Set to zero to disable. */
   blur?: number;
   className?: string;
};

function offset(direction: Direction, entering: boolean) {
   const sign = direction === "up" || direction === "left" ? 1 : -1;
   const distance = (entering ? sign : -sign) * 100 + "%";
   const vertical = direction === "up" || direction === "down";
   return { x: vertical ? "0%" : distance, y: vertical ? distance : "0%" };
}

export default function SwipeChange({ itemKey, children, direction = "auto", duration = 300, blur = 3, className }: SwipeChangeProps) {
   const reduced = useReducedMotion();
   const previous = useRef(itemKey);
   const lastDirection = useRef<Direction>("up");
   const from = previous.current;
   const auto = itemKey === from ? lastDirection.current
      : typeof from === "number" && typeof itemKey === "number" && itemKey < from
         ? "down" : "up";
   const swipe = direction === "auto" ? auto : direction;

   useLayoutEffect(() => {
      previous.current = itemKey;
      lastDirection.current = swipe;
   }, [itemKey, swipe]);

   const hidden = { opacity: 0, filter: "blur(" + Math.max(0, blur) + "px)" };
   const key = typeof itemKey + "-" + itemKey;

   return (
      <span className={[styles.window, className].filter(Boolean).join(" ")}>
         {reduced || duration <= 0 ? children : (
         <AnimatePresence initial={false} custom={swipe}>
            <motion.span
               className={styles.item}
               key={key}
               initial={{ ...offset(swipe, true), ...hidden }}
               animate={{ x: "0%", y: "0%", opacity: 1, filter: "blur(0px)" }}
               variants={{
               leave: (way: Direction) => ({ ...offset(way, false), ...hidden }),
               }}
               exit="leave"
               transition={{ duration: duration / 1000, ease: [0.22, 1, 0.36, 1] }}
            >
               {children}
            </motion.span>
         </AnimatePresence>
         )}
      </span>
   );
}
