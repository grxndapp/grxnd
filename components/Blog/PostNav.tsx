"use client";
import { useEffect, useRef, useState } from "react";

/** The list of sections beside a post, and the line under the header that fills up as you read. */
export default function PostNav ({ sections }: { sections: { id: string, title: string }[] }) {
   const bar = useRef<HTMLDivElement>(null);
   const [current, setCurrent] = useState("");

   useEffect(() => {
      // The page scrolls inside .lp, not the window
      const page = bar.current?.closest(".lp");
      const article = document.getElementById("blog-post");
      if (!page || !article) return;

      let frame = 0;
      const update = () => {
         frame = 0;
         const box = article.getBoundingClientRect();
         const distance = box.height - page.clientHeight;
         const read = distance > 0 ? Math.min(1, Math.max(0, -box.top / distance)) : 1;
         if (bar.current) bar.current.style.transform = `scaleX(${read})`;
         const passed = sections.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 200);
         setCurrent(passed.at(-1)?.id ?? "");
      };
      const onScroll = () => { frame ||= requestAnimationFrame(update) };

      update();
      page.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      return () => {
         cancelAnimationFrame(frame);
         page.removeEventListener("scroll", onScroll);
         window.removeEventListener("resize", onScroll);
      };
   }, [sections]);

   return <>
      <div className="blog-progress" aria-hidden="true"><div ref={bar} /></div>
      <nav className="blog-contents" aria-label="In this post">
         <h2>In this post</h2>
         <ol>{sections.map(({ id, title }) => <li key={id}><a href={`#${id}`} aria-current={id === current ? "location" : undefined}>{title}</a></li>)}</ol>
      </nav>
   </>
}
