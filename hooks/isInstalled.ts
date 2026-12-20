export function isGrxndInstalled () {
   return (
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean })
         .standalone === true
   );
}