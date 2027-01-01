import { useEffect, useLayoutEffect, useRef } from "react";

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type SceneLayout = {
   /** Space kept free at the top for a back button and progress bar. */
   header?: number;
   /** The least space the scene gets above the sheet. Anything that doesn't fit scrolls inside the sheet. */
   least?: number;
   /** Onboarding has a picture beside the book and less space, so its book is a little smaller. */
   small?: boolean;
};

/**
 * Measures the page and sets CSS variables for where the white sheet starts and how big the book
 * is, so the sheet, book and speech bubble all move together. Put the ref on the .auth element.
 */
export function useSceneLayout ({ header = 0, least = 70, small = false }: SceneLayout = {}) {
   const ref = useRef<HTMLDivElement>(null);

   useBrowserLayoutEffect(() => {
      const root = ref.current;
      const words = root?.querySelector<HTMLElement>(".auth-words");
      const scene = root?.querySelector<HTMLElement>(".auth-scene");
      if (!root || !words || !scene) return;

      function measure () {
         if (!root || !words || !scene || !words.offsetHeight) return;
         const height = root.clientHeight;
         const wide = window.innerWidth > 900;
         const top = wide ? 0 : header;
         const bookWidth = Math.min(scene.clientWidth * (wide ? 0.62 : small ? 0.76 : 0.82), wide ? 460 : small ? 310 : 340);
         const bookHeight = bookWidth * 166 / 176;
         const floor = wide ? height * 0.5 + bookHeight * 0.56 : Math.max(top + least, height - words.offsetHeight);
         const room = floor - top;
         const scale = Math.min(1, Math.max(small ? 0.3 : 0.42, (room - (small ? 20 : 40)) / bookHeight));
         const bubbleTop = Math.max(top + (small ? 2 : 12), floor - bookHeight * scale * 0.8 - 44);

         const set = (name: string, value: string) => root.style.setProperty(name, value);
         set("--floor", `${floor}px`);
         set("--book-width", `${bookWidth}px`);
         set("--book-height", `${bookHeight}px`);
         set("--book-scale", `${scale}`);
         set("--bubble-top", `${bubbleTop}px`);
         // Beside the back button when it's up that high, never underneath it.
         set("--bubble-min", !wide && !header && bubbleTop < 66 ? "72px" : "12px");
         set("--cue-top", `${Math.max(top + 10, floor - bookHeight * scale * 0.93)}px`);
         set("--cue-scale", `${wide ? 1.35 : Math.min(1, Math.max(0.66, 0.66 + 0.34 * (room - 110) / 130))}`);
         root.dataset.roomy = `${floor > 330}`;
         root.dataset.tight = `${room < (small ? 70 : 130)}`;
      }

      measure();
      // Everything starts below the screen, then this lets it rise into place.
      const frame = requestAnimationFrame(() => { root.dataset.ready = "true"; });
      const observer = new ResizeObserver(measure);
      observer.observe(root);
      observer.observe(words);
      return () => { cancelAnimationFrame(frame); observer.disconnect(); };
   }, [header, least, small]);

   return ref;
}
