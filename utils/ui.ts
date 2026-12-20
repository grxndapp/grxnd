export function scrollAllToTop() {
   document.scrollingElement?.scrollTo({ top: 0, behavior: "instant" });
   document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
      if (el.scrollTop !== 0) {
         el.scrollTo({ top: 0, behavior: "smooth" });
      }
   });
}