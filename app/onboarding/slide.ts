/** How the words on the white sheet change: the old ones slip out quickly, the new ones glide in. */
export const slide = {
   enter: (direction: number) => ({ opacity: 0, x: direction * 28 }),
   show: { opacity: 1, x: 0, transition: { duration: 0.34, ease: [0.2, 0.8, 0.2, 1] as const } },
   leave: (direction: number) => ({ opacity: 0, x: direction * -18, transition: { duration: 0.11 } }),
};
